function safeDiv(a, b) {
  const x = Number(a) || 0;
  const y = Number(b) || 0;
  if (y <= 0) {
    return 0;
  }
  return x / y;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function computeBookInspiredMetrics(profile) {
  const monthlySalary = Number(profile.monthlySalary) || 0;
  const monthlySpend = Number(profile.monthlySpend) || 0;
  const monthlySavings = Number(profile.monthlySavings) || 0;
  const insurancePremium = Number(profile.insurancePremium) || 0;
  const termInsuranceCover = Number(profile.termInsuranceCover) || 0;
  const existingLiabilityEmi = Number(profile.existingLiabilityEmi) || 0;
  const outstandingLoan = Number(profile.outstandingLoan) || 0;
  const liquidAssets = Number(profile.liquidAssets) || 0;
  const investments = Number(profile.investments) || 0;
  const otherAssets = Number(profile.otherAssets) || 0;

  const annualIncome = monthlySalary * 12;
  const annualSpend = monthlySpend * 12;
  const totalAssets = liquidAssets + investments + otherAssets;
  const netWorth = totalAssets - outstandingLoan;

  // Rich Dad style: assets should work for you.
  // Proxy: 0.6% monthly yield on investments as conservative "asset cashflow estimate".
  const estimatedAssetCashflow = investments * 0.006;

  // Psychology of Money style: safety margin and survivability matter.
  const emergencyMonths = safeDiv(liquidAssets, monthlySpend);

  // Personal finance guardrails.
  const savingsRate = safeDiv(monthlySavings, monthlySalary) * 100;
  const debtStressRatio = safeDiv(existingLiabilityEmi, monthlySalary) * 100;
  const insuranceCoverageYears = safeDiv(termInsuranceCover, annualIncome);
  const assetToIncomeRatio = safeDiv(totalAssets, annualIncome);
  const freedomRunwayYears = safeDiv(netWorth, annualSpend);
  const wealthBuilderGap = Math.max(0, monthlySpend - estimatedAssetCashflow);

  const score =
    clamp(savingsRate, 0, 35) * 1.2 +
    clamp(emergencyMonths, 0, 9) * 5 +
    clamp(insuranceCoverageYears, 0, 15) * 2 +
    clamp(assetToIncomeRatio, 0, 5) * 6 -
    clamp(debtStressRatio, 0, 60) * 0.7;

  const healthScore = Math.round(clamp(score, 0, 100));

  const recommendations = [];

  if (savingsRate < 20) {
    recommendations.push(
      'Increase pay-yourself-first savings toward at least 20% of salary for long-term compounding.'
    );
  }
  if (emergencyMonths < 6) {
    recommendations.push(
      'Build emergency reserves to 6 months of expenses before aggressive investing.'
    );
  }
  if (debtStressRatio > 35) {
    recommendations.push(
      'Debt stress is high. Prioritize EMI reduction and prepayment before taking new liabilities.'
    );
  }
  if (insuranceCoverageYears < 10) {
    recommendations.push(
      'Term insurance appears low versus income; target roughly 10-15x annual income cover.'
    );
  }
  if (wealthBuilderGap > 0) {
    recommendations.push(
      'Your assets are not yet replacing expenses. Increase income-generating assets monthly.'
    );
  }
  if (recommendations.length === 0) {
    recommendations.push('You are on a strong track. Keep consistency and avoid lifestyle inflation.');
  }

  return {
    netWorth,
    monthlySalary,
    monthlySpend,
    monthlySavings,
    annualIncome,
    annualSpend,
    totalAssets,
    outstandingLoan,
    estimatedAssetCashflow,
    emergencyMonths,
    savingsRate,
    debtStressRatio,
    insuranceCoverageYears,
    assetToIncomeRatio,
    freedomRunwayYears,
    wealthBuilderGap,
    healthScore,
    recommendations
  };
}
