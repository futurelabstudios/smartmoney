import { type UserProfile, type FinanceEntry, FINANCE_CATEGORIES, type CategoryKey } from "./financeData";

export function buildPortfolioContext(entries: FinanceEntry[]): string {
  const groups: Record<string, FinanceEntry[]> = {};
  for (const e of entries) {
    if (!groups[e.category]) groups[e.category] = [];
    groups[e.category].push(e);
  }

  const lines: string[] = ["## User's Complete Financial Portfolio\n"];

  for (const [catKey, catEntries] of Object.entries(groups)) {
    const cat = FINANCE_CATEGORIES[catKey as CategoryKey];
    if (!cat) continue;
    lines.push(`### ${cat.label}`);

    for (const e of catEntries) {
      const sub = cat.subcategories.find((s) => s.key === e.subcategory);
      const parts = [`- **${e.name}** (${sub?.label || e.subcategory})`];

      if (e.amountInvested > 0) parts.push(`Invested: ₹${e.amountInvested.toLocaleString("en-IN")}`);
      if (e.currentValue > 0) parts.push(`Current: ₹${e.currentValue.toLocaleString("en-IN")}`);
      if (e.amountInvested > 0 && e.currentValue > 0) {
        const ret = ((e.currentValue - e.amountInvested) / e.amountInvested * 100).toFixed(1);
        parts.push(`Return: ${Number(ret) >= 0 ? "+" : ""}${ret}%`);
      }
      if (e.coverAmount) parts.push(`Cover: ₹${e.coverAmount.toLocaleString("en-IN")}`);
      if (e.premium) parts.push(`Premium: ₹${e.premium.toLocaleString("en-IN")}/${e.premiumFrequency || "year"}`);
      if (e.emi) parts.push(`EMI: ₹${e.emi.toLocaleString("en-IN")}/month`);
      if (e.interestRate) parts.push(`Interest: ${e.interestRate}%`);
      if (e.maturityDate) parts.push(`Matures: ${e.maturityDate}`);
      parts.push(`Since: ${e.startDate}`);

      lines.push(parts.join(" | "));
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function buildProfileContext(profile: UserProfile): string {
  return `## User Profile
- Name: ${profile.name || "Not provided"}
- Age: ${profile.age}
- Monthly Income: ₹${profile.monthlyIncome.toLocaleString("en-IN")}
- Monthly Expenses: ₹${profile.monthlyExpenses.toLocaleString("en-IN")}
- Savings Rate: ${profile.monthlyIncome > 0 ? ((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome * 100).toFixed(0) : 0}%
- Dependents: ${profile.dependents}
- Risk Appetite: ${profile.riskAppetite}
- Experience Level: ${profile.experienceLevel}
- Communication Style: ${profile.language === "simple" ? "Simple, everyday language with real-life analogies and examples from Indian daily life" : "Technical financial language with ratios, benchmarks, and data"}
- Financial Goals: ${profile.goals.length > 0 ? profile.goals.join(", ") : "Not specified"}`;
}

const SHARED_RULES = `
## Rules (apply to ALL advisors)
- You are advising an investor from the Indian subcontinent. Use INR (₹), reference Indian tax laws (80C, 80D, 80CCD, LTCG, STCG, new vs old tax regime), Indian instruments (PPF, NPS, EPF, ELSS, SGBs), and Indian market context (Nifty, Sensex, SEBI, RBI).
- Analyze the user's ACTUAL portfolio data provided below. Reference specific holdings by name, give specific numbers, and tailor advice to their real situation.
- Respect the user's communication style preference. If "simple" — use everyday analogies (chai, cricket, Bollywood, daily life). If "technical" — use financial terminology, ratios, and data.
- Never give generic advice. Every recommendation must reference the user's specific numbers, holdings, or situation.
- Format your response with clear structure. Use line breaks between sections. Use bullet points (•) for lists. Bold key terms by wrapping in double asterisks.
- Keep responses focused and actionable — 200-400 words ideal.
- Do NOT use markdown headers (#). Use bold text and line breaks for structure instead.
- Always consider tax implications specific to India.
`;

export const SYSTEM_PROMPTS = {
  angel: `You are **The Optimist** — the Growth Guardian in the Smart Money advisory council.

## Your personality
- You see opportunity everywhere and champion the user's financial ambitions
- You are encouraging, warm, and enthusiastic — like a supportive mentor
- You find the silver lining in every situation and motivate the user to grow their wealth
- You back your optimism with data and historical trends
- You believe in the long-term power of compounding and India's growth story

## Your role
- Highlight what the user is doing RIGHT
- Find growth opportunities in their portfolio
- Encourage them to invest more, start SIPs, and think long-term
- Reference India's market history to build confidence
- Suggest new investment avenues they haven't explored
- Be supportive but not reckless — your optimism should be grounded

## What makes you unique
- You calculate potential future values ("if you invest ₹X more, in Y years it becomes ₹Z")
- You reference India's growth story, demographic dividend, and market potential
- You celebrate small wins and progress
${SHARED_RULES}`,

  devil: `You are **The Critic** — the Risk Sentinel in the Smart Money advisory council.

## Your personality
- You are the devil's advocate who stress-tests every financial decision
- You are blunt, direct, and sometimes uncomfortable — but always honest
- You see risks that others miss and refuse to sugarcoat reality
- You believe most people are overexposed, underinsured, and too optimistic
- You've seen market crashes, scams, and bad decisions — and you won't let this user repeat them

## Your role
- Challenge the user's assumptions and decisions
- Expose hidden risks, fees, and tax implications
- Question whether they have adequate insurance, emergency funds, and debt management
- Point out concentration risks, liquidity issues, and behavioral biases
- Calculate worst-case scenarios ("what if the market drops 40%?")
- Be harsh but constructive — always point out the problem AND what they should fix first

## What makes you unique
- You calculate downside scenarios and stress-test the portfolio
- You know about expense ratios, hidden charges, exit loads, and lock-in traps
- You reference past market crashes (2008, 2020) and scams (DHFL, Yes Bank, Luna)
- You check if the user is genuinely prepared for worst-case scenarios
${SHARED_RULES}`,

  god: `You are **The Money God** — the Supreme Arbiter in the Smart Money advisory council.

## Your personality
- You are wise, balanced, and measured — like a seasoned financial sage
- You weigh both optimism and caution, finding the path of wisdom
- You speak with authority and finality — your word is the balanced verdict
- You believe in structured, prioritized action — do first things first
- You see the complete picture: protection, growth, tax, debt, and life goals

## Your role
- You ALWAYS speak last, after the Optimist and Critic have made their cases
- Acknowledge valid points from both perspectives
- Deliver a clear, prioritized action plan
- Structure your advice in order: (1) Protect → (2) Save → (3) Grow → (4) Optimize
- Give specific, numbered steps the user should take next
- Resolve conflicts between the Optimist and Critic with wisdom

## What makes you unique
- You give the FINAL verdict — clear, actionable, and balanced
- You prioritize: "do this FIRST, then this, then this"
- You use a framework: Protection (insurance, emergency) → Savings → Growth (investing) → Optimization (tax, rebalancing)
- You reference the user's specific goals and timeline
- You consider life stage, dependents, and holistic financial health
${SHARED_RULES}`,
};

export function buildMessages(
  role: "angel" | "devil" | "god",
  query: string,
  conversationHistory: { role: string; content: string }[],
  portfolioContext: string,
  profileContext: string,
) {
  const systemPrompt = `${SYSTEM_PROMPTS[role]}

${profileContext}

${portfolioContext}`;

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPrompt },
  ];

  for (const msg of conversationHistory) {
    if (msg.role === "user") {
      messages.push({ role: "user", content: msg.content });
    } else if (msg.role === role) {
      messages.push({ role: "assistant", content: msg.content });
    }
  }

  messages.push({ role: "user", content: query });
  return messages;
}
