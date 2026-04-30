"use client";

import { useState, useRef, useEffect } from "react";
import { type UserProfile, type FinanceEntry } from "@/lib/financeData";
import { loadAIConfig, loadCustomEndpoint } from "@/lib/aiProviders";
import { buildMessages, buildPortfolioContext, buildProfileContext } from "@/lib/agentPrompts";

interface Props {
  profile: UserProfile;
  entries: FinanceEntry[];
}

interface Message {
  role: "user" | "angel" | "devil" | "god";
  text: string;
}

const advisorMeta = {
  angel: {
    name: "The Optimist",
    title: "Growth Guardian",
    color: "text-emerald-light",
    bgGlow: "glow-angel",
    gradient: "from-emerald to-emerald-light",
    avatar: "🌿",
    ringColor: "#40916c",
    desc: "Sees the upside, champions your ambitions, and finds the path to growth.",
  },
  devil: {
    name: "The Critic",
    title: "Risk Sentinel",
    color: "text-ruby-light",
    bgGlow: "glow-devil",
    gradient: "from-ruby to-ruby-light",
    avatar: "🔥",
    ringColor: "#c1374e",
    desc: "Stress-tests your decisions, exposes risks, and demands you face hard truths.",
  },
  god: {
    name: "The Money God",
    title: "Supreme Arbiter",
    color: "text-gold",
    bgGlow: "glow-god",
    gradient: "from-gold-dark to-gold",
    avatar: "⚖️",
    ringColor: "#d4a574",
    desc: "Weighs all perspectives and delivers the final, balanced verdict.",
  },
};

function getResponse(role: "angel" | "devil" | "god", query: string, profile: UserProfile): string {
  const name = profile.name || "friend";
  const isSimple = profile.language === "simple";
  const q = query.toLowerCase();

  if (role === "angel") {
    if (q.includes("sip")) {
      return isSimple
        ? `Great thinking, ${name}! Increasing your SIP is like planting more seeds in your garden — the more you plant today, the bigger your harvest tomorrow.\n\nWith your current savings rate of ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}%, you have room to grow. Even an extra ₹5,000/month in a good index fund can grow to ₹15-20 lakhs over 15 years thanks to compounding.\n\nThink of it this way: that ₹5,000 is like skipping 2-3 restaurant dinners. But in 15 years, it becomes a small car!\n\nI'd suggest starting with a Nifty 50 index fund — it's like buying a tiny piece of India's 50 biggest companies in one shot.`
        : `Excellent initiative, ${name}. Increasing your SIP allocation is statistically one of the most reliable wealth-building strategies.\n\nWith a savings rate of ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}%, you have capacity for incremental SIP allocation. Historical CAGR of Nifty 50 is approximately 12-14% over 15+ year periods.\n\nA ₹5,000 monthly SIP increment at 12% CAGR compounds to approximately ₹25L over 15 years. Consider splitting between a large-cap index fund and a flexi-cap fund for diversification.\n\nRupee-cost averaging through SIPs naturally mitigates timing risk in volatile markets.`;
    }
    if (q.includes("crypto")) {
      return isSimple
        ? `${name}, crypto is like the wild west of investing — risky, but exciting! The technology behind it (blockchain) is genuinely revolutionary.\n\nIf you're curious, here's my take: keep it small — think of it as "fun money" that you're okay losing completely. Never put in more than you'd spend on a vacation.\n\nBitcoin is the safest bet in crypto (if there's such a thing!). It's been around longest and has the most trust. Ethereum is like betting on the infrastructure of the future internet.\n\nThe key is: don't check prices daily. Buy a small amount and forget about it for 3-5 years.`
        : `${name}, cryptocurrency represents an asymmetric risk-reward opportunity. The underlying distributed ledger technology has genuine utility in DeFi and smart contracts.\n\nPosition sizing is critical — allocate no more than 2-5% of your total portfolio. Bitcoin (BTC) serves as a digital store of value with decreasing supply issuance post-halving. Ethereum (ETH) captures value from the growing L2 ecosystem.\n\nKey metrics to watch: on-chain activity, hash rate, institutional inflows via ETFs. Dollar-cost averaging over 12-18 months reduces entry timing risk.\n\nTax note: crypto gains in India are taxed at flat 30% + 1% TDS on transactions above ₹50K. Factor this into return calculations.`;
    }
    if (q.includes("tax") || q.includes("80c")) {
      return isSimple
        ? `${name}, saving tax is basically free money — the government is literally telling you "invest here and we'll charge you less"! Let me break it down simply:\n\nSection 80C (₹1.5 lakh limit) — Think of it as a shopping list:\n• PPF: Like a piggy bank that the government keeps safe. 15 years, but tax-free returns!\n• ELSS: Mutual funds that save tax AND grow your money. Only 3-year lock-in.\n• EPF: Already being deducted from your salary — counts here!\n\nSection 80D — Your health insurance premium saves tax too. Up to ₹25K for yourself and ₹25K for parents.\n\nBonus tip: If you're not using NPS, you're leaving ₹50,000 of extra deduction on the table (Section 80CCD)!\n\nThis isn't complicated — it's just knowing which boxes to tick.`
        : `${name}, tax optimization is a guaranteed return — unlike market returns, tax savings are deterministic.\n\nSection 80C (₹1.5L): Optimize with ELSS for equity exposure + tax saving, PPF for risk-free 7.1% tax-free returns, and count existing EPF contributions.\n\nSection 80D: Health insurance premiums — ₹25K self/family + ₹25K parents (₹50K if senior). Preventive health checkup of ₹5K included.\n\n80CCD(1B): Additional ₹50K NPS deduction. At 30% tax bracket, this saves ₹15,600 in tax.\n\nNew vs Old Regime: Compare both. If your total deductions exceed ~₹3.75L, the old regime typically wins. Run the numbers for your specific situation.\n\nStructure: Maximize 80C via EPF + ELSS, 80D via health premiums, and 80CCD via NPS for comprehensive tax efficiency.`;
    }
    return isSimple
      ? `Great question, ${name}! Based on your profile, here's what excites me:\n\nYou're earning ₹${(profile.monthlyIncome / 1000).toFixed(0)}K/month and saving about ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}% of it — that's a fantastic foundation. Think of your savings as soldiers working for you 24/7, even while you sleep!\n\nWith your ${profile.riskAppetite} risk appetite, I see real potential to grow your wealth steadily. The Indian market has historically rewarded patient investors — ₹100 invested in Sensex in 1990 would be worth over ₹10,000 today.\n\nThe best time to start was yesterday. The second best time is today. Let's make your money work as hard as you do!`
      : `Excellent question, ${name}. Analyzing your financial profile:\n\nIncome: ₹${(profile.monthlyIncome / 1000).toFixed(0)}K/month | Savings Rate: ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}% | Risk Profile: ${profile.riskAppetite}\n\nYour savings rate positions you well for systematic wealth accumulation. Historical data supports a diversified approach across equity (index funds), debt (PPF/FD), and gold (SGBs) for your profile.\n\nKey opportunity: If you increase monthly investments by even 10% annually, compounding effects accelerate significantly in years 7-15.\n\nRecommendation: Maintain current trajectory while optimizing asset allocation for your age and risk tolerance.`;
  }

  if (role === "devil") {
    if (q.includes("sip")) {
      return isSimple
        ? `Hold on, ${name}. Before you throw more money into SIPs, let me ask you some uncomfortable questions:\n\nDo you have 6 months of expenses saved as an emergency fund? If not, increasing SIP is like building a second floor when the foundation is shaky.\n\nAre you carrying any high-interest debt? Credit card debt at 36% interest rate eats your 12% SIP returns for breakfast. Pay that off first.\n\nAlso, which fund are you investing in? "Any mutual fund" is not a strategy. Regular plans charge 1-1.5% more than direct plans — over 20 years, that fee difference alone can eat ₹10-15 lakhs of your returns.\n\nAnd honestly? The market has been on a bull run. Everyone looks like a genius in a bull market. What's your plan when it drops 30%? Because it will. Are you going to panic and pull out? Most people do.`
        : `${name}, let me challenge the "increase SIP" impulse with data:\n\nOpportunity cost analysis: If you're carrying debt above 10% interest, every rupee in SIP returns ~12% but your debt is costing you more. Net negative.\n\nSequence risk: We're at elevated valuations — Nifty PE is above historical averages. Starting/increasing SIPs at market peaks means your initial units buy less. Dollar-cost averaging helps, but doesn't eliminate this risk.\n\nFund selection matters: Are you in a regular plan paying 1.5% expense ratio? Over 20 years at ₹10K/month, the expense ratio difference between regular (1.5%) and direct (0.5%) plans is approximately ₹8-12 lakhs in lost returns.\n\nBehavioral risk: 80% of SIP investors stop within 3 years during drawdowns. If you increase SIP now, can you sustain it through a 30-40% market correction? History says probably not.\n\nDo the math before following motivational finance advice.`;
    }
    if (q.includes("crypto")) {
      return isSimple
        ? `${name}, let me be brutally honest about crypto:\n\nYou know what crypto reminds me of? Musical chairs. Everyone's dancing and having fun — until the music stops. And when it stops in crypto, the chair disappears AND the floor collapses.\n\nFacts you need to face:\n• India taxes crypto at 30% flat — no set-off against losses from other assets\n• You pay 1% TDS on every transaction — the tax man gets paid even when you lose money\n• 90%+ of altcoins from 2017 are now worth zero. ZERO.\n• FTX, Luna, WazirX — exchanges and coins can collapse overnight\n\nThat ₹50,000 you're thinking of putting in crypto? In a simple PPF, it would become ₹1.8 lakhs in 15 years, tax-free, government guaranteed. With crypto, it could become ₹5 lakhs or ₹5,000 — mostly the latter.\n\nYour regular investments are boring. Boring is good. Boring builds wealth.`
        : `${name}, the risk-adjusted returns of cryptocurrency don't justify the allocation for most retail investors:\n\nTaxation headwinds: 30% flat tax + 4% cess on gains, no loss set-off against other income, 1% TDS on transactions. Effective post-tax returns are significantly diminished.\n\nHistorical drawdown data: Bitcoin has experienced 80%+ drawdowns three times. The median altcoin from any bull cycle loses 95%+ of peak value.\n\nCounterparty risk: Exchange failures (FTX, WazirX) are systemic, not edge cases. Self-custody requires technical sophistication most retail investors lack.\n\nCorrelation shift: Crypto-equity correlation has increased to 0.5+ during stress events, eliminating the diversification benefit precisely when you need it most.\n\nVolatility-adjusted Sharpe ratio of Bitcoin is below that of a simple 60/40 equity-debt portfolio over most rolling 5-year periods. The "asymmetric upside" narrative is survivorship bias.`;
    }
    return isSimple
      ? `${name}, let me rain on your parade for a moment — because nobody else will:\n\nYour savings rate of ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}% sounds decent, but are you accounting for lifestyle inflation? Every raise, your expenses grow too. In 5 years, you might be earning 2x but saving the same amount.\n\nAlso, do you have adequate insurance? Most Indians are massively underinsured. If something happens to you, will your family manage for 10+ years on your current cover?\n\nAnd that "safe" FD you love? After tax and inflation, your real returns are negative. You're literally losing purchasing power while feeling safe.\n\nI'm not trying to scare you. I'm trying to wake you up. Feeling good about money is not the same as being good with money.`
      : `${name}, let me provide the counterpoint analysis:\n\nSavings rate decay: Your ${((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0)}% savings rate is at risk from lifestyle inflation. Mean reversion in savings rates is well-documented — without active budgeting, rates decline 2-3% annually post-raise.\n\nInsurance gap: With ${profile.dependents} dependent(s), have you stress-tested your insurance adequacy? Most Indian households are covered at 2-3x annual income vs. the recommended 10-15x.\n\nReal returns: Post-tax, post-inflation returns on FDs are often negative. 7% FD - 30% tax - 6% inflation = -0.9% real return. You're paying for the illusion of safety.\n\nConcentration risk: How diversified are you really? If 60%+ is in Indian equities and real estate, your portfolio is essentially a leveraged bet on India's GDP growth. One structural policy shift changes everything.\n\nComplacency is the biggest financial risk. Audit your assumptions.`;
  }

  // Money God
  if (q.includes("sip")) {
    return isSimple
      ? `${name}, both the Optimist and the Critic make valid points. Here's my balanced verdict:\n\nShould you increase your SIP? Yes — but only after checking these boxes:\n\n✅ First things first:\n• Emergency fund: Do you have 6 months of expenses (₹${(profile.monthlyExpenses * 6 / 100000).toFixed(1)}L) in a liquid fund? If not, build this BEFORE increasing SIP.\n• High-interest debt: If you have credit card or personal loan debt, kill that first. No SIP return beats 30%+ interest.\n\n✅ If those are sorted, then yes — increase SIP:\n• Start with an extra ₹${Math.min(Math.round((profile.monthlyIncome - profile.monthlyExpenses) * 0.1 / 1000) * 1000, 10000).toLocaleString("en-IN")}/month\n• Choose a Nifty 50 index fund (direct plan, not regular)\n• Set up a step-up SIP — increase by 10% every year\n\n✅ Critical rules:\n• Never stop SIPs during market falls — that's when you buy cheap\n• Review fund performance annually, but don't switch impulsively\n• Keep investing for at least 7-10 years for compounding to work its magic\n\nThe Optimist is right that SIPs build wealth. The Critic is right that blind SIP-ing without foundation is risky. Do both — build the foundation, then grow.`
      : `${name}, synthesizing both perspectives, here is my calibrated recommendation:\n\nPre-conditions (non-negotiable):\n• Emergency fund: ₹${(profile.monthlyExpenses * 6 / 100000).toFixed(1)}L minimum (6 months expenses) in liquid fund/savings\n• Debt clearance: Retire any debt with interest rate exceeding expected equity returns (>12%)\n\nIf pre-conditions are met, increase SIP allocation:\n• Increment: 10-15% of current surplus (₹${Math.min(Math.round((profile.monthlyIncome - profile.monthlyExpenses) * 0.1 / 1000) * 1000, 10000).toLocaleString("en-IN")}/month)\n• Allocation: 70% large-cap index (Nifty 50/Sensex), 30% flexi-cap for alpha potential\n• Plan: Direct plans only. Set annual step-up of 10%. Commit to 10-year minimum horizon.\n\nRisk management:\n• Maintain asset allocation — rebalance annually\n• Don't time markets — SIP discipline through drawdowns is critical\n• Review fund expense ratios and tracking error annually\n\nBoth perspectives hold merit. The optimal path combines the Optimist's growth orientation with the Critic's risk awareness. Build your safety net, then invest aggressively within your risk tolerance.`;
  }
  if (q.includes("crypto")) {
    return isSimple
      ? `${name}, here's the balanced truth about crypto:\n\nThe Optimist sees potential. The Critic sees danger. Both are right.\n\nMy verdict — the "1% Rule":\n\n🎯 The right approach:\n• Allocate no more than 1-2% of your total portfolio to crypto\n• Think of it as "learning money" — you're paying tuition to understand a new technology\n• Only use money you genuinely won't miss if it goes to zero\n\n🎯 If you decide to invest:\n• 70% Bitcoin, 30% Ethereum — skip everything else\n• Use a reputable Indian exchange with proper KYC\n• Never use borrowed money or EMI to buy crypto\n• Set it and forget it for 3-5 years minimum\n\n🎯 Tax reality:\n• 30% tax on profits — factor this into any "target price"\n• No loss offsetting — you can't reduce tax on other gains\n• Keep records of every transaction for ITR filing\n\nThe Optimist's enthusiasm and the Critic's caution, combined correctly, give you exposure to upside while protecting your financial health. Small bets, big patience.`
      : `${name}, the balanced framework for crypto allocation:\n\nPosition sizing (the key variable):\n• Maximum 1-3% of total portfolio — Kelly Criterion supports small allocations for high-volatility, positive-expected-value assets\n• This limits max drawdown contribution to 0.8-2.4% of portfolio even in a 80% crypto correction\n\nAllocation strategy:\n• 70% BTC (store of value thesis), 30% ETH (smart contract platform thesis)\n• DCA over 6-12 months — don't lump sum into volatile assets\n• Rebalance when crypto exceeds target allocation by >50%\n\nTax-adjusted return framework:\n• Target pre-tax return must exceed 43% (30% tax + cess) just to match a tax-free instrument like PPF at 7.1%\n• Factor 1% TDS drag on active trading — favors buy-and-hold\n\nRisk controls:\n• Hardware wallet for holdings >₹1L\n• No leverage, no margin, no futures\n• Annual rebalancing back to target allocation\n\nThe Optimist's asymmetric thesis has merit at small allocations. The Critic's risk framework determines the sizing. Synthesis: small, disciplined crypto exposure as a portfolio satellite, never a core holding.`;
  }
  return isSimple
    ? `${name}, having heard both sides, here is my balanced assessment of your financial position:\n\n🟢 What you're doing well:\n• You have a savings habit — that alone puts you ahead of 80% of Indians\n• You're thinking about money management — awareness is the first step\n\n🟡 What needs attention:\n• Review your insurance — ${profile.dependents > 0 ? `with ${profile.dependents} dependent(s), term insurance of 10-15x annual income is essential` : "even without dependents, health insurance is non-negotiable"}\n• Tax optimization — make sure you're using all available deductions (80C, 80D, 80CCD)\n• Emergency fund — 6 months of expenses in a liquid fund, no excuses\n\n🔴 Priority actions:\n1. First, protect: Adequate term + health insurance\n2. Then, save: 6-month emergency fund\n3. Then, grow: Systematic investing through SIPs\n4. Finally, optimize: Tax planning and portfolio rebalancing\n\nThe Optimist wants you to dream big. The Critic wants you to stay safe. I want you to do both — in the right order. Build the foundation first, then reach for the sky.`
    : `${name}, synthesizing both perspectives with your financial profile:\n\nPortfolio Assessment (Risk Profile: ${profile.riskAppetite}, Experience: ${profile.experienceLevel}):\n\nFoundation Layer (Priority 1):\n• Insurance: Term life at 10-15x annual income, Health at ₹10L+ base + super top-up\n• Emergency: 6 months expenses (₹${(profile.monthlyExpenses * 6 / 100000).toFixed(1)}L) in liquid fund\n• Debt: Clear anything above 10% interest rate\n\nGrowth Layer (Priority 2):\n• Core: 60% in index funds (Nifty 50 + Nifty Next 50) via SIP\n• Satellite: 20% in flexi-cap/mid-cap funds for alpha\n• Stability: 20% in debt (PPF + short-duration debt funds)\n\nOptimization Layer (Priority 3):\n• Tax: Maximize 80C (ELSS + EPF + PPF), 80D (health premium), 80CCD (NPS)\n• Rebalance: Annual review of asset allocation vs. target\n• Step-up: Increase SIPs by 10-15% annually\n\nThe Optimist's growth thesis is valid with proper risk management. The Critic's caution is warranted for portfolio construction. Execute in sequence — protection → savings → growth → optimization.`;
}

export default function Advisors({ profile, entries }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [activeAdvisor, setActiveAdvisor] = useState<"angel" | "devil" | "god" | null>(null);
  const [aiMode, setAiMode] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const config = loadAIConfig();
    setAiMode(!!config?.apiKey);
  }, []);

  const callAI = async (role: "angel" | "devil" | "god", query: string): Promise<string> => {
    const config = loadAIConfig();
    if (!config?.apiKey) return getResponse(role, query, profile);

    const portfolioContext = buildPortfolioContext(entries);
    const profileContext = buildProfileContext(profile);
    const history = messages.map((m) => ({ role: m.role, content: m.text }));
    const msgs = buildMessages(role, query, history, portfolioContext, profileContext);

    try {
      const res = await fetch("/api/advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: config.providerId,
          modelId: config.modelId,
          apiKey: config.apiKey,
          customEndpoint: config.providerId === "custom" ? loadCustomEndpoint() : undefined,
          messages: msgs,
        }),
      });
      const data = await res.json();
      if (data.error) return `[AI Error: ${data.error}]\n\nFalling back to built-in response:\n\n${getResponse(role, query, profile)}`;
      return data.content;
    } catch (err) {
      return `[Connection error: ${err instanceof Error ? err.message : "Unknown"}]\n\nFalling back to built-in response:\n\n${getResponse(role, query, profile)}`;
    }
  };

  const handleSubmit = async () => {
    if (!input.trim() || isThinking) return;
    const query = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setIsThinking(true);

    const roles: Array<"angel" | "devil" | "god"> = ["angel", "devil", "god"];
    for (const role of roles) {
      setActiveAdvisor(role);
      const response = await callAI(role, query);
      setMessages((prev) => [...prev, { role, text: response }]);
    }
    setActiveAdvisor(null);
    setIsThinking(false);
  };

  return (
    <div className="space-y-6">
      {/* AI mode indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className={`w-2 h-2 rounded-full ${aiMode ? "bg-emerald-light animate-pulse" : "bg-cream/20"}`} />
        <span className="text-xs text-cream/40">
          {aiMode ? "AI-powered (live)" : "Demo mode — configure AI in settings (gear icon) for real advice"}
        </span>
      </div>

      {/* Advisor cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(["angel", "devil", "god"] as const).map((key) => {
          const a = advisorMeta[key];
          const isActive = activeAdvisor === key;
          return (
            <div key={key}
              className={`card-3d p-5 text-center transition-all duration-500 ${isActive ? a.bgGlow : ""} ${isActive ? "scale-[1.02]" : ""}`}>
              <div className="avatar-ring w-16 h-16 rounded-full mx-auto mb-3 flex items-center justify-center text-3xl"
                style={{ "--ring-color": a.ringColor } as React.CSSProperties}>
                <div className={`w-14 h-14 rounded-full bg-gradient-to-br ${a.gradient} flex items-center justify-center`}>
                  {a.avatar}
                </div>
              </div>
              <h4 className={`font-bold ${a.color}`} style={{ fontFamily: "Cinzel, serif" }}>{a.name}</h4>
              <p className="text-xs text-cream/40 mt-0.5">{a.title}</p>
              <p className="text-xs text-cream/30 mt-2 leading-relaxed">{a.desc}</p>
              {isActive && (
                <div className="mt-3 flex justify-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-current animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Chat area */}
      <div className="card-3d p-6">
        <h3 className="text-lg font-semibold text-gold mb-4" style={{ fontFamily: "Cinzel, serif" }}>Council Chamber</h3>

        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="text-5xl mb-4 animate-float">⚖️</div>
            <p className="text-cream/40 text-sm max-w-md mx-auto">
              Ask any financial question. The Optimist will champion your ambitions,
              the Critic will stress-test your plan, and the Money God will deliver the final balanced verdict.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[
                "Should I increase my SIP?",
                "Is crypto worth the risk?",
                "How to save tax under 80C?",
                "Should I buy or rent a house?",
                "How much insurance do I need?",
                "Where should I park my emergency fund?",
              ].map((q) => (
                <button key={q} onClick={() => setInput(q)}
                  className="text-xs glass px-3 py-2 rounded-xl text-cream/50 hover:text-cream hover:border-gold/30 transition-all">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
          {messages.map((msg, i) => (
            <ChatBubble key={i} message={msg} />
          ))}
          <div ref={chatEndRef} />
        </div>

        <div className="mt-4 flex gap-3">
          <input value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            placeholder="Ask your financial question..."
            disabled={isThinking}
            className="flex-1 px-5 py-3 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none transition-colors bg-transparent placeholder:text-cream/20 disabled:opacity-50" />
          <button onClick={handleSubmit} disabled={isThinking || !input.trim()}
            className="btn-3d bg-gradient-to-r from-gold-dark to-gold text-navy px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            style={{ fontFamily: "Cinzel, serif" }}>
            {isThinking ? "Deliberating..." : "Seek Counsel"}
          </button>
        </div>
      </div>
    </div>
  );
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  return lines.map((line, i) => {
    if (!line.trim()) return <br key={i} />;

    let processed = line;

    // Bold
    processed = processed.replace(/\*\*(.+?)\*\*/g, "%%BOLD_START%%$1%%BOLD_END%%");
    // Italic
    processed = processed.replace(/\*(.+?)\*/g, "%%ITALIC_START%%$1%%ITALIC_END%%");

    const parts = processed.split(/(%%BOLD_START%%|%%BOLD_END%%|%%ITALIC_START%%|%%ITALIC_END%%)/);

    let inBold = false;
    let inItalic = false;
    const elements: React.ReactNode[] = [];

    parts.forEach((part, j) => {
      if (part === "%%BOLD_START%%") { inBold = true; return; }
      if (part === "%%BOLD_END%%") { inBold = false; return; }
      if (part === "%%ITALIC_START%%") { inItalic = true; return; }
      if (part === "%%ITALIC_END%%") { inItalic = false; return; }

      if (inBold) {
        elements.push(<strong key={j} className="text-cream font-semibold">{part}</strong>);
      } else if (inItalic) {
        elements.push(<em key={j} className="text-cream/70">{part}</em>);
      } else {
        elements.push(<span key={j}>{part}</span>);
      }
    });

    // Check for bullet points
    const isBullet = line.trim().startsWith("•") || line.trim().startsWith("-") || line.trim().startsWith("✅") || line.trim().startsWith("🎯") || line.trim().startsWith("🟢") || line.trim().startsWith("🟡") || line.trim().startsWith("🔴");

    if (isBullet) {
      return <div key={i} className="pl-2 py-0.5">{elements}</div>;
    }

    // Check for numbered items
    if (/^\d+\./.test(line.trim())) {
      return <div key={i} className="pl-2 py-0.5">{elements}</div>;
    }

    return <div key={i} className="py-0.5">{elements}</div>;
  });
}

function ChatBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="glass px-5 py-3 rounded-2xl rounded-br-md max-w-md border border-white/10">
          <p className="text-sm text-cream">{message.text}</p>
        </div>
      </div>
    );
  }

  const meta = advisorMeta[message.role];
  return (
    <div className="flex gap-3 items-start">
      <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${meta.gradient} flex items-center justify-center text-lg shrink-0 shadow-lg`}>
        {meta.avatar}
      </div>
      <div className="glass px-5 py-3 rounded-2xl rounded-tl-md max-w-2xl border border-white/10 flex-1">
        <p className={`text-xs font-bold ${meta.color} mb-2`} style={{ fontFamily: "Cinzel, serif" }}>{meta.name}</p>
        <div className="text-sm text-cream/80 leading-relaxed">
          {renderFormattedText(message.text)}
        </div>
      </div>
    </div>
  );
}
