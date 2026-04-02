import { calculateGoalSIP, calculateSIP } from './calculations';
import { clampPositive } from './format';

const formatINR = (value) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.max(0, value || 0));

export function calculateFinancialHealthScore({ monthlyIncome, monthlyExpenses, totalInvestments, liabilities = 0 }) {
  const income = Math.max(1, clampPositive(monthlyIncome));
  const expenses = clampPositive(monthlyExpenses);
  const investments = clampPositive(totalInvestments);
  const debt = clampPositive(liabilities);

  const savingsRate = Math.max(0, Math.min(1, (income - expenses) / income));
  const corpusCoverage = Math.max(0, Math.min(1.5, investments / (expenses * 12 || 1)));
  const debtLoad = Math.max(0, Math.min(1.5, debt / (income * 12)));

  const score = Math.max(
    0,
    Math.min(100, Math.round(savingsRate * 45 + Math.min(corpusCoverage, 1) * 45 + (1 - Math.min(debtLoad, 1)) * 10))
  );

  return {
    score,
    savingsRate,
    corpusCoverage,
    debtLoad,
    band: score >= 80 ? 'Excellent' : score >= 65 ? 'Strong' : score >= 45 ? 'Improving' : 'At Risk'
  };
}

export function generateSmartInsights({ calculatorType, inputs, result }) {
  const insights = [];
  const losses = [];

  if (calculatorType === 'emi') {
    const interestShare = result.totalValue > 0 ? (result.totalInterest / result.totalValue) * 100 : 0;
    insights.push(`Interest + charges are ${interestShare.toFixed(1)}% of your total payout.`);

    const higherRateTotalInterest = result.totalInterest * 1.12;
    losses.push('A 1% higher rate can materially increase your interest burden over long tenures.');
    losses.push(
      `Potential extra interest risk: ₹${formatINR(higherRateTotalInterest - result.totalInterest)} (approx).`
    );
  }

  if (calculatorType === 'sip') {
    const delayYears = 2;
    const monthlyInvestment = clampPositive(inputs.monthlyInvestment);
    const annualRate = clampPositive(inputs.annualRate);
    const years = Math.max(1, clampPositive(inputs.years));

    const delayed = calculateSIP({
      monthlyInvestment,
      annualRate,
      years: Math.max(1, years - delayYears)
    });

    insights.push(
      `At this pace, invested capital is ${((result.principal / Math.max(1, result.totalValue)) * 100).toFixed(1)}% of maturity value.`
    );
    losses.push(
      `If you delay by ${delayYears} years, projected wealth may reduce by ₹${formatINR(
        result.totalValue - delayed.totalValue
      )}.`
    );

    if (inputs.targetAmount) {
      const needed = calculateGoalSIP({
        targetAmount: inputs.targetAmount,
        years,
        annualRate
      });
      insights.push(
        `To hit target ₹${formatINR(inputs.targetAmount)}, monthly SIP needed is ₹${formatINR(
          needed.requiredMonthlyInvestment
        )}.`
      );
    }
  }

  if (calculatorType === 'compound') {
    const spendNow = clampPositive(inputs.principal) * 0.1;
    const futureWithSpend =
      result.totalValue -
      spendNow * Math.pow(1 + clampPositive(inputs.annualRate) / 100, clampPositive(inputs.years));
    insights.push(
      `Your current plan grows principal by ${(result.totalValue / Math.max(1, inputs.principal)).toFixed(2)}x.`
    );
    losses.push(
      `Spending 10% of principal today can cost about ₹${formatINR(
        result.totalValue - futureWithSpend
      )} in future value.`
    );
  }

  return {
    insights,
    losses
  };
}

export function buildUserWriteup({ calculatorType, inputs, result, language = 'en' }) {
  if (!result) {
    return '';
  }

  if (calculatorType === 'emi') {
    const years = inputs?.years || 0;
    const principal = inputs?.principal || 0;
    const rate = inputs?.annualRate || inputs?.rate || 0;
    const interestShare = result.totalValue > 0 ? (result.totalInterest / result.totalValue) * 100 : 0;

    if (language === 'ta') {
      return `₹${formatINR(principal)} கடனை ${Number(rate).toFixed(1)}% வட்டியில் ${years} ஆண்டுகளுக்கு எடுத்தால், கணிக்கப்பட்ட EMI ₹${formatINR(
        result.monthlyResult
      )}. முழு காலத்தில் மொத்தம் ₹${formatINR(result.totalValue)} செலுத்த வேண்டி வரும்; இதில் சுமார் ${interestShare.toFixed(
        1
      )}% வட்டி மற்றும் கட்டணங்கள். இது அதிகமாகத் தோன்றினால், காலஅளவு அல்லது வட்டி விகிதத்தை குறைப்பது உதவும்.`;
    }

    return `For a loan of ₹${formatINR(principal)} at ${Number(rate).toFixed(1)}% for ${years} years, your estimated EMI is ₹${formatINR(
      result.monthlyResult
    )}. Over the full tenure, you may repay ₹${formatINR(result.totalValue)}, where about ${interestShare.toFixed(
      1
    )}% is interest and charges. If this share feels high, reducing tenure or interest rate can improve total cost.`;
  }

  if (calculatorType === 'sip') {
    const monthly = inputs?.monthlyInvestment || 0;
    const years = inputs?.years || 0;
    const rate = inputs?.annualRate || inputs?.rate || 0;
    return `With a monthly SIP of ₹${formatINR(monthly)} for ${years} years at an assumed ${Number(rate).toFixed(
      1
    )}% return, your portfolio could grow to around ₹${formatINR(result.totalValue)}. Your total invested amount is ₹${formatINR(
      result.principal
    )}, and the remaining growth comes from compounding. Staying consistent matters more than timing.`;
  }

  if (calculatorType === 'compound') {
    const principal = inputs?.principal || 0;
    const years = inputs?.years || 0;
    const rate = inputs?.annualRate || inputs?.rate || 0;
    return `If you invest ₹${formatINR(principal)} as a one-time amount for ${years} years at ${Number(rate).toFixed(
      1
    )}% expected return, it may grow to about ₹${formatINR(result.totalValue)}. This is roughly ${(result.totalValue /
      Math.max(1, principal)).toFixed(2)}x of your starting amount, showing the long-term impact of compounding.`;
  }

  return `Based on your inputs, the projected result is ₹${formatINR(
    result.totalValue
  )}. Use this as an estimate and test alternate assumptions for a safer plan.`;
}
