"use client";

import { useState, useRef } from "react";
import { FINANCE_CATEGORIES, type CategoryKey, type FinanceEntry, type UserProfile } from "@/lib/financeData";

interface Props {
  entries: FinanceEntry[];
  setEntries: (entries: FinanceEntry[]) => void;
  profile: UserProfile;
}

function formatINR(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function Investments({ entries, setEntries, profile }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const categoryKeys = Object.keys(FINANCE_CATEGORIES) as CategoryKey[];
  const filtered = filter === "all" ? entries : entries.filter((e) => e.category === filter);

  const totalInvested = filtered.filter(e => !["protection", "liabilities", "tax"].includes(e.category)).reduce((s, e) => s + e.amountInvested, 0);
  const totalCurrent = filtered.filter(e => !["protection", "liabilities", "tax"].includes(e.category)).reduce((s, e) => s + e.currentValue, 0);
  const totalReturn = totalCurrent - totalInvested;
  const returnPct = totalInvested > 0 ? (totalReturn / totalInvested) * 100 : 0;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    alert(`File "${file.name}" selected. In the full version, this would parse your Excel/CSV and auto-populate your holdings. Supported formats: .xlsx, .csv, .xls`);
    setShowUpload(false);
  };

  const handleAddEntry = (entry: Omit<FinanceEntry, "id">) => {
    const newEntry: FinanceEntry = { ...entry, id: String(Date.now()) };
    setEntries([...entries, newEntry]);
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        <button onClick={() => setShowAdd(!showAdd)}
          className="btn-3d bg-gradient-to-r from-emerald to-emerald-light text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
          + Add Manually
        </button>
        <button onClick={() => setShowUpload(!showUpload)}
          className="btn-3d bg-gradient-to-r from-sapphire to-sapphire-light text-white px-5 py-2.5 rounded-xl text-sm font-semibold">
          📤 Upload Excel / CSV
        </button>
      </div>

      {/* Upload panel */}
      {showUpload && (
        <div className="card-3d p-6 space-y-4">
          <h4 className="text-gold font-semibold" style={{ fontFamily: "Cinzel, serif" }}>Upload Your Financial Data</h4>
          <p className="text-sm text-cream/50">
            Upload an Excel (.xlsx) or CSV file with your holdings. We&apos;ll automatically categorize and import everything.
          </p>
          <div className="glass rounded-xl p-6 border-2 border-dashed border-gold/20 text-center cursor-pointer hover:border-gold/40 transition-colors"
            onClick={() => fileRef.current?.click()}>
            <span className="text-4xl block mb-2">📁</span>
            <p className="text-sm text-cream/60">Click to browse or drag & drop</p>
            <p className="text-xs text-cream/30 mt-1">Supports .xlsx, .csv, .xls</p>
            <input ref={fileRef} type="file" accept=".xlsx,.csv,.xls" className="hidden" onChange={handleFileUpload} />
          </div>
          <div className="glass rounded-xl p-4">
            <p className="text-xs text-gold/60 font-semibold mb-2">Expected columns:</p>
            <div className="flex flex-wrap gap-2">
              {["Name", "Category", "Amount Invested", "Current Value", "Start Date", "Premium (optional)", "Cover Amount (optional)"].map((col) => (
                <span key={col} className="text-xs glass px-2 py-1 rounded-md text-cream/50">{col}</span>
              ))}
            </div>
          </div>
          <button onClick={() => setShowUpload(false)} className="text-sm text-cream/40 hover:text-cream">Cancel</button>
        </div>
      )}

      {/* Add form */}
      {showAdd && <AddEntryForm onSubmit={handleAddEntry} onCancel={() => setShowAdd(false)} />}

      {/* Summary bar */}
      <div className="card-3d p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
        <SummaryCell label="Invested" value={formatINR(totalInvested)} />
        <SummaryCell label="Current Value" value={formatINR(totalCurrent)} />
        <SummaryCell label="Returns" value={formatINR(totalReturn)}
          sub={`${returnPct >= 0 ? "+" : ""}${returnPct.toFixed(1)}%`} positive={totalReturn >= 0} />
        <SummaryCell label="Holdings" value={String(filtered.length)} />
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <FilterButton label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        {categoryKeys.map((key) => {
          const cat = FINANCE_CATEGORIES[key];
          const count = entries.filter((e) => e.category === key).length;
          if (count === 0) return null;
          return (
            <FilterButton key={key} label={`${cat.icon} ${cat.label} (${count})`} active={filter === key} onClick={() => setFilter(key)} />
          );
        })}
      </div>

      {/* Holdings grouped by category */}
      {categoryKeys.map((catKey) => {
        const catEntries = filtered.filter((e) => e.category === catKey);
        if (catEntries.length === 0) return null;
        const cat = FINANCE_CATEGORIES[catKey];
        const isExpanded = expandedCategory === catKey || expandedCategory === null;

        return (
          <div key={catKey}>
            <button onClick={() => setExpandedCategory(expandedCategory === catKey ? null : catKey)}
              className="flex items-center gap-2 mb-3 group">
              <span className="text-lg">{cat.icon}</span>
              <h4 className="text-sm font-semibold text-cream/70 group-hover:text-cream transition-colors"
                style={{ fontFamily: "Cinzel, serif" }}>
                {cat.label}
              </h4>
              <span className="text-xs text-cream/30">({catEntries.length})</span>
              <span className={`text-cream/30 text-xs transition-transform ${isExpanded ? "rotate-90" : ""}`}>▶</span>
            </button>

            {isExpanded && (
              <div className="space-y-2 ml-2">
                {catEntries.map((entry) => (
                  <EntryCard key={entry.id} entry={entry} category={catKey} profile={profile} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function EntryCard({ entry, category, profile }: { entry: FinanceEntry; category: string; profile: UserProfile }) {
  const [showInfo, setShowInfo] = useState(false);
  const cat = FINANCE_CATEGORIES[category as CategoryKey];
  const subcat = cat?.subcategories.find((s) => s.key === entry.subcategory);
  const isProtection = category === "protection";
  const isLiability = category === "liabilities";

  const ret = entry.currentValue - entry.amountInvested;
  const retPct = entry.amountInvested > 0 ? (ret / entry.amountInvested) * 100 : 0;

  return (
    <div className="card-3d p-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${cat?.color || ""}`} />
            <h4 className="font-semibold text-cream text-sm truncate">{entry.name}</h4>
            {subcat && (
              <button onClick={() => setShowInfo(!showInfo)} className="text-gold/40 hover:text-gold text-xs" title="Learn about this">
                ℹ️
              </button>
            )}
          </div>
          <p className="text-xs text-cream/40">
            {subcat?.label || entry.subcategory} &middot; Since {entry.startDate}
            {entry.maturityDate && ` · Matures ${entry.maturityDate}`}
          </p>
        </div>

        {isProtection ? (
          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-xs text-cream/40">Cover</p>
              <p className="font-semibold text-cream">{formatINR(entry.coverAmount || 0)}</p>
            </div>
            <div>
              <p className="text-xs text-cream/40">Premium</p>
              <p className="font-medium text-cream/80">{formatINR(entry.premium || 0)}/{entry.premiumFrequency || "yr"}</p>
            </div>
          </div>
        ) : isLiability ? (
          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-xs text-cream/40">Outstanding</p>
              <p className="font-semibold text-ruby-light">{formatINR(entry.currentValue)}</p>
            </div>
            {entry.emi && (
              <div>
                <p className="text-xs text-cream/40">EMI</p>
                <p className="font-medium text-cream/80">{formatINR(entry.emi)}/mo</p>
              </div>
            )}
            {entry.interestRate && (
              <div>
                <p className="text-xs text-cream/40">Rate</p>
                <p className="font-medium text-cream/80">{entry.interestRate}%</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-4 text-right">
            <div>
              <p className="text-xs text-cream/40">Invested</p>
              <p className="font-medium text-cream/80">{formatINR(entry.amountInvested)}</p>
            </div>
            <div>
              <p className="text-xs text-cream/40">Current</p>
              <p className="font-semibold text-cream">{formatINR(entry.currentValue)}</p>
            </div>
            {entry.amountInvested > 0 && (
              <div className="min-w-[60px]">
                <p className="text-xs text-cream/40">Return</p>
                <p className={`font-bold text-sm ${ret >= 0 ? "text-emerald-light" : "text-ruby-light"}`}>
                  {ret >= 0 ? "+" : ""}{retPct.toFixed(1)}%
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Inline education */}
      {showInfo && subcat && (
        <div className="mt-3 p-3 rounded-lg glass border border-gold/10">
          <p className="text-xs text-gold font-semibold mb-1" style={{ fontFamily: "Cinzel, serif" }}>What is {subcat.label}?</p>
          <p className="text-xs text-cream/60 leading-relaxed">{subcat.desc}</p>
        </div>
      )}
    </div>
  );
}

function AddEntryForm({ onSubmit, onCancel }: { onSubmit: (entry: Omit<FinanceEntry, "id">) => void; onCancel: () => void }) {
  const [category, setCategory] = useState<string>("equity");
  const [subcategory, setSubcategory] = useState<string>("");
  const [name, setName] = useState("");
  const [amountInvested, setAmountInvested] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [startDate, setStartDate] = useState("");
  const [premium, setPremium] = useState("");
  const [coverAmount, setCoverAmount] = useState("");
  const [emi, setEmi] = useState("");
  const [interestRate, setInterestRate] = useState("");

  const cat = FINANCE_CATEGORIES[category as CategoryKey];
  const isProtection = category === "protection";
  const isLiability = category === "liabilities";

  const handleSubmit = () => {
    if (!name || !subcategory) return;
    onSubmit({
      category,
      subcategory,
      name,
      amountInvested: Number(amountInvested) || 0,
      currentValue: Number(currentValue) || 0,
      startDate: startDate || new Date().toISOString().split("T")[0],
      ...(isProtection && { premium: Number(premium) || 0, premiumFrequency: "yearly" as const, coverAmount: Number(coverAmount) || 0 }),
      ...(isLiability && { emi: Number(emi) || 0, interestRate: Number(interestRate) || 0 }),
    });
  };

  return (
    <div className="card-3d p-6 space-y-4">
      <h4 className="text-gold font-semibold" style={{ fontFamily: "Cinzel, serif" }}>Add New Entry</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-cream/50 mb-1 block">Category</label>
          <select value={category} onChange={(e) => { setCategory(e.target.value); setSubcategory(""); }}
            className="w-full px-4 py-2.5 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none bg-transparent">
            {(Object.entries(FINANCE_CATEGORIES) as [string, { label: string }][]).map(([key, c]) => (
              <option key={key} value={key} className="bg-navy text-cream">{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-cream/50 mb-1 block">Type</label>
          <select value={subcategory} onChange={(e) => setSubcategory(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none bg-transparent">
            <option value="" className="bg-navy">Select type...</option>
            {cat?.subcategories.map((s) => (
              <option key={s.key} value={s.key} className="bg-navy text-cream">{s.label}</option>
            ))}
          </select>
        </div>
        <FormField label="Name" value={name} onChange={setName} placeholder="e.g. SBI Bluechip Fund" />
        <FormField label="Date" value={startDate} onChange={setStartDate} type="date" />

        {isProtection ? (
          <>
            <FormField label="Annual Premium (₹)" value={premium} onChange={setPremium} type="number" placeholder="e.g. 12000" />
            <FormField label="Cover Amount (₹)" value={coverAmount} onChange={setCoverAmount} type="number" placeholder="e.g. 10000000" />
          </>
        ) : isLiability ? (
          <>
            <FormField label="Outstanding Amount (₹)" value={currentValue} onChange={setCurrentValue} type="number" placeholder="e.g. 1800000" />
            <FormField label="Monthly EMI (₹)" value={emi} onChange={setEmi} type="number" placeholder="e.g. 22000" />
            <FormField label="Interest Rate (%)" value={interestRate} onChange={setInterestRate} type="number" placeholder="e.g. 8.5" />
          </>
        ) : (
          <>
            <FormField label="Amount Invested (₹)" value={amountInvested} onChange={setAmountInvested} type="number" placeholder="e.g. 100000" />
            <FormField label="Current Value (₹)" value={currentValue} onChange={setCurrentValue} type="number" placeholder="e.g. 115000" />
          </>
        )}
      </div>

      {/* Show subcategory description */}
      {subcategory && cat?.subcategories.find((s) => s.key === subcategory) && (
        <div className="p-3 rounded-lg glass border border-gold/10">
          <p className="text-xs text-cream/50 leading-relaxed">
            💡 {cat.subcategories.find((s) => s.key === subcategory)?.desc}
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <button onClick={handleSubmit}
          className="btn-3d bg-gradient-to-r from-gold-dark to-gold text-navy px-6 py-2.5 rounded-xl text-sm font-semibold">
          Save
        </button>
        <button onClick={onCancel} className="px-6 py-2.5 rounded-xl text-sm text-cream/60 hover:text-cream glass">Cancel</button>
      </div>
    </div>
  );
}

function FormField({ label, value, onChange, placeholder, type = "text" }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label className="text-xs text-cream/50 mb-1 block">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="w-full px-4 py-2.5 rounded-xl glass text-cream text-sm border border-white/10 focus:border-gold/40 focus:outline-none transition-colors bg-transparent placeholder:text-cream/20" />
    </div>
  );
}

function SummaryCell({ label, value, sub, positive }: { label: string; value: string; sub?: string; positive?: boolean }) {
  return (
    <div className="text-center">
      <p className="text-xs text-cream/40 mb-1">{label}</p>
      <p className="text-xl font-bold text-cream" style={{ fontFamily: "Cinzel, serif" }}>{value}</p>
      {sub && <p className={`text-xs mt-0.5 ${positive ? "text-emerald-light" : "text-ruby-light"}`}>{sub}</p>}
    </div>
  );
}

function FilterButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className={`whitespace-nowrap px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-200 btn-3d ${active ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60 hover:text-cream"}`}>
      {label}
    </button>
  );
}
