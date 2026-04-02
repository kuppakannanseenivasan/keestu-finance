import { clampPositive } from './format';

export function calculateEMI({
  principal,
  annualRate,
  years,
  extraMonthlyPayment = 0,
  annualPrepayment = 0
}) {
  const p = clampPositive(principal);
  const r = clampPositive(annualRate) / 1200;
  const n = Math.max(1, Math.round(clampPositive(years) * 12));
  const extraMonthly = clampPositive(extraMonthlyPayment);
  const annualLumpSum = clampPositive(annualPrepayment);

  const emi =
    r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);

  let outstanding = p;
  const timeline = [];
  const amortizationSchedule = [];
  const monthlySchedule = [];
  let totalPaid = 0;
  let yearInterest = 0;
  let yearPrincipal = 0;
  let monthsRun = 0;

  for (let month = 1; month <= n && outstanding > 0; month += 1) {
    const interest = outstanding * r;
    const regularPayment = Math.max(0, emi + extraMonthly);
    const principalFromRegular = Math.max(0, Math.min(outstanding, regularPayment - interest));
    outstanding = Math.max(0, outstanding - principalFromRegular);

    let principalFromLumpSum = 0;
    if (annualLumpSum > 0 && month % 12 === 0 && outstanding > 0) {
      principalFromLumpSum = Math.min(annualLumpSum, outstanding);
      outstanding -= principalFromLumpSum;
    }

    const paidThisMonth = interest + principalFromRegular + principalFromLumpSum;
    totalPaid += paidThisMonth;
    yearInterest += interest;
    yearPrincipal += principalFromRegular + principalFromLumpSum;
    monthsRun = month;

    monthlySchedule.push({
      month,
      year: Math.ceil(month / 12),
      principalPaid: principalFromRegular + principalFromLumpSum,
      interestPaid: interest,
      totalPaid: paidThisMonth,
      closingBalance: outstanding
    });

    if (month % 12 === 0 || outstanding <= 0 || month === n) {
      timeline.push({
        label: `Year ${Math.ceil(month / 12)}`,
        value: outstanding
      });

      amortizationSchedule.push({
        year: Math.ceil(month / 12),
        principalPaid: yearPrincipal,
        interestPaid: yearInterest,
        totalPaid: yearPrincipal + yearInterest,
        closingBalance: outstanding
      });

      yearInterest = 0;
      yearPrincipal = 0;
    }
  }

  const totalPayment = totalPaid;
  const totalInterest = totalPayment - p;

  return {
    monthlyResult: emi + extraMonthly,
    totalInterest,
    totalValue: totalPayment,
    principal: p,
    timeline,
    months: monthsRun || n,
    amortizationSchedule,
    monthlySchedule,
    baseEmi: emi
  };
}

export function calculateSIP({ monthlyInvestment, annualRate, years }) {
  const m = clampPositive(monthlyInvestment);
  const i = clampPositive(annualRate) / 1200;
  const n = Math.max(1, Math.round(clampPositive(years) * 12));

  const futureValue =
    i === 0 ? m * n : m * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);

  const invested = m * n;
  const totalInterest = futureValue - invested;

  const timeline = [];
  for (let month = 12; month <= n; month += 12) {
    const value =
      i === 0 ? m * month : m * ((Math.pow(1 + i, month) - 1) / i) * (1 + i);
    timeline.push({ label: `Year ${month / 12}`, value });
  }

  if (n % 12 !== 0) {
    timeline.push({ label: `Year ${Math.ceil(n / 12)}`, value: futureValue });
  }

  return {
    monthlyResult: m,
    totalInterest,
    totalValue: futureValue,
    principal: invested,
    timeline,
    months: n
  };
}

export function calculateCompound({ principal, annualRate, years, compoundsPerYear = 1 }) {
  const p = clampPositive(principal);
  const r = clampPositive(annualRate) / 100;
  const t = clampPositive(years);
  const n = Math.max(1, Math.round(clampPositive(compoundsPerYear)));

  const futureValue = p * Math.pow(1 + r / n, n * t);
  const totalInterest = futureValue - p;
  const months = Math.max(1, Math.round(t * 12));

  const monthlyResult = totalInterest / months;

  const timeline = [];
  for (let year = 1; year <= Math.ceil(t); year += 1) {
    const value = p * Math.pow(1 + r / n, n * year);
    timeline.push({ label: `Year ${year}`, value });
  }

  return {
    monthlyResult,
    totalInterest,
    totalValue: futureValue,
    principal: p,
    timeline,
    months
  };
}

export function calculateGoalSIP({ targetAmount, years, annualRate, existingCorpus = 0 }) {
  const fv = clampPositive(targetAmount);
  const rate = clampPositive(annualRate) / 1200;
  const months = Math.max(1, Math.round(clampPositive(years) * 12));
  const corpus = clampPositive(existingCorpus);
  const corpusFuture = corpus * Math.pow(1 + rate, months);
  const remainingTarget = Math.max(0, fv - corpusFuture);

  const requiredMonthlyInvestment =
    rate === 0
      ? remainingTarget / months
      : remainingTarget / (((Math.pow(1 + rate, months) - 1) / rate) * (1 + rate));

  return {
    requiredMonthlyInvestment,
    remainingTarget,
    months,
    corpusFuture
  };
}

export function calculateSalaryReplacement({
  monthlySalary,
  currentInvestments,
  monthlyInvestment,
  annualRate,
  withdrawalRate = 4
}) {
  const salary = clampPositive(monthlySalary);
  const corpus = clampPositive(currentInvestments);
  const contribution = clampPositive(monthlyInvestment);
  const monthlyRate = clampPositive(annualRate) / 1200;
  const swr = Math.max(0.1, clampPositive(withdrawalRate));

  const requiredCorpus = (salary * 12 * 100) / swr;

  let month = 0;
  let runningCorpus = corpus;
  const timeline = [{ label: 'Now', value: runningCorpus }];

  while (runningCorpus < requiredCorpus && month < 1200) {
    runningCorpus = runningCorpus * (1 + monthlyRate) + contribution;
    month += 1;

    if (month % 12 === 0) {
      timeline.push({ label: `Year ${month / 12}`, value: runningCorpus });
    }
  }

  return {
    requiredCorpus,
    yearsToGoal: month / 12,
    monthsToGoal: month,
    finalCorpus: runningCorpus,
    timeline,
    reached: runningCorpus >= requiredCorpus
  };
}

export function calculateRuleYears({ annualRate, ruleConstant }) {
  const rate = clampPositive(annualRate);
  const constant = clampPositive(ruleConstant);

  if (rate === 0) {
    return Number.POSITIVE_INFINITY;
  }

  return constant / rate;
}

export function calculateInflationImpact({ currentValue, inflationRate, years }) {
  const value = clampPositive(currentValue);
  const rate = clampPositive(inflationRate) / 100;
  const t = Math.max(0, clampPositive(years));
  const purchasingPower = value / Math.pow(1 + rate, t);

  const timeline = [];
  for (let year = 0; year <= Math.ceil(t); year += 1) {
    timeline.push({
      label: year === 0 ? 'Now' : `Year ${year}`,
      value: value / Math.pow(1 + rate, year)
    });
  }

  return {
    currentValue: value,
    purchasingPower,
    erosion: value - purchasingPower,
    timeline
  };
}

export function calculateRealReturn({ returnRate, inflationRate }) {
  const nominal = clampPositive(returnRate);
  const inflation = clampPositive(inflationRate);
  const approximate = nominal - inflation;

  const exact = ((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100;

  return {
    approximate,
    exact
  };
}

export function calculateWealthProjection({
  monthlyInvestment,
  annualRate,
  years = 30
}) {
  const monthly = clampPositive(monthlyInvestment);
  const rate = clampPositive(annualRate) / 1200;
  const months = Math.max(1, Math.round(clampPositive(years) * 12));

  const totalValue =
    rate === 0
      ? monthly * months
      : monthly * ((Math.pow(1 + rate, months) - 1) / rate) * (1 + rate);

  const timeline = [];
  for (let month = 12; month <= months; month += 12) {
    const value =
      rate === 0
        ? monthly * month
        : monthly * ((Math.pow(1 + rate, month) - 1) / rate) * (1 + rate);
    timeline.push({
      label: `Year ${month / 12}`,
      value
    });
  }

  return {
    monthlyInvestment: monthly,
    totalValue,
    timeline
  };
}

export function calculateFinancialFreedom({
  monthlyExpenses,
  currentSavings,
  annualRate,
  withdrawalRate = 4,
  monthlyContribution = 0
}) {
  const expenses = clampPositive(monthlyExpenses);
  const savings = clampPositive(currentSavings);
  const monthlyRate = clampPositive(annualRate) / 1200;
  const swr = Math.max(0.1, clampPositive(withdrawalRate));
  const contribution = clampPositive(monthlyContribution);

  const requiredCorpus = (expenses * 12 * 100) / swr;

  let month = 0;
  let corpus = savings;
  const timeline = [{ label: 'Now', value: corpus }];

  while (corpus < requiredCorpus && month < 1200) {
    corpus = corpus * (1 + monthlyRate) + contribution;
    month += 1;

    if (month % 12 === 0) {
      timeline.push({ label: `Year ${month / 12}`, value: corpus });
    }
  }

  return {
    requiredCorpus,
    yearsToFreedom: month / 12,
    monthsToFreedom: month,
    reached: corpus >= requiredCorpus,
    finalCorpus: corpus,
    timeline
  };
}
