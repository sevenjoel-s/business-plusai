import React, { useMemo, useState } from 'react';
import { BarChart3, Download, Loader2, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { BusinessProject, FinancialsData } from '../../types/business';
import { generateFinancialForecast } from '../../services/aiClient';
import { saveFinancials } from '../../services/firestoreService';
import { computeFinancialModel } from '../../utils/financialModel';
import { downloadFinancialCsv } from '../../utils/exportHelpers';
import { useAuth } from '../../contexts/AuthContext';

interface FinancialPlannerModuleProps {
  business: BusinessProject;
}

const DEFAULT_FINANCIALS: FinancialsData = {
  currency: 'USD',
  horizonYears: 3,
  assumptions: {
    currency: 'USD',
    startingCustomers: 25,
    monthlyGrowthRatePct: 14,
    averageOrderOrArpu: 65,
    grossMarginPct: 72,
    monthlyChurnPct: 4,
    customerAcquisitionCost: 45,
  },
  startupCosts: [
    { item: 'Initial Software & Infrastructure Setup', category: 'Technology', amount: 4500 },
    { item: 'Legal Incorporation & Compliance', category: 'Legal', amount: 1800 },
    { item: 'Launch Brand & Marketing Reserve', category: 'Marketing', amount: 3500 },
  ],
  monthlyExpenses: [
    { item: 'Cloud Hosting & API Usage', category: 'Infrastructure', monthlyAmount: 350 },
    { item: 'Core Operations & Contractor Support', category: 'Operations', monthlyAmount: 1800 },
    { item: 'Customer Acquisition & Campaigns', category: 'Growth', monthlyAmount: 900 },
  ],
  breakEvenSummary:
    'Editable baseline model. Click Generate AI Forecast to tailor startup costs and unit economics specifically to your venture.',
  fundingRecommendation: 'Self-funded / lean seed validation until repeatable LTV:CAC > 3.0x.',
  notesAndDisclaimers:
    'All financial forecasts are interactive planning estimates derived from editable assumptions, not guaranteed outcomes.',
};

export const FinancialPlannerModule: React.FC<FinancialPlannerModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [financials, setFinancials] = useState<FinancialsData>(
    business.financials || DEFAULT_FINANCIALS
  );
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const model = useMemo(() => computeFinancialModel(financials), [financials]);

  const formatMoney = (val: number) => {
    const abs = Math.abs(Math.round(val)).toLocaleString();
    return val < 0 ? `-${financials.currency} ${abs}` : `${financials.currency} ${abs}`;
  };

  const handleGenerateAi = async () => {
    setGenerating(true);
    setError(null);
    setSavedNotice(false);
    try {
      const result = await generateFinancialForecast({
        idea: business.idea,
        businessName: business.name,
        region: business.region,
        horizonYears: financials.horizonYears,
        currency: financials.currency,
      });
      setFinancials(result);
      await saveFinancials(business.id, result);
      await recordAiGeneration();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate financial model.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await saveFinancials(business.id, financials);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save financial model.');
    } finally {
      setSaving(false);
    }
  };

  // Chart scaling for SVG
  const maxVal = Math.max(
    1,
    ...model.yearlyRows.map((r) => Math.max(r.annualRevenue, r.cogs + r.operatingExpenses))
  );

  return (
    <div className="space-y-6">
      {/* Controls Header */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <BarChart3 className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Financial Planning & Forecasting
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Edit any growth driver, startup cost, or monthly expense to recalculate multi-year P&L, cash flow, and break-even projections live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={financials.horizonYears}
              onChange={(e) =>
                setFinancials({
                  ...financials,
                  horizonYears: Number(e.target.value) as 1 | 3 | 5,
                })
              }
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              aria-label="Forecast horizon"
            >
              <option value={1}>1-Year Forecast</option>
              <option value={3}>3-Year Forecast</option>
              <option value={5}>5-Year Forecast</option>
            </select>

            <select
              value={financials.currency}
              onChange={(e) =>
                setFinancials({
                  ...financials,
                  currency: e.target.value,
                  assumptions: { ...financials.assumptions, currency: e.target.value },
                })
              }
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              aria-label="Currency"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="ETB">ETB</option>
            </select>

            <button
              type="button"
              disabled={generating}
              onClick={handleGenerateAi}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>{generating ? 'Modeling...' : 'AI Estimate Assumptions'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Model'}</span>
            </button>

            <button
              type="button"
              onClick={() => downloadFinancialCsv(business.name, financials.currency, model.yearlyRows)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
        {savedNotice && (
          <div className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Financial forecast saved to workspace
          </div>
        )}
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Startup Capital</div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {formatMoney(model.totalStartupCost)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Monthly Fixed Operating Cost</div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {formatMoney(model.totalMonthlyFixedExpense)}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">Estimated Break-Even</div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#0066FF] dark:text-[#00E6FF]">
            {model.breakEvenMonth ? `Month ${model.breakEvenMonth}` : `Beyond ${financials.horizonYears} yrs`}
          </div>
        </div>
        <div className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">LTV : CAC Ratio</div>
          <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
            {model.ltvToCacRatio}x
          </div>
        </div>
      </div>

      {/* Assumptions & Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-slate-950 dark:text-white">
            Editable Unit Economics & Growth Drivers
          </h3>
          <div className="grid grid-cols-2 gap-3.5">
            {(
              [
                ['startingCustomers', 'Starting Customers'],
                ['monthlyGrowthRatePct', 'Monthly Growth (%)'],
                ['averageOrderOrArpu', `Avg Monthly ARPU (${financials.currency})`],
                ['grossMarginPct', 'Gross Margin (%)'],
                ['monthlyChurnPct', 'Monthly Churn (%)'],
                ['customerAcquisitionCost', `CAC (${financials.currency})`],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  {label}
                </label>
                <input
                  type="number"
                  step="any"
                  value={financials.assumptions[key]}
                  onChange={(e) =>
                    setFinancials({
                      ...financials,
                      assumptions: {
                        ...financials.assumptions,
                        [key]: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full px-3 py-1.5 rounded-lg text-sm font-mono tabular-nums bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
            Estimated Customer LTV: <span className="font-mono font-semibold">{formatMoney(model.ltvEstimate)}</span>
          </p>
        </div>

        <div className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">
              Annual Revenue vs Total Expenses ({financials.horizonYears}-Year Model)
            </h3>
            <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0066FF]" />
                Revenue
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#8A2BE2]" />
                Total Costs
              </span>
            </div>
          </div>

          <div className="grid gap-4 items-end h-56 pt-4" style={{ gridTemplateColumns: `repeat(${model.yearlyRows.length}, minmax(0, 1fr))` }}>
            {model.yearlyRows.map((row) => {
              const revHeight = Math.max(4, Math.round((row.annualRevenue / maxVal) * 100));
              const costTotal = row.cogs + row.operatingExpenses;
              const costHeight = Math.max(4, Math.round((costTotal / maxVal) * 100));
              return (
                <div key={row.year} className="flex flex-col items-center h-full justify-end gap-2">
                  <div className="w-full flex items-end justify-center gap-2 h-44">
                    <div
                      className="w-7 rounded-t-md bg-[#0066FF] transition-all duration-300"
                      style={{ height: `${revHeight}%` }}
                      title={`Revenue: ${formatMoney(row.annualRevenue)}`}
                    />
                    <div
                      className="w-7 rounded-t-md bg-[#8A2BE2] transition-all duration-300"
                      style={{ height: `${costHeight}%` }}
                      title={`Costs: ${formatMoney(costTotal)}`}
                    />
                  </div>
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Year {row.year}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Multi-Year P&L Table */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-bold text-slate-950 dark:text-white mb-4">
          Projected Profit & Loss Statement (Estimated)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-2.5 text-left font-semibold">Period</th>
                <th className="py-2.5 text-right font-semibold">Active Customers</th>
                <th className="py-2.5 text-right font-semibold">Annual Revenue</th>
                <th className="py-2.5 text-right font-semibold">Gross Profit</th>
                <th className="py-2.5 text-right font-semibold">Operating Expenses</th>
                <th className="py-2.5 text-right font-semibold">EBITDA</th>
                <th className="py-2.5 text-right font-semibold">Cumulative Cash</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono tabular-nums">
              {model.yearlyRows.map((row) => (
                <tr key={row.year}>
                  <td className="py-3 text-left font-sans font-semibold text-slate-950 dark:text-white">
                    Year {row.year}
                  </td>
                  <td className="py-3 text-right text-slate-700 dark:text-slate-300">
                    {row.customersEndOfYear.toLocaleString()}
                  </td>
                  <td className="py-3 text-right text-slate-950 dark:text-white font-semibold">
                    {formatMoney(row.annualRevenue)}
                  </td>
                  <td className="py-3 text-right text-slate-700 dark:text-slate-300">
                    {formatMoney(row.grossProfit)}
                  </td>
                  <td className="py-3 text-right text-slate-700 dark:text-slate-300">
                    {formatMoney(row.operatingExpenses)}
                  </td>
                  <td
                    className={`py-3 text-right font-semibold ${
                      row.ebitda >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatMoney(row.ebitda)}
                  </td>
                  <td
                    className={`py-3 text-right ${
                      row.cumulativeCashFlow >= 0
                        ? 'text-slate-950 dark:text-white'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatMoney(row.cumulativeCashFlow)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Startup Costs & Monthly Expenses Editors */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">Startup Costs</h3>
            <button
              type="button"
              onClick={() =>
                setFinancials({
                  ...financials,
                  startupCosts: [
                    ...financials.startupCosts,
                    { item: 'New Startup Item', category: 'Operations', amount: 500 },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {financials.startupCosts.map((c, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={c.item}
                  onChange={(e) => {
                    const next = [...financials.startupCosts];
                    next[idx] = { ...c, item: e.target.value };
                    setFinancials({ ...financials, startupCosts: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
                <input
                  type="number"
                  value={c.amount}
                  onChange={(e) => {
                    const next = [...financials.startupCosts];
                    next[idx] = { ...c, amount: Number(e.target.value) };
                    setFinancials({ ...financials, startupCosts: next });
                  }}
                  className="w-28 px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums text-right bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  aria-label="Remove startup cost"
                  onClick={() =>
                    setFinancials({
                      ...financials,
                      startupCosts: financials.startupCosts.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-950 dark:text-white">
              Monthly Operating Budget
            </h3>
            <button
              type="button"
              onClick={() =>
                setFinancials({
                  ...financials,
                  monthlyExpenses: [
                    ...financials.monthlyExpenses,
                    { item: 'New Monthly Expense', category: 'General', monthlyAmount: 250 },
                  ],
                })
              }
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Expense</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {financials.monthlyExpenses.map((m, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={m.item}
                  onChange={(e) => {
                    const next = [...financials.monthlyExpenses];
                    next[idx] = { ...m, item: e.target.value };
                    setFinancials({ ...financials, monthlyExpenses: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
                <input
                  type="number"
                  value={m.monthlyAmount}
                  onChange={(e) => {
                    const next = [...financials.monthlyExpenses];
                    next[idx] = { ...m, monthlyAmount: Number(e.target.value) };
                    setFinancials({ ...financials, monthlyExpenses: next });
                  }}
                  className="w-28 px-3 py-1.5 rounded-lg text-xs font-mono tabular-nums text-right bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
                <button
                  type="button"
                  aria-label="Remove monthly expense"
                  onClick={() =>
                    setFinancials({
                      ...financials,
                      monthlyExpenses: financials.monthlyExpenses.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Explicit Planning Disclaimer */}
      <div className="p-4 rounded-xl bg-slate-100 dark:bg-[#0F163B] border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 space-y-1">
        <div>
          <span className="font-semibold">Break-Even & Funding Note:</span> {financials.breakEvenSummary} {financials.fundingRecommendation}
        </div>
        <div className="text-slate-500 dark:text-slate-400">
          Planning Disclosure: {financials.notesAndDisclaimers}
        </div>
      </div>
    </div>
  );
};
