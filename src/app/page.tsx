"use client";

import { useState } from "react";
import Dashboard from "@/components/Dashboard";
import Investments from "@/components/Investments";
import Advisors from "@/components/Advisors";
import Learn from "@/components/Learn";
import Onboarding from "@/components/Onboarding";
import { type UserProfile, type FinanceEntry, DEFAULT_PROFILE, SAMPLE_ENTRIES } from "@/lib/financeData";

const tabs = ["Dashboard", "Investments", "Advisors", "Learn"] as const;
type Tab = (typeof tabs)[number];

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("Dashboard");
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({ ...DEFAULT_PROFILE });
  const [entries, setEntries] = useState<FinanceEntry[]>([]);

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
      <div className="flex gap-2 mb-8 p-1.5 rounded-2xl glass w-fit mx-auto overflow-x-auto">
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

      {activeTab === "Dashboard" && <Dashboard entries={entries} profile={profile} />}
      {activeTab === "Investments" && <Investments entries={entries} setEntries={setEntries} profile={profile} />}
      {activeTab === "Advisors" && <Advisors profile={profile} entries={entries} />}
      {activeTab === "Learn" && <Learn />}
    </div>
  );
}
