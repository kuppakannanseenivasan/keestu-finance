import {
  calculateEMI,
  calculateFinancialFreedom,
  calculateGoalSIP,
  calculateSalaryReplacement,
  calculateSIP
} from './calculations';
import { formatCurrency } from './format';

const ROUTE_MAP = {
  emi: '/calculators/emi',
  sip: '/calculators/sip',
  compound: '/calculators/compound',
  goal: '/?section=goal-calculator',
  insights: '/?section=smart-insights',
  home: '/'
};

const REQUIRED_FIELDS = {
  emi: ['principal', 'rate', 'years'],
  sip: ['monthlyInvestment', 'rate', 'years'],
  goal: ['target', 'goalRate', 'goalYears'],
  compound: ['principal', 'rate', 'years'],
  insights_salary: ['salary', 'salaryInvestment', 'salaryRate'],
  insights_freedom: ['expenses', 'savings', 'freedomContribution', 'freedomRate']
};

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    return null;
  }
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    return null;
  }
}

function toAmount(numberText, unitText = '') {
  const raw = Number(String(numberText).replace(/,/g, ''));
  if (!Number.isFinite(raw)) {
    return null;
  }

  const unit = unitText.toLowerCase();
  if (unit === 'crore' || unit === 'cr') {
    return raw * 10000000;
  }
  if (unit === 'lakh' || unit === 'lac') {
    return raw * 100000;
  }
  if (unit === 'k' || unit === 'thousand') {
    return raw * 1000;
  }
  return raw;
}

function pickAmount(message, patterns) {
  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match) {
      return toAmount(match[1], match[2] || '');
    }
  }
  return null;
}

function pickRate(message, fallback = null) {
  const match = message.match(/(\d+(?:\.\d+)?)\s*%/);
  return match ? Number(match[1]) : fallback;
}

function pickYears(message, fallback = null) {
  const match = message.match(/(\d+(?:\.\d+)?)\s*(?:years|year|yrs|yr)/i);
  return match ? Number(match[1]) : fallback;
}

function createQuery(route, prefill = {}) {
  const params = new URLSearchParams();
  Object.entries(prefill).forEach(([key, value]) => {
    if (value !== null && value !== undefined) {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  if (!query) {
    return route;
  }
  return `${route}${route.includes('?') ? '&' : '?'}${query}`;
}

function inferIntent(message, previousIntent = null) {
  const normalized = message.toLowerCase();

  if (/(loan|emi|home loan|car loan|repayment|interest paid)/.test(normalized)) {
    return 'emi';
  }
  if (/(sip|mutual fund|monthly investment|wealth creation)/.test(normalized)) {
    return 'sip';
  }
  if (/(goal|target|1 crore|50 lakh)/.test(normalized)) {
    return 'goal';
  }
  if (/(compound|compounding|lumpsum)/.test(normalized)) {
    return 'compound';
  }
  if (/(salary replacement|replace my salary|financial clone|salary)/.test(normalized)) {
    return 'insights_salary';
  }
  if (/(financial freedom|expenses|inflation|rule of 72|real return|insight)/.test(normalized)) {
    return 'insights_freedom';
  }

  return previousIntent || 'home';
}

function extractSlots(intent, message, existingSlots = {}) {
  const normalized = message.toLowerCase();
  const slots = { ...existingSlots };

  const rate = pickRate(normalized, null);
  const years = pickYears(normalized, null);
  if (rate !== null) {
    slots.rate = rate;
    slots.goalRate = rate;
    slots.salaryRate = rate;
    slots.freedomRate = rate;
  }
  if (years !== null) {
    slots.years = years;
    slots.goalYears = years;
  }

  const principal = pickAmount(normalized, [
    /(?:loan amount|loan|principal|lumpsum)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i,
    /(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?\s*(?:loan|principal|lumpsum)/i
  ]);
  if (principal !== null) {
    slots.principal = principal;
  }

  const monthlyInvestment = pickAmount(normalized, [
    /(?:sip|monthly investment|invest(?:ing)?|contribution)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i
  ]);
  if (monthlyInvestment !== null) {
    slots.monthlyInvestment = monthlyInvestment;
    slots.salaryInvestment = monthlyInvestment;
    slots.freedomContribution = monthlyInvestment;
  }

  const target = pickAmount(normalized, [
    /(?:target|goal)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i
  ]);
  if (target !== null) {
    slots.target = target;
  }

  const salary = pickAmount(normalized, [
    /(?:salary|income)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i
  ]);
  if (salary !== null) {
    slots.salary = salary;
  }

  const expenses = pickAmount(normalized, [
    /(?:expenses|spending|monthly expense)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i
  ]);
  if (expenses !== null) {
    slots.expenses = expenses;
  }

  const savings = pickAmount(normalized, [
    /(?:savings|current savings|corpus)\D*(\d[\d,]*(?:\.\d+)?)\s*(crore|cr|lakh|lac|k|thousand)?/i
  ]);
  if (savings !== null) {
    slots.savings = savings;
    slots.salaryCorpus = savings;
  }

  const processingFee = pickAmount(normalized, [/processing fee\D*(\d+(?:\.\d+)?)/i]);
  if (processingFee !== null) {
    slots.fee = processingFee;
  }

  return slots;
}

function getMissing(intent, slots) {
  const required = REQUIRED_FIELDS[intent] || [];
  return required.filter((key) => slots[key] === null || slots[key] === undefined || slots[key] === 0);
}

function followupFor(intent, missing) {
  if (!missing.length) {
    return '';
  }

  const map = {
    principal: 'What is the principal/loan amount?',
    rate: 'What annual interest/return rate should I assume (in %)?',
    years: 'How many years should I calculate for?',
    monthlyInvestment: 'How much do you want to invest every month?',
    target: 'What is your target amount?',
    goalRate: 'What return % should I use for your goal plan?',
    goalYears: 'By when do you want to reach this target (years)?',
    salary: 'What is your monthly salary?',
    salaryInvestment: 'How much can you invest monthly toward salary replacement?',
    salaryRate: 'What expected annual return % should I assume?',
    expenses: 'What are your monthly expenses?',
    savings: 'How much current savings/corpus do you have?',
    freedomContribution: 'How much can you invest each month toward freedom?',
    freedomRate: 'What expected annual return % should I assume for freedom planning?'
  };

  return map[missing[0]] || 'Please share the missing numbers.';
}

function buildAppliedPlan(intent, slots) {
  if (intent === 'emi') {
    const principal = slots.principal || 2000000;
    const rate = slots.rate || 8.5;
    const years = slots.years || 20;
    const fee = slots.fee || 0.5;
    const result = calculateEMI({ principal, annualRate: rate, years });
    return {
      route: createQuery(ROUTE_MAP.emi, { principal: Math.round(principal), rate, years, fee }),
      response: `I mapped your loan inputs and can prefill EMI calculator now. Estimated EMI: ${formatCurrency(result.monthlyResult)}.`,
      insights: [
        `Total interest: ${formatCurrency(result.totalInterest)}`,
        `Tenure: ${years} years at ${rate}%`
      ]
    };
  }

  if (intent === 'sip') {
    const monthlyInvestment = slots.monthlyInvestment || 5000;
    const rate = slots.rate || 12;
    const years = slots.years || 15;
    const result = calculateSIP({ monthlyInvestment, annualRate: rate, years });
    return {
      route: createQuery(ROUTE_MAP.sip, {
        monthlyInvestment: Math.round(monthlyInvestment),
        rate,
        years
      }),
      response: `I captured your SIP plan and can auto-fill the calculator. Projected value: ${formatCurrency(result.totalValue)}.`,
      insights: [
        `Invested: ${formatCurrency(result.principal)}`,
        `Estimated gains: ${formatCurrency(result.totalInterest)}`
      ]
    };
  }

  if (intent === 'goal') {
    const target = slots.target || 10000000;
    const goalRate = slots.goalRate || 12;
    const goalYears = slots.goalYears || 15;
    const savings = slots.savings || 0;
    const goal = calculateGoalSIP({
      targetAmount: target,
      years: goalYears,
      annualRate: goalRate,
      existingCorpus: savings
    });
    return {
      route: createQuery(ROUTE_MAP.goal, {
        target: Math.round(target),
        goalRate,
        goalYears,
        existingCorpus: Math.round(savings)
      }),
      response: `Great, I can prefill Goal Calculator now. Required monthly investment is about ${formatCurrency(goal.requiredMonthlyInvestment)}.`,
      insights: [`Target: ${formatCurrency(target)}`, `Horizon: ${goalYears} years at ${goalRate}%`]
    };
  }

  if (intent === 'compound') {
    const principal = slots.principal || 200000;
    const rate = slots.rate || 10;
    const years = slots.years || 12;
    return {
      route: createQuery(ROUTE_MAP.compound, { principal: Math.round(principal), rate, years }),
      response: 'I can prefill the Compound Calculator with your numbers now.',
      insights: [`Principal: ${formatCurrency(principal)}`, `${years} years at ${rate}%`]
    };
  }

  if (intent === 'insights_salary') {
    const salary = slots.salary || 120000;
    const salaryCorpus = slots.salaryCorpus || 0;
    const salaryInvestment = slots.salaryInvestment || 30000;
    const salaryRate = slots.salaryRate || 11;
    const clone = calculateSalaryReplacement({
      monthlySalary: salary,
      currentInvestments: salaryCorpus,
      monthlyInvestment: salaryInvestment,
      annualRate: salaryRate
    });
    return {
      route: createQuery(ROUTE_MAP.insights, {
        salary: Math.round(salary),
        salaryCorpus: Math.round(salaryCorpus),
        salaryInvestment: Math.round(salaryInvestment),
        salaryRate
      }),
      response: clone.reached
        ? `I can prefill Smart Insights now. Salary replacement estimate: ${clone.yearsToGoal.toFixed(1)} years.`
        : 'I can prefill Smart Insights now. Under current inputs, salary replacement is beyond 100 years.',
      insights: [`Required corpus: ${formatCurrency(clone.requiredCorpus)}`]
    };
  }

  if (intent === 'insights_freedom') {
    const expenses = slots.expenses || 60000;
    const savings = slots.savings || 1000000;
    const freedomContribution = slots.freedomContribution || 30000;
    const freedomRate = slots.freedomRate || 10;
    const freedom = calculateFinancialFreedom({
      monthlyExpenses: expenses,
      currentSavings: savings,
      annualRate: freedomRate,
      monthlyContribution: freedomContribution
    });
    return {
      route: createQuery(ROUTE_MAP.insights, {
        expenses: Math.round(expenses),
        savings: Math.round(savings),
        freedomContribution: Math.round(freedomContribution),
        freedomRate
      }),
      response: freedom.reached
        ? `I can prefill Smart Insights now. Financial freedom estimate: ${freedom.yearsToFreedom.toFixed(1)} years.`
        : 'I can prefill Smart Insights now. These assumptions do not reach freedom within 100 years.',
      insights: [`Required corpus: ${formatCurrency(freedom.requiredCorpus)}`]
    };
  }

  return {
    route: ROUTE_MAP.home,
    response: 'Share your numbers and I will prefill the exact calculator fields for you.',
    insights: []
  };
}

function buildIntakeResponse({ message, state }) {
  const intent = inferIntent(message, state?.intent);
  if (intent === 'home') {
    return {
      intent: 'home',
      route: ROUTE_MAP.home,
      response: 'Tell me your exact goal with numbers and I will fill the calculator automatically.',
      insights: ['Example: Loan 50 lakh, 8.5%, 20 years', 'Example: SIP 15000 for 18 years at 12%'],
      followUp: 'Do you want EMI, SIP, goal planning, or financial freedom?',
      readyToApply: false,
      draft: { intent: 'home', slots: {} }
    };
  }

  const slots = extractSlots(intent, message, state?.slots || {});
  const missing = getMissing(intent, slots);

  if (missing.length > 0) {
    return {
      intent,
      route: null,
      response: 'I am collecting your details. I will auto-fill the right calculator once key inputs are complete.',
      insights: [
        `Captured: ${Object.keys(slots)
          .filter((key) => slots[key] !== null && slots[key] !== undefined)
          .slice(0, 4)
          .join(', ') || 'none yet'}`
      ],
      followUp: followupFor(intent, missing),
      readyToApply: false,
      draft: { intent, slots }
    };
  }

  const plan = buildAppliedPlan(intent, slots);
  return {
    intent,
    route: plan.route,
    response: plan.response,
    insights: plan.insights,
    followUp: 'Apply these values now?',
    readyToApply: true,
    draft: { intent, slots }
  };
}

export async function askOpenSourceAssistant({ message, history = [], state = { intent: null, slots: {} } }) {
  const model = import.meta.env.VITE_OLLAMA_MODEL || 'llama3.2:3b';
  const systemPrompt =
    'Return JSON only: {response, intent, route, insights, followUp}. Keep it short and practical.';

  const llmMessages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-4).map((item) => ({ role: item.role, content: item.content })),
    { role: 'user', content: message }
  ];

  const deterministic = buildIntakeResponse({ message, state });

  try {
    const res = await fetch('/api/ollama/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        messages: llmMessages
      })
    });

    if (!res.ok) {
      throw new Error('LLM unavailable');
    }

    const data = await res.json();
    const parsed = extractJson(data?.message?.content || '');
    if (!parsed?.response) {
      throw new Error('Invalid LLM JSON');
    }

    return {
      ...deterministic,
      response: deterministic.response,
      source: 'ollama'
    };
  } catch {
    return {
      ...deterministic,
      source: 'heuristic'
    };
  }
}
