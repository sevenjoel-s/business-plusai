import { FinancialsData, YearlyForecastRow } from '../types/business';

export interface MonthlyProjectionPoint {
  month: number;
  label: string;
  customers: number;
  revenue: number;
  expenses: number;
  netProfit: number;
  cumulativeCash: number;
}

export function computeFinancialModel(data: FinancialsData): {
  totalStartupCost: number;
  totalMonthlyFixedExpense: number;
  monthlyPoints: MonthlyProjectionPoint[];
  yearlyRows: YearlyForecastRow[];
  breakEvenMonth: number | null;
  ltvEstimate: number;
  ltvToCacRatio: number;
} {
  const totalStartupCost = data.startupCosts.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const totalMonthlyFixedExpense = data.monthlyExpenses.reduce(
    (sum, item) => sum + (Number(item.monthlyAmount) || 0),
    0
  );

  const months = data.horizonYears * 12;
  const a = data.assumptions;
  const growthRate = (Number(a.monthlyGrowthRatePct) || 0) / 100;
  const churnRate = Math.min(0.95, Math.max(0.005, (Number(a.monthlyChurnPct) || 0) / 100));
  const arpu = Number(a.averageOrderOrArpu) || 0;
  const grossMargin = Math.min(1, Math.max(0, (Number(a.grossMarginPct) || 0) / 100));
  const cac = Number(a.customerAcquisitionCost) || 0;

  let activeCustomers = Math.max(0, Number(a.startingCustomers) || 0);
  let cumulativeCash = -totalStartupCost;
  let breakEvenMonth: number | null = null;

  const monthlyPoints: MonthlyProjectionPoint[] = [];
  const yearlyRows: YearlyForecastRow[] = [];

  for (let m = 1; m <= months; m++) {
    const newCustomers = Math.max(0, Math.round(activeCustomers * growthRate + (m === 1 ? 4 : 0)));
    const churnedCustomers = Math.round(activeCustomers * churnRate);
    activeCustomers = Math.max(0, activeCustomers + newCustomers - churnedCustomers);

    const revenue = activeCustomers * arpu;
    const cogs = revenue * (1 - grossMargin);
    const acquisitionSpend = newCustomers * cac;
    const totalExpenses = cogs + totalMonthlyFixedExpense + acquisitionSpend;
    const netProfit = revenue - totalExpenses;
    cumulativeCash += netProfit;

    if (breakEvenMonth === null && cumulativeCash >= 0) {
      breakEvenMonth = m;
    }

    monthlyPoints.push({
      month: m,
      label: `M${m}`,
      customers: activeCustomers,
      revenue: Math.round(revenue),
      expenses: Math.round(totalExpenses),
      netProfit: Math.round(netProfit),
      cumulativeCash: Math.round(cumulativeCash),
    });
  }

  for (let y = 1; y <= data.horizonYears; y++) {
    const slice = monthlyPoints.slice((y - 1) * 12, y * 12);
    const annualRevenue = slice.reduce((s, p) => s + p.revenue, 0);
    const cogs = Math.round(annualRevenue * (1 - grossMargin));
    const grossProfit = annualRevenue - cogs;
    const operatingExpenses = slice.reduce((s, p) => s + p.expenses, 0) - cogs;
    const ebitda = grossProfit - operatingExpenses;
    const lastMonth = slice[slice.length - 1];

    yearlyRows.push({
      year: y,
      customersEndOfYear: lastMonth ? lastMonth.customers : 0,
      annualRevenue,
      cogs,
      grossProfit,
      operatingExpenses,
      ebitda,
      cumulativeCashFlow: lastMonth ? lastMonth.cumulativeCash : -totalStartupCost,
    });
  }

  const ltvEstimate = churnRate > 0 ? Math.round((arpu * grossMargin) / churnRate) : 0;
  const ltvToCacRatio = cac > 0 ? Number((ltvEstimate / cac).toFixed(2)) : 0;

  return {
    totalStartupCost,
    totalMonthlyFixedExpense,
    monthlyPoints,
    yearlyRows,
    breakEvenMonth,
    ltvEstimate,
    ltvToCacRatio,
  };
}
