import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  calculateFinancialFreedom,
  calculateInflationImpact,
  calculateRealReturn,
  calculateRuleYears,
  calculateSalaryReplacement,
  calculateWealthProjection
} from '../lib/calculations';
import { formatCurrency } from '../lib/format';
import GrowthLineChart from './charts/GrowthLineChart';
import Card from './ui/Card';
import SliderInput from './ui/SliderInput';

function InsightCard({ icon, title, description, children }) {
  return (
    <Card className="h-full space-y-3 bg-gradient-to-br from-blue-50 to-sky-50">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-lg text-blue-700">
          {icon}
        </span>
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
      </div>
      {children}
    </Card>
  );
}

function RuleWidget({ rate, title, constant, multiplierLabel }) {
  const years = useMemo(
    () => calculateRuleYears({ annualRate: rate, ruleConstant: constant }),
    [rate, constant]
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-sm">
      <p className="font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-slate-700">
        If you invest at <strong>{rate}%</strong>, your money {multiplierLabel} in{' '}
        <strong>{Number.isFinite(years) ? years.toFixed(1) : 'N/A'} years</strong>.
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Formula: {constant} / interest rate
      </p>
    </div>
  );
}

function SmartFinanceInsights() {
  const [searchParams] = useSearchParams();
  const [ruleRate, setRuleRate] = useState(() => Number(searchParams.get('ruleRate')) || 12);

  const [inflationValue, setInflationValue] = useState(() => Number(searchParams.get('inflationValue')) || 100000);
  const [inflationRate, setInflationRate] = useState(() => Number(searchParams.get('inflationRate')) || 6);
  const [inflationYears, setInflationYears] = useState(() => Number(searchParams.get('inflationYears')) || 15);

  const inflation = useMemo(
    () =>
      calculateInflationImpact({
        currentValue: inflationValue,
        inflationRate,
        years: inflationYears
      }),
    [inflationValue, inflationRate, inflationYears]
  );

  const [returnRate, setReturnRate] = useState(() => Number(searchParams.get('returnRate')) || 12);
  const realReturn = useMemo(
    () => calculateRealReturn({ returnRate, inflationRate }),
    [returnRate, inflationRate]
  );

  const [wealthSip, setWealthSip] = useState(() => Number(searchParams.get('wealthSip')) || 5000);
  const [wealthRate, setWealthRate] = useState(() => Number(searchParams.get('wealthRate')) || 12);
  const [wealthYears, setWealthYears] = useState(() => Number(searchParams.get('wealthYears')) || 25);

  const wealthProjection = useMemo(
    () =>
      calculateWealthProjection({
        monthlyInvestment: wealthSip,
        annualRate: wealthRate,
        years: wealthYears
      }),
    [wealthSip, wealthRate, wealthYears]
  );

  const [expenses, setExpenses] = useState(() => Number(searchParams.get('expenses')) || 60000);
  const [savings, setSavings] = useState(() => Number(searchParams.get('savings')) || 1000000);
  const [freedomRate, setFreedomRate] = useState(() => Number(searchParams.get('freedomRate')) || 10);
  const [freedomContribution, setFreedomContribution] = useState(
    () => Number(searchParams.get('freedomContribution')) || 40000
  );
  const [withdrawalRate, setWithdrawalRate] = useState(() => Number(searchParams.get('withdrawalRate')) || 4);

  const freedom = useMemo(
    () =>
      calculateFinancialFreedom({
        monthlyExpenses: expenses,
        currentSavings: savings,
        annualRate: freedomRate,
        monthlyContribution: freedomContribution,
        withdrawalRate
      }),
    [expenses, savings, freedomRate, freedomContribution, withdrawalRate]
  );

  const [salary, setSalary] = useState(() => Number(searchParams.get('salary')) || 120000);
  const [salaryCorpus, setSalaryCorpus] = useState(() => Number(searchParams.get('salaryCorpus')) || 500000);
  const [salaryInvestment, setSalaryInvestment] = useState(
    () => Number(searchParams.get('salaryInvestment')) || 30000
  );
  const [salaryRate, setSalaryRate] = useState(() => Number(searchParams.get('salaryRate')) || 11);

  const salaryClone = useMemo(
    () =>
      calculateSalaryReplacement({
        monthlySalary: salary,
        currentInvestments: salaryCorpus,
        monthlyInvestment: salaryInvestment,
        annualRate: salaryRate
      }),
    [salary, salaryCorpus, salaryInvestment, salaryRate]
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Smart Finance Insights</h2>
          <p className="text-sm text-slate-600">
            Interactive rules and assistant-style projections for real-world money decisions.
          </p>
        </div>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
          Highlighted
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <InsightCard
          icon="💡"
          title="Rule Widgets"
          description="Quickly estimate doubling, tripling, and 4x timelines from annual return."
        >
          <SliderInput
            label="Interest Rate"
            value={ruleRate}
            onChange={setRuleRate}
            min={1}
            max={30}
            step={0.1}
            suffix="%"
            hint="1% - 30%"
            tooltip="Expected annual return"
          />
          <div className="space-y-2">
            <RuleWidget rate={ruleRate} title="Rule of 72" constant={72} multiplierLabel="doubles" />
            <RuleWidget rate={ruleRate} title="Rule of 114" constant={114} multiplierLabel="triples" />
            <RuleWidget rate={ruleRate} title="Rule of 144" constant={144} multiplierLabel="becomes 4x" />
          </div>
        </InsightCard>

        <InsightCard
          icon="🛒"
          title="Inflation Impact"
          description="Measure how inflation erodes your purchasing power over time."
        >
          <div className="space-y-2">
            <SliderInput
              label="Current Value"
              value={inflationValue}
              onChange={setInflationValue}
              min={10000}
              max={10000000}
              step={10000}
              suffix="₹"
            />
            <SliderInput
              label="Inflation Rate"
              value={inflationRate}
              onChange={setInflationRate}
              min={1}
              max={15}
              step={0.1}
              suffix="%"
            />
            <SliderInput
              label="Years"
              value={inflationYears}
              onChange={setInflationYears}
              min={1}
              max={40}
              step={1}
              suffix="yr"
            />
          </div>
          <p className="rounded-2xl border border-coral/35 bg-coral/10 p-3 text-sm text-slate-700">
            {formatCurrency(inflationValue)} today will be worth{' '}
            <strong>{formatCurrency(inflation.purchasingPower)}</strong> in {inflationYears} years.
          </p>
          <GrowthLineChart points={inflation.timeline} label="Purchasing Power" />
        </InsightCard>

        <InsightCard
          icon="🧮"
          title="Real Return"
          description="See inflation-adjusted return instead of nominal return."
        >
          <SliderInput
            label="Nominal Return"
            value={returnRate}
            onChange={setReturnRate}
            min={1}
            max={25}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Inflation"
            value={inflationRate}
            onChange={setInflationRate}
            min={1}
            max={15}
            step={0.1}
            suffix="%"
          />
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-sm text-slate-700">
            <p>
              Real Return (approx): <strong>{realReturn.approximate.toFixed(2)}%</strong>
            </p>
            <p className="mt-1">
              Real Return (exact): <strong>{realReturn.exact.toFixed(2)}%</strong>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Formula: Real Return ≈ Return - Inflation
            </p>
          </div>
        </InsightCard>

        <InsightCard
          icon="🚀"
          title="Wealth Multiplier"
          description="Estimate how monthly investing compounds over decades."
        >
          <SliderInput
            label="Monthly Investment"
            value={wealthSip}
            onChange={setWealthSip}
            min={500}
            max={200000}
            step={500}
            suffix="₹"
          />
          <SliderInput
            label="Expected Return"
            value={wealthRate}
            onChange={setWealthRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Years"
            value={wealthYears}
            onChange={setWealthYears}
            min={1}
            max={40}
            step={1}
            suffix="yr"
          />
          <p className="rounded-2xl border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">
            Investing {formatCurrency(wealthSip)} monthly can grow to{' '}
            <strong>{formatCurrency(wealthProjection.totalValue)}</strong> in {wealthYears} years.
          </p>
          <GrowthLineChart points={wealthProjection.timeline} label="Wealth Value" />
        </InsightCard>

        <InsightCard
          icon="🏁"
          title="Financial Freedom"
          description="Find your freedom corpus and estimated timeline."
        >
          <SliderInput
            label="Monthly Expenses"
            value={expenses}
            onChange={setExpenses}
            min={5000}
            max={300000}
            step={1000}
            suffix="₹"
          />
          <SliderInput
            label="Current Savings"
            value={savings}
            onChange={setSavings}
            min={0}
            max={100000000}
            step={50000}
            suffix="₹"
          />
          <SliderInput
            label="Expected Return"
            value={freedomRate}
            onChange={setFreedomRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <SliderInput
            label="Monthly Contribution"
            value={freedomContribution}
            onChange={setFreedomContribution}
            min={0}
            max={200000}
            step={1000}
            suffix="₹"
          />
          <SliderInput
            label="Withdrawal Rate"
            value={withdrawalRate}
            onChange={setWithdrawalRate}
            min={2}
            max={8}
            step={0.1}
            suffix="%"
          />
          <div className="rounded-2xl border border-mint/40 bg-mint/10 p-3 text-sm text-slate-700">
            <p>
              Required Corpus: <strong>{formatCurrency(freedom.requiredCorpus)}</strong>
            </p>
            <p>
              {freedom.reached
                ? `Estimated freedom in ${freedom.yearsToFreedom.toFixed(1)} years.`
                : 'Not reachable within 100 years under these assumptions.'}
            </p>
          </div>
          <GrowthLineChart points={freedom.timeline} label="Freedom Corpus" />
        </InsightCard>

        <InsightCard
          icon="🧬"
          title="Financial Clone"
          description="Know when your portfolio can replace your salary."
        >
          <SliderInput
            label="Monthly Salary"
            value={salary}
            onChange={setSalary}
            min={10000}
            max={500000}
            step={1000}
            suffix="₹"
          />
          <SliderInput
            label="Current Investments"
            value={salaryCorpus}
            onChange={setSalaryCorpus}
            min={0}
            max={100000000}
            step={50000}
            suffix="₹"
          />
          <SliderInput
            label="Monthly Investment"
            value={salaryInvestment}
            onChange={setSalaryInvestment}
            min={1000}
            max={300000}
            step={1000}
            suffix="₹"
          />
          <SliderInput
            label="Expected Return"
            value={salaryRate}
            onChange={setSalaryRate}
            min={1}
            max={20}
            step={0.1}
            suffix="%"
          />
          <div className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-sm text-slate-700">
            <p>
              Salary replacement corpus: <strong>{formatCurrency(salaryClone.requiredCorpus)}</strong>
            </p>
            <p>
              {salaryClone.reached
                ? `Investments replace salary in about ${salaryClone.yearsToGoal.toFixed(1)} years.`
                : 'Timeline exceeds 100 years. Increase monthly investment to improve this.'}
            </p>
          </div>
          <GrowthLineChart points={salaryClone.timeline} label="Salary Clone Corpus" />
        </InsightCard>
      </div>
    </section>
  );
}

export default SmartFinanceInsights;
