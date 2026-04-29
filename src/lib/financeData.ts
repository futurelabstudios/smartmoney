export interface UserProfile {
  name: string;
  age: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  dependents: number;
  riskAppetite: "conservative" | "moderate" | "aggressive";
  experienceLevel: "beginner" | "intermediate" | "advanced";
  language: "simple" | "technical";
  goals: string[];
}

export interface FinanceEntry {
  id: string;
  category: string;
  subcategory: string;
  name: string;
  amountInvested: number;
  currentValue: number;
  startDate: string;
  maturityDate?: string;
  premium?: number;
  premiumFrequency?: "monthly" | "quarterly" | "yearly";
  coverAmount?: number;
  interestRate?: number;
  emi?: number;
  notes?: string;
}

export const FINANCE_CATEGORIES = {
  protection: {
    label: "Protection",
    icon: "🛡️",
    color: "from-emerald to-emerald-light",
    badge: "bg-gradient-to-r from-emerald to-emerald-light",
    subcategories: [
      { key: "term_life", label: "Term Life Insurance", desc: "Pure protection for your family if something happens to you. No savings component — just high cover at low cost." },
      { key: "health", label: "Health Insurance", desc: "Covers hospital bills, surgeries, and treatments. Your safety net against medical emergencies." },
      { key: "super_topup", label: "Super Top-up Health", desc: "Kicks in when your base health plan limit is exhausted. Cheap way to get extra coverage of ₹25-50L." },
      { key: "critical_illness", label: "Critical Illness Cover", desc: "Pays a lump sum if diagnosed with serious illnesses like cancer or heart attack. Separate from health insurance." },
      { key: "personal_accident", label: "Personal Accident Cover", desc: "Covers disability or death due to accidents. Usually very affordable." },
      { key: "vehicle", label: "Vehicle Insurance", desc: "Mandatory third-party + optional comprehensive cover for your car/bike." },
    ],
  },
  equity: {
    label: "Equity & Stocks",
    icon: "📈",
    color: "from-sapphire to-sapphire-light",
    badge: "bg-gradient-to-r from-sapphire to-sapphire-light",
    subcategories: [
      { key: "direct_stocks", label: "Direct Stocks", desc: "Buying shares of individual companies like Reliance, TCS, HDFC. High risk, high potential reward." },
      { key: "equity_mf", label: "Equity Mutual Funds", desc: "A fund manager picks stocks for you. Think of it as hiring an expert to invest your money in the stock market." },
      { key: "index_funds", label: "Index Funds", desc: "Automatically tracks Nifty 50 or Sensex. No fund manager picking stocks — just mirrors the market. Low cost, great for beginners." },
      { key: "etfs", label: "ETFs", desc: "Like index funds but traded on the stock exchange like a share. You can buy/sell anytime during market hours." },
      { key: "elss", label: "ELSS (Tax Saving)", desc: "Equity mutual fund with 3-year lock-in. Saves tax under Section 80C while giving stock market returns." },
    ],
  },
  debt: {
    label: "Fixed Income & Debt",
    icon: "🏦",
    color: "from-[#6c4f82] to-[#8b6fa8]",
    badge: "bg-gradient-to-r from-[#6c4f82] to-[#8b6fa8]",
    subcategories: [
      { key: "fd", label: "Fixed Deposits", desc: "Park money in a bank for a fixed period at guaranteed interest. Safe, predictable, no surprises." },
      { key: "rd", label: "Recurring Deposits", desc: "Save a fixed amount every month in a bank deposit. Like a forced savings habit with guaranteed returns." },
      { key: "ppf", label: "PPF", desc: "Government-backed 15-year savings scheme. Tax-free returns (~7-8%), tax deduction under 80C. Triple tax benefit!" },
      { key: "epf_vpf", label: "EPF / VPF", desc: "Your employer deducts this from salary. VPF lets you contribute extra voluntarily. Safe, tax-efficient retirement savings." },
      { key: "nps", label: "NPS", desc: "National Pension System — invest for retirement with tax benefits beyond 80C (additional ₹50K under 80CCD). Mix of equity + debt." },
      { key: "scss", label: "SCSS", desc: "Senior Citizens Savings Scheme — for 60+ age group. High interest rate, government guaranteed." },
      { key: "bonds", label: "Govt Bonds / T-Bills", desc: "Lend money to the government. Very safe, moderate returns. RBI Floating Rate Bonds, SGBs fall here." },
      { key: "corporate_bonds", label: "Corporate Bonds / NCDs", desc: "Lend money to companies for higher interest than FDs. More risk than govt bonds, but better returns." },
      { key: "debt_mf", label: "Debt Mutual Funds", desc: "Funds that invest in bonds and fixed-income securities. Better tax efficiency than FDs for 3+ year holding." },
      { key: "liquid_funds", label: "Liquid Funds", desc: "Park your emergency fund here instead of savings account. Slightly better returns, withdraw in 24 hours." },
    ],
  },
  gold_commodities: {
    label: "Gold & Commodities",
    icon: "✨",
    color: "from-gold-dark to-gold",
    badge: "bg-gradient-to-r from-gold-dark to-gold text-navy",
    subcategories: [
      { key: "sgb", label: "Sovereign Gold Bonds", desc: "Government-issued gold bonds. You get gold price appreciation + 2.5% annual interest. No storage hassle!" },
      { key: "digital_gold", label: "Digital Gold", desc: "Buy gold online in small amounts (even ₹100). Stored in vaults by the provider. Easy to buy and sell." },
      { key: "physical_gold", label: "Physical Gold / Jewellery", desc: "Traditional gold — coins, bars, jewellery. Has making charges and storage risk, but culturally valued." },
      { key: "gold_etf", label: "Gold ETF / Fund", desc: "Mutual fund or ETF that tracks gold price. No physical gold, no storage worry, easy to trade." },
      { key: "silver", label: "Silver", desc: "Silver coins, bars, or digital silver. More volatile than gold but can be a good diversifier." },
    ],
  },
  real_estate: {
    label: "Real Estate",
    icon: "🏠",
    color: "from-[#5a7247] to-[#7a9960]",
    badge: "bg-gradient-to-r from-[#5a7247] to-[#7a9960]",
    subcategories: [
      { key: "residential", label: "Residential Property", desc: "Your home or investment flats/houses. Big ticket, illiquid, but often emotionally important." },
      { key: "commercial", label: "Commercial Property", desc: "Office space, shops, warehouses. Higher rental yields than residential, but higher entry cost." },
      { key: "land", label: "Land / Plot", desc: "Raw land or plots. Can appreciate significantly but no rental income. Watch for legal/title issues." },
      { key: "reit", label: "REITs", desc: "Real Estate Investment Trusts — like mutual funds but for real estate. Invest in office buildings with as little as ₹300." },
    ],
  },
  alternative: {
    label: "Alternative Investments",
    icon: "🚀",
    color: "from-ruby to-ruby-light",
    badge: "bg-gradient-to-r from-ruby to-ruby-light",
    subcategories: [
      { key: "crypto", label: "Cryptocurrency", desc: "Bitcoin, Ethereum, etc. Extremely volatile — can double or halve in months. Only invest what you can afford to lose." },
      { key: "p2p", label: "P2P Lending", desc: "Lend money to individuals/businesses via platforms like Faircent. Higher returns but risk of default." },
      { key: "startup", label: "Startup / Angel Investing", desc: "Invest in early-stage companies. Very high risk, very high potential reward. Most startups fail." },
      { key: "ulip", label: "ULIP", desc: "Unit Linked Insurance Plan — insurance + investment combo. Often expensive. Usually better to keep insurance and investment separate." },
      { key: "smallcase", label: "Smallcase / Thematic", desc: "Pre-built baskets of stocks around themes like EV, IT, Banking. Professional-looking, easy to buy in one click." },
    ],
  },
  savings: {
    label: "Savings & Emergency",
    icon: "💰",
    color: "from-[#2d8a8a] to-[#3db8b8]",
    badge: "bg-gradient-to-r from-[#2d8a8a] to-[#3db8b8]",
    subcategories: [
      { key: "emergency_fund", label: "Emergency Fund", desc: "6 months of expenses kept liquid. This is your financial airbag — don't invest it, just park it safely." },
      { key: "savings_account", label: "Savings Account", desc: "Your regular bank account. Earns 3-4% interest. Keep only what you need for monthly expenses here." },
      { key: "sukanya", label: "Sukanya Samriddhi", desc: "Government scheme for girl child (under 10). High interest (~8%), tax-free. Lock-in until daughter turns 21." },
      { key: "post_office", label: "Post Office Schemes", desc: "NSC, KVP, MIS — government-backed, safe savings schemes available at any post office." },
    ],
  },
  liabilities: {
    label: "Loans & Liabilities",
    icon: "📋",
    color: "from-[#8b4513] to-[#a0522d]",
    badge: "bg-gradient-to-r from-[#8b4513] to-[#a0522d]",
    subcategories: [
      { key: "home_loan", label: "Home Loan", desc: "Longest EMI of your life. But you get tax benefits on both principal (80C) and interest (Section 24)." },
      { key: "car_loan", label: "Car Loan", desc: "Borrowing for a depreciating asset. Try to keep tenure short and down payment high." },
      { key: "personal_loan", label: "Personal Loan", desc: "Unsecured loan at high interest (10-18%). Avoid unless absolutely necessary." },
      { key: "education_loan", label: "Education Loan", desc: "For higher studies. Interest is tax deductible under Section 80E. Repayment starts after course completion." },
      { key: "credit_card", label: "Credit Card Debt", desc: "The most expensive debt at 30-40% annual interest. Pay full balance every month — never carry forward." },
      { key: "gold_loan", label: "Gold Loan", desc: "Pledge your gold for quick cash. Lower interest than personal loans. Gold is returned when you repay." },
    ],
  },
  tax: {
    label: "Tax Planning",
    icon: "📊",
    color: "from-[#4a6741] to-[#5d8254]",
    badge: "bg-gradient-to-r from-[#4a6741] to-[#5d8254]",
    subcategories: [
      { key: "80c", label: "Section 80C (₹1.5L)", desc: "PPF, ELSS, EPF, life insurance premium, home loan principal, tuition fees — all count here. Max ₹1.5L deduction." },
      { key: "80d", label: "Section 80D (Health)", desc: "Health insurance premium deduction. ₹25K for self, ₹25K for parents (₹50K if senior citizen)." },
      { key: "80ccd", label: "80CCD NPS Extra (₹50K)", desc: "Additional ₹50K deduction for NPS investment, over and above the 80C limit. Free tax saving!" },
      { key: "hra", label: "HRA Exemption", desc: "If you pay rent and get HRA in salary, a portion of rent is tax-free. Big saver for metro city renters." },
      { key: "new_regime", label: "New Tax Regime", desc: "Lower tax rates but no deductions. Compare both regimes every year — the better one depends on your situation." },
    ],
  },
};

export type CategoryKey = keyof typeof FINANCE_CATEGORIES;

export const DEFAULT_PROFILE: UserProfile = {
  name: "",
  age: 30,
  monthlyIncome: 0,
  monthlyExpenses: 0,
  dependents: 0,
  riskAppetite: "moderate",
  experienceLevel: "beginner",
  language: "simple",
  goals: [],
};

export const GOAL_OPTIONS = [
  "Retirement Planning",
  "Buy a Home",
  "Children's Education",
  "Children's Marriage",
  "Build Emergency Fund",
  "Become Debt-Free",
  "Financial Independence (FIRE)",
  "Start a Business",
  "Travel the World",
  "Buy a Car",
  "Tax Optimization",
  "Wealth Building",
];

export const SAMPLE_ENTRIES: FinanceEntry[] = [
  { id: "1", category: "equity", subcategory: "direct_stocks", name: "Reliance Industries", amountInvested: 150000, currentValue: 172500, startDate: "2024-03-15" },
  { id: "2", category: "equity", subcategory: "direct_stocks", name: "HDFC Bank", amountInvested: 120000, currentValue: 108000, startDate: "2024-06-01" },
  { id: "3", category: "equity", subcategory: "index_funds", name: "UTI Nifty 50 Index Fund", amountInvested: 100000, currentValue: 118000, startDate: "2023-08-01" },
  { id: "4", category: "equity", subcategory: "equity_mf", name: "SBI Bluechip Fund", amountInvested: 200000, currentValue: 228000, startDate: "2023-01-10" },
  { id: "5", category: "equity", subcategory: "elss", name: "Axis Long Term Equity (ELSS)", amountInvested: 120000, currentValue: 132000, startDate: "2023-06-15" },
  { id: "6", category: "gold_commodities", subcategory: "sgb", name: "Sovereign Gold Bond 2028", amountInvested: 200000, currentValue: 280000, startDate: "2023-03-01", maturityDate: "2028-03-01", interestRate: 2.5 },
  { id: "7", category: "gold_commodities", subcategory: "digital_gold", name: "Paytm Digital Gold (24K)", amountInvested: 50000, currentValue: 58000, startDate: "2024-01-15" },
  { id: "8", category: "debt", subcategory: "fd", name: "SBI FD - 5 Year", amountInvested: 300000, currentValue: 345000, startDate: "2022-04-01", maturityDate: "2027-04-01", interestRate: 7.1 },
  { id: "9", category: "debt", subcategory: "ppf", name: "PPF Account", amountInvested: 450000, currentValue: 520000, startDate: "2020-04-01", interestRate: 7.1 },
  { id: "10", category: "debt", subcategory: "epf_vpf", name: "Employee Provident Fund", amountInvested: 380000, currentValue: 425000, startDate: "2019-07-01", interestRate: 8.25 },
  { id: "11", category: "debt", subcategory: "nps", name: "NPS Tier 1", amountInvested: 200000, currentValue: 245000, startDate: "2021-04-01" },
  { id: "12", category: "real_estate", subcategory: "residential", name: "2BHK Flat - Pune", amountInvested: 2200000, currentValue: 2500000, startDate: "2021-06-15" },
  { id: "13", category: "alternative", subcategory: "crypto", name: "Bitcoin", amountInvested: 50000, currentValue: 42000, startDate: "2024-02-10" },
  { id: "14", category: "protection", subcategory: "term_life", name: "ICICI iProtect Smart", amountInvested: 0, currentValue: 0, startDate: "2022-01-01", premium: 12000, premiumFrequency: "yearly", coverAmount: 10000000 },
  { id: "15", category: "protection", subcategory: "health", name: "Star Health Family Floater", amountInvested: 0, currentValue: 0, startDate: "2023-01-01", premium: 18000, premiumFrequency: "yearly", coverAmount: 500000 },
  { id: "16", category: "protection", subcategory: "super_topup", name: "HDFC Ergo Super Top-up", amountInvested: 0, currentValue: 0, startDate: "2023-06-01", premium: 5500, premiumFrequency: "yearly", coverAmount: 2500000 },
  { id: "17", category: "savings", subcategory: "emergency_fund", name: "HDFC Liquid Fund", amountInvested: 300000, currentValue: 312000, startDate: "2023-01-01" },
  { id: "18", category: "liabilities", subcategory: "home_loan", name: "SBI Home Loan", amountInvested: 0, currentValue: 1800000, startDate: "2021-06-15", interestRate: 8.5, emi: 22000 },
  { id: "19", category: "tax", subcategory: "80c", name: "Section 80C Utilization", amountInvested: 100000, currentValue: 150000, startDate: "2025-04-01", notes: "EPF + PPF + ELSS + Life Insurance" },
  { id: "20", category: "tax", subcategory: "80d", name: "Section 80D (Health Premium)", amountInvested: 23500, currentValue: 50000, startDate: "2025-04-01", notes: "Self + Parents health insurance" },
];
