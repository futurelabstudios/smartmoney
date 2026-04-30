"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import Investments from "@/components/Investments";
import Advisors from "@/components/Advisors";
import Learn from "@/components/Learn";
import Onboarding from "@/components/Onboarding";
import Settings from "@/components/Settings";
import { type UserProfile, type FinanceEntry, DEFAULT_PROFILE, SAMPLE_ENTRIES } from "@/lib/financeData";

const tabs = ["Dashboard", "Investments", "Advisors", "Learn"] as const;
type Tab = (typeof tabs)[number];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({ ...DEFAULT_PROFILE });
  const [entries, setEntries] = useState<FinanceEntry[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  const handleOnboardingComplete = (p: UserProfile, _selectedCategories: string[]) => {
    setProfile(p);
    setEntries([...SAMPLE_ENTRIES]);
    setIsOnboarded(true);
  };

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Tab bar with settings */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <div className="flex gap-2 p-1.5 rounded-2xl glass overflow-x-auto">
          {tabs.map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 whitespace-nowrap ${
                activeTab === tab
                  ? "bg-gradient-to-r from-gold-dark to-gold text-navy shadow-lg shadow-gold/20"
                  : "text-cream/60 hover:text-cream hover:bg-white/5"
              }`}
              style={{ fontFamily: "Cinzel, serif" }}>
              {tab}
            </button>
          ))}
        </div>
        <button onClick={() => setShowSettings(true)}
          className="w-10 h-10 rounded-xl glass flex items-center justify-center text-cream/40 hover:text-gold hover:border-gold/30 transition-all border border-white/10 shrink-0"
          title="AI Settings">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
          </svg>
        </button>
      </div>

      {activeTab === "Dashboard" && <Dashboard entries={entries} profile={profile} />}
      {activeTab === "Investments" && <Investments entries={entries} setEntries={setEntries} profile={profile} />}
      {activeTab === "Advisors" && <Advisors profile={profile} entries={entries} />}
      {activeTab === "Learn" && <Learn />}

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}
