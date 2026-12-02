import React, { useState } from 'react';
import { Download, FileText, Loader2, Printer, RefreshCw, Save } from 'lucide-react';
import { BusinessPlanData, BusinessProject } from '../../types/business';
import { generateBusinessPlan } from '../../services/aiClient';
import { saveBusinessPlan } from '../../services/firestoreService';
import { exportBusinessPlanMarkdown } from '../../utils/exportHelpers';
import { useAuth } from '../../contexts/AuthContext';

interface BusinessPlanModuleProps {
  business: BusinessProject;
}

const PLAN_SECTIONS: { key: keyof BusinessPlanData; label: string }[] = [
  { key: 'executiveSummary', label: '01. Executive Summary' },
  { key: 'companyOverview', label: '02. Company Overview' },
  { key: 'marketOpportunity', label: '03. Market Opportunity' },
  { key: 'productsServices', label: '04. Products & Services' },
  { key: 'competitorAnalysis', label: '05. Competitor Analysis' },
  { key: 'operationsPlan', label: '06. Operations Plan' },
  { key: 'marketingPlan', label: '07. Marketing Plan' },
  { key: 'salesPlan', label: '08. Sales Plan' },
  { key: 'riskAssessment', label: '09. Risk Assessment' },
  { key: 'exitStrategy', label: '10. Growth & Exit Strategy' },
];

export const BusinessPlanModule: React.FC<BusinessPlanModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [plan, setPlan] = useState<BusinessPlanData | undefined>(business.businessPlan);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setSavedNotice(false);
    try {
      const result = await generateBusinessPlan({
        idea: business.idea,
        businessName: business.name,
        industry: business.industry,
        region: business.region,
      });
      setPlan(result);
      await saveBusinessPlan(
        business.id,
        result,
        business.stage === 'idea' ? 'planned' : business.stage
      );
      await recordAiGeneration();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate business plan.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!plan) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await saveBusinessPlan(business.id, plan, business.stage);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save business plan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <FileText className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                AI Business Planner
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Generate, edit, and export a 10-section investor-ready business plan tailored to {business.name}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={generating}
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>{plan ? 'Regenerate Plan' : 'Generate Business Plan'}</span>
            </button>
            {plan && (
              <>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? 'Saving...' : 'Save Plan'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportBusinessPlanMarkdown({ ...business, businessPlan: plan })}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
              </>
            )}
          </div>
        </div>
        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
        {savedNotice && (
          <div className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Business plan saved
          </div>
        )}
      </div>

      {!plan && !generating && (
        <div className="p-10 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-4">
            Generate a complete 10-section business plan for {business.name} with editable prose and Markdown/PDF export.
          </p>
          <button
            type="button"
            onClick={handleGenerate}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#0066FF] text-white hover:bg-blue-700 cursor-pointer"
          >
            Generate Business Plan
          </button>
        </div>
      )}

      {plan && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {PLAN_SECTIONS.map((sec) => (
            <div
              key={sec.key}
              className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <label className="block text-sm font-bold text-slate-950 dark:text-white">
                {sec.label}
              </label>
              <textarea
                rows={6}
                value={plan[sec.key]}
                onChange={(e) => setPlan({ ...plan, [sec.key]: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 leading-relaxed"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
