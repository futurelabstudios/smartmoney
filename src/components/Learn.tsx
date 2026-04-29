"use client";

import { useState } from "react";
import { FINANCE_CATEGORIES, type CategoryKey } from "@/lib/financeData";

export default function Learn() {
  const [expandedCat, setExpandedCat] = useState<string | null>(null);
  const [expandedSub, setExpandedSub] = useState<string | null>(null);

  const categories = Object.entries(FINANCE_CATEGORIES) as [CategoryKey, typeof FINANCE_CATEGORIES[CategoryKey]][];

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>Financial Encyclopedia</h3>
        <p className="text-sm text-cream/40 mt-2 max-w-lg mx-auto">
          Tap any topic to understand it in plain language. No jargon, no confusion — just clear explanations with real-life examples.
        </p>
      </div>

      <div className="space-y-3">
        {categories.map(([key, cat]) => {
          const isExpanded = expandedCat === key;
          return (
            <div key={key} className="card-3d overflow-hidden">
              <button onClick={() => setExpandedCat(isExpanded ? null : key)}
                className="w-full p-5 flex items-center gap-4 text-left hover:bg-white/[0.02] transition-colors">
                <span className="text-2xl">{cat.icon}</span>
                <div className="flex-1">
                  <h4 className="font-semibold text-cream" style={{ fontFamily: "Cinzel, serif" }}>{cat.label}</h4>
                  <p className="text-xs text-cream/40">{cat.subcategories.length} topics</p>
                </div>
                <span className={`text-cream/30 transition-transform duration-300 ${isExpanded ? "rotate-90" : ""}`}>▶</span>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 space-y-2">
                  {cat.subcategories.map((sub) => {
                    const isSubExpanded = expandedSub === sub.key;
                    return (
                      <div key={sub.key}>
                        <button onClick={() => setExpandedSub(isSubExpanded ? null : sub.key)}
                          className="w-full text-left p-3 rounded-xl glass hover:bg-white/[0.03] transition-colors flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${cat.color}`} />
                          <span className="text-sm font-medium text-cream/80 flex-1">{sub.label}</span>
                          <span className={`text-cream/20 text-xs transition-transform ${isSubExpanded ? "rotate-90" : ""}`}>▶</span>
                        </button>
                        {isSubExpanded && (
                          <div className="ml-5 mt-2 p-4 rounded-xl glass border border-gold/10">
                            <p className="text-sm text-cream/70 leading-relaxed">{sub.desc}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
