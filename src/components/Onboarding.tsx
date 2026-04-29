"use client";

import { useState } from "react";
import { type UserProfile, DEFAULT_PROFILE, GOAL_OPTIONS, FINANCE_CATEGORIES, type CategoryKey } from "@/lib/financeData";

interface Props {
  onComplete: (profile: UserProfile, selectedCategories: string[]) => void;
}

export default function Onboarding({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<UserProfile>({ ...DEFAULT_PROFILE });
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const update = (fields: Partial<UserProfile>) => setProfile((p) => ({ ...p, ...fields }));

  const toggleGoal = (g: string) =>
    update({ goals: profile.goals.includes(g) ? profile.goals.filter((x) => x !== g) : [...profile.goals, g] });

  const toggleCategory = (key: string) =>
    setSelectedCategories((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));

  const steps = [
    // Step 0: Welcome
    <div key="welcome" className="text-center space-y-6">
      <div className="text-6xl animate-float">💰</div>
      <h2 className="text-3xl font-bold text-cream" style={{ fontFamily: "Cinzel, serif" }}>
        Welcome to Smart Money
      </h2>
      <p className="text-cream/60 max-w-md mx-auto leading-relaxed">
        Let&apos;s set up your complete financial picture. We&apos;ll ask a few questions to understand
        your situation and tailor everything just for you.
      </p>
      <p className="text-gold/40 text-xs">Takes about 2 minutes</p>
    </div>,

    // Step 1: Basic Info
    <div key="basics" className="space-y-5">
      <h3 className="text-xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>Tell us about yourself</h3>
      <FormInput label="Your Name" value={profile.name} onChange={(v) => update({ name: v })} placeholder="e.g. Rahul" />
      <FormInput label="Age" value={String(profile.age || "")} onChange={(v) => update({ age: Number(v) || 0 })} type="number" placeholder="e.g. 30" />
      <FormInput label="Monthly Income (₹)" value={String(profile.monthlyIncome || "")} onChange={(v) => update({ monthlyIncome: Number(v) || 0 })} type="number" placeholder="e.g. 120000" />
      <FormInput label="Monthly Expenses (₹)" value={String(profile.monthlyExpenses || "")} onChange={(v) => update({ monthlyExpenses: Number(v) || 0 })} type="number" placeholder="e.g. 75000" />
      <FormInput label="Number of Dependents" value={String(profile.dependents || "")} onChange={(v) => update({ dependents: Number(v) || 0 })} type="number" placeholder="e.g. 2" />
    </div>,

    // Step 2: Experience & Style
    <div key="style" className="space-y-6">
      <h3 className="text-xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>How should we talk to you?</h3>

      <div>
        <p className="text-sm text-cream/50 mb-3">Your investing experience</p>
        <div className="grid grid-cols-3 gap-3">
          {(["beginner", "intermediate", "advanced"] as const).map((level) => (
            <button key={level} onClick={() => update({ experienceLevel: level })}
              className={`p-4 rounded-xl text-center transition-all ${profile.experienceLevel === level ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60 hover:text-cream"}`}>
              <span className="text-2xl block mb-1">{level === "beginner" ? "🌱" : level === "intermediate" ? "🌿" : "🌳"}</span>
              <span className="text-xs font-semibold capitalize">{level}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-cream/50 mb-3">Risk appetite</p>
        <div className="grid grid-cols-3 gap-3">
          {(["conservative", "moderate", "aggressive"] as const).map((risk) => (
            <button key={risk} onClick={() => update({ riskAppetite: risk })}
              className={`p-4 rounded-xl text-center transition-all ${profile.riskAppetite === risk ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60 hover:text-cream"}`}>
              <span className="text-2xl block mb-1">{risk === "conservative" ? "🐢" : risk === "moderate" ? "🦊" : "🦅"}</span>
              <span className="text-xs font-semibold capitalize">{risk}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm text-cream/50 mb-3">How should we explain things?</p>
        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => update({ language: "simple" })}
            className={`p-4 rounded-xl text-left transition-all ${profile.language === "simple" ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60"}`}>
            <span className="text-lg font-semibold block">🗣️ Simple</span>
            <span className="text-xs opacity-70">Everyday language with real-life examples</span>
          </button>
          <button onClick={() => update({ language: "technical" })}
            className={`p-4 rounded-xl text-left transition-all ${profile.language === "technical" ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60"}`}>
            <span className="text-lg font-semibold block">📊 Technical</span>
            <span className="text-xs opacity-70">Financial terms, ratios, and benchmarks</span>
          </button>
        </div>
      </div>
    </div>,

    // Step 3: Goals
    <div key="goals" className="space-y-5">
      <h3 className="text-xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>What are your financial goals?</h3>
      <p className="text-sm text-cream/40">Pick all that apply — we&apos;ll tailor advice around these</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {GOAL_OPTIONS.map((goal) => (
          <button key={goal} onClick={() => toggleGoal(goal)}
            className={`p-3 rounded-xl text-xs font-medium text-left transition-all ${profile.goals.includes(goal) ? "bg-gradient-to-r from-gold-dark to-gold text-navy" : "glass text-cream/60 hover:text-cream"}`}>
            {profile.goals.includes(goal) ? "✓ " : ""}{goal}
          </button>
        ))}
      </div>
    </div>,

    // Step 4: What do you have?
    <div key="categories" className="space-y-5">
      <h3 className="text-xl font-bold text-gold" style={{ fontFamily: "Cinzel, serif" }}>What&apos;s in your financial life?</h3>
      <p className="text-sm text-cream/40">Select everything you currently have or are paying for</p>
      <div className="space-y-3">
        {(Object.entries(FINANCE_CATEGORIES) as [CategoryKey, typeof FINANCE_CATEGORIES[CategoryKey]][]).map(([key, cat]) => (
          <button key={key} onClick={() => toggleCategory(key)}
            className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-4 ${selectedCategories.includes(key) ? "bg-gradient-to-r " + cat.color + " text-white shadow-lg" : "glass text-cream/70 hover:text-cream"}`}>
            <span className="text-2xl">{cat.icon}</span>
            <div className="flex-1">
              <span className="font-semibold block">{cat.label}</span>
              <span className="text-xs opacity-60">{cat.subcategories.map((s) => s.label).slice(0, 3).join(", ")}...</span>
            </div>
            {selectedCategories.includes(key) && <span className="text-lg">✓</span>}
          </button>
        ))}
      </div>
    </div>,
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Progress */}
      <div className="flex gap-1 mb-8">
        {steps.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? "bg-gradient-to-r from-gold-dark to-gold" : "bg-white/10"}`} />
        ))}
      </div>

      <div className="card-3d p-8">{steps[step]}</div>

      <div className="flex justify-between mt-6">
        {step > 0 ? (
          <button onClick={() => setStep((s) => s - 1)} className="px-6 py-2.5 rounded-xl glass text-cream/60 hover:text-cream text-sm">
            ← Back
          </button>
        ) : <div />}

        {step < steps.length - 1 ? (
          <button onClick={() => setStep((s) => s + 1)}
            className="btn-3d bg-gradient-to-r from-gold-dark to-gold text-navy px-8 py-2.5 rounded-xl text-sm font-bold"
            style={{ fontFamily: "Cinzel, serif" }}>
            Continue →
          </button>
        ) : (
          <button onClick={() => onComplete(profile, selectedCategories)}
            className="btn-3d bg-gradient-to-r from-emerald to-emerald-light text-white px-8 py-2.5 rounded-xl text-sm font-bold"
            style={{ fontFamily: "Cinzel, serif" }}>
            Launch Smart Money 🚀
          </button>
        )}
      </div>
    </div>
  );
}

function FormInput({ label, value, onChange, placeholder, type = "text" }: {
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
