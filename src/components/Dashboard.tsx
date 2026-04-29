"use client";

import { FINANCE_CATEGORIES, type CategoryKey, type FinanceEntry, type UserProfile } from "@/lib/financeData";

interface Props {
  entries: FinanceEntry[];
  profile: UserProfile;
}

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function Dashboard({ entries, profile }: Props) {
  const investmentCats: CategoryKey[] = ["equity", "debt", "gold_commodities", "real_estate", "alternative", "savings"];
  const protectionEntries = entries.filter((e) => e.category === "protection");
  const liabilityEntries = entries.filter((e) => e.category === "liabilities");
  const taxEntries = entries.filter((e) => e.category === "tax");
  const investmentEntries = entries.filter((e) => investmentCats.includes(e.category as CategoryKey));

  const totalInvested = investmentEntries.reduce((s, e) => s + e.amountInvested, 0);
  const totalCurrent = investmentEntries.reduce((s, e) => s + e.currentValue, 0);
  const totalReturns = totalCurrent - totalInvested;
  const returnPct = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;
  const totalLiabilities = liabilityEntries.reduce((s, e) => s + e.currentValue, 0);
  const netWorth = totalCurrent - totalLiabilities;
  const totalInsuranceCover = protectionEntries.reduce((s, e) => s + (e.coverAmount || 0), 0);
  const annualPremiums = protectionEntries.reduce((s, e) => s + (e.premium || 0), 0);
  const savingsRate = profile.monthlyIncome > 0 ? ((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome) * 100 : 0;

  const categoryTotals = Object.entries(FINANCE_CATEGORIES)
    .filter(([key]) => investmentCats.includes(key as CategoryKey))
    .map(([key, cat]) => {
      const catEntries = entries.filter((e) => e.category === key);
      const invested = catEntries.reduce((s, e) => s + e.amountInvested, 0);
      const current = catEntries.reduce((s, e) => s + e.currentValue, 0);
      return { key, ...cat, invested, current, count: catEntries.length };
    })
    .filter((c) => c.count > 0);

  const emergencyFund = entries.find((e) => e.subcategory === "emergency_fund");
  const emergencyMonths = emergencyFund && profile.monthlyExpenses > 0
    ? (emergencyFund.currentValue / profile.monthlyExpenses).toFixed(1)
    : "0";

  const insights = buildInsights(entries, profile, totalCurrent, totalLiabilities, emergencyFund);

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div className="text-center mb-2">
        <p className="text-gold/60 text-sm" style={{ fontFamily: "Cinzel, serif" }}>
          {profile.name ? `Welcome back, ${profile.name}` : "Welcome"}
        </p>
      </div>

      {/* Net Worth Hero */}
      <div className="card-3d p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-gold/5 to-transparent pointer-events-none" />
        <p className="text-gold/60 text-sm uppercase tracking-widest mb-2" style={{ fontFamily: "Cinzel, serif" }}>Net Worth</p>
        <h2 className="text-4xl sm:text-5xl font-bold text-cream mb-3" style={{ fontFamily: "Cinzel, serif" }}>
          {formatINR(netWorth)}
        </h2>
        <div className="flex flex-wrap justify-center gap-3 mb-4">
          <MiniStat label="Total Assets" value={formatINR(totalCurrent)} accent="text-emerald-light" />
          <MiniStat label="Total Liabilities" value={formatINR(totalLiabilities)} accent="text-ruby-light" />
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <MiniStat label="Monthly Income" value={formatINR(profile.monthlyIncome)} />
          <MiniStat label="Monthly Expenses" value={formatINR(profile.monthlyExpenses)} />
          <MiniStat label="Savings Rate" value={`${savingsRate.toFixed(0)}%`} />
          <MiniStat label="Returns" value={`${returnPct >= 0 ? "+" : ""}${returnPct.toFixed(1)}%`} accent={returnPct >= 0 ? "text-emerald-light" : "text-ruby-light"} />
        </div>
      </div>

      {/* Financial Health Score */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <HealthCard
          title="Protection"
          icon="🛡️"
          items={[
            { label: "Life Cover", value: formatINR(totalInsuranceCover), status: totalInsuranceCover >= profile.monthlyIncome * 120 ? "good" : "warning" },
            { label: "Health Cover", value: formatINR(protectionEntries.filter(e => e.subcategory === "health" || e.subcategory === "super_topup").reduce((s, e) => s + (e.coverAmount || 0), 0)), status: "good" },
            { label: "Annual Premiums", value: formatINR(annualPremiums) },
          ]}
        />
        <HealthCard
          title="Emergency Readiness"
          icon="🆘"
          items={[
            { label: "Emergency Fund", value: emergencyFund ? formatINR(emergencyFund.currentValue) : "Not set up", status: emergencyFund ? "good" : "danger" },
            { label: "Months Covered", value: `${emergencyMonths} months`, status: Number(emergencyMonths) >= 6 ? "good" : Number(emergencyMonths) >= 3 ? "warning" : "danger" },
          ]}
        />
        <HealthCard
          title="Tax Optimization"
          icon="📊"
          items={[
            { label: "80C Used", value: `${formatINR(taxEntries.find(e => e.subcategory === "80c")?.amountInvested || 0)} / ₹1.5L`, status: (taxEntries.find(e => e.subcategory === "80c")?.amountInvested || 0) >= 150000 ? "good" : "warning" },
            { label: "80D Used", value: `${formatINR(taxEntries.find(e => e.subcategory === "80d")?.amountInvested || 0)} / ₹50K`, status: (taxEntries.find(e => e.subcategory === "80d")?.amountInvested || 0) >= 50000 ? "good" : "warning" },
          ]}
        />
      </div>

      {/* Asset Allocation */}
      <div>
        <h3 className="text-lg font-semibold text-gold mb-4" style={{ fontFamily: "Cinzel, serif" }}>Asset Allocation</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categoryTotals.map((cat) => {
            const ret = cat.current - cat.invested;
            const retPct = cat.invested > 0 ? (ret / cat.invested) * 100 : 0;
            return (
              <div key={cat.key} className="card-3d p-5 group cursor-pointer">
                <div className="flex items-start justify-between mb-3">
                  <div className={`px-3 py-1 rounded-lg text-xs font-semibold ${cat.badge} text-white`}>
                    <span className="mr-1">{cat.icon}</span>{cat.label}
                  </div>
                  <span className={`text-sm font-medium ${retPct >= 0 ? "text-emerald-light" : "text-ruby-light"}`}>
                    {retPct >= 0 ? "+" : ""}{retPct.toFixed(1)}%
                  </span>
                </div>
                <p className="text-2xl font-bold text-cream mb-1" style={{ fontFamily: "Cinzel, serif" }}>
                  {formatINR(cat.current)}
                </p>
                <p className="text-xs text-cream/40">
                  {cat.count} holding{cat.count !== 1 ? "s" : ""} &middot; {totalCurrent > 0 ? ((cat.current / totalCurrent) * 100).toFixed(1) : 0}% of assets
                </p>
                <div className="w-full h-1.5 rounded-full bg-white/5 mt-3 overflow-hidden">
                  <div className={`h-full rounded-full bg-gradient-to-r ${cat.color} transition-all duration-1000`}
                    style={{ width: `${totalCurrent > 0 ? (cat.current / totalCurrent) * 100 : 0}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Liabilities */}
      {liabilityEntries.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gold mb-4" style={{ fontFamily: "Cinzel, serif" }}>Liabilities</h3>
          <div className="space-y-3">
            {liabilityEntries.map((entry) => (
              <div key={entry.id} className="card-3d p-4 flex items-center gap-4">
                <span className="text-xl">📋</span>
                <div className="flex-1">
                  <p className="font-medium text-cream">{entry.name}</p>
                  <p className="text-xs text-cream/40">
                    {FINANCE_CATEGORIES.liabilities.subcategories.find((s) => s.key === entry.subcategory)?.label}
                    {entry.interestRate ? ` · ${entry.interestRate}% interest` : ""}
                    {entry.emi ? ` · EMI ${formatINR(entry.emi)}` : ""}
                  </p>
                </div>
                <p className="text-lg font-bold text-ruby-light">{formatINR(entry.currentValue)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Insights */}
      <div className="card-3d p-6">
        <h3 className="text-lg font-semibold text-gold mb-4" style={{ fontFamily: "Cinzel, serif" }}>Smart Insights</h3>
        <div className="space-y-3">
          {insights.map((insight, i) => (
            <div key={i} className={`flex items-start gap-3 p-3 rounded-xl glass border-l-2 ${insight.type === "positive" ? "border-emerald/30" : insight.type === "warning" ? "border-[#d4a574]/30" : "border-ruby/30"}`}>
              <span className="text-lg">{insight.icon}</span>
              <p className="text-sm text-cream/80">{insight.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div className="glass rounded-xl px-4 py-2 text-center min-w-[110px]">
      <p className="text-xs text-cream/40 mb-0.5">{label}</p>
      <p className={`text-base font-semibold ${accent || "text-cream"}`}>{value}</p>
    </div>
  );
}

function HealthCard({ title, icon, items }: { title: string; icon: string; items: { label: string; value: string; status?: string }[] }) {
  return (
    <div className="card-3d p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">{icon}</span>
        <h4 className="font-semibold text-cream" style={{ fontFamily: "Cinzel, serif" }}>{title}</h4>
      </div>
      <div className="space-y-3">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between items-center">
            <span className="text-xs text-cream/50">{item.label}</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-cream">{item.value}</span>
              {item.status && (
                <span className={`w-2 h-2 rounded-full ${item.status === "good" ? "bg-emerald-light" : item.status === "warning" ? "bg-gold" : "bg-ruby-light"}`} />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildInsights(entries: FinanceEntry[], profile: UserProfile, totalAssets: number, totalLiabilities: number, emergencyFund?: FinanceEntry) {
  const insights: { icon: string; text: string; type: string }[] = [];

  if (!emergencyFund || emergencyFund.currentValue < profile.monthlyExpenses * 6) {
    const needed = profile.monthlyExpenses * 6 - (emergencyFund?.currentValue || 0);
    insights.push({ icon: "🚨", text: `Your emergency fund needs ${formatINR(Math.max(0, needed))} more to cover 6 months of expenses. This should be your top priority.`, type: "danger" });
  } else {
    insights.push({ icon: "✅", text: `Emergency fund covers ${(emergencyFund.currentValue / profile.monthlyExpenses).toFixed(1)} months — you're well protected.`, type: "positive" });
  }

  const lifeCover = entries.filter(e => e.subcategory === "term_life").reduce((s, e) => s + (e.coverAmount || 0), 0);
  const idealCover = profile.monthlyIncome * 12 * 10;
  if (lifeCover < idealCover && profile.dependents > 0) {
    insights.push({ icon: "🛡️", text: `Your life insurance cover of ${formatINR(lifeCover)} may not be enough. With ${profile.dependents} dependent(s), aim for at least ${formatINR(idealCover)} (10x annual income).`, type: "warning" });
  }

  const debtToAsset = totalAssets > 0 ? (totalLiabilities / totalAssets) * 100 : 0;
  if (debtToAsset > 50) {
    insights.push({ icon: "⚠️", text: `Your debt-to-asset ratio is ${debtToAsset.toFixed(0)}% — more than half your assets are offset by liabilities. Focus on reducing high-interest debt first.`, type: "danger" });
  } else if (debtToAsset > 0) {
    insights.push({ icon: "📉", text: `Debt-to-asset ratio: ${debtToAsset.toFixed(0)}%. Manageable, but keep working on reducing liabilities.`, type: "warning" });
  }

  const taxEntry80c = entries.find(e => e.subcategory === "80c");
  if (taxEntry80c && taxEntry80c.amountInvested < 150000) {
    const gap = 150000 - taxEntry80c.amountInvested;
    insights.push({ icon: "💡", text: `You have ${formatINR(gap)} remaining under Section 80C. Consider ELSS funds or PPF top-up to save tax.`, type: "warning" });
  }

  const cryptoValue = entries.filter(e => e.subcategory === "crypto").reduce((s, e) => s + e.currentValue, 0);
  if (totalAssets > 0 && (cryptoValue / totalAssets) * 100 > 5) {
    insights.push({ icon: "🔥", text: `Crypto is ${((cryptoValue / totalAssets) * 100).toFixed(1)}% of your portfolio — consider keeping it under 5% given the high volatility.`, type: "warning" });
  }

  const bestPerformer = entries
    .filter(e => e.amountInvested > 0 && !["protection", "liabilities", "tax"].includes(e.category))
    .sort((a, b) => ((b.currentValue - b.amountInvested) / b.amountInvested) - ((a.currentValue - a.amountInvested) / a.amountInvested))[0];
  if (bestPerformer) {
    const perf = ((bestPerformer.currentValue - bestPerformer.amountInvested) / bestPerformer.amountInvested * 100).toFixed(1);
    insights.push({ icon: "🏆", text: `${bestPerformer.name} is your top performer with +${perf}% returns.`, type: "positive" });
  }

  return insights;
}
