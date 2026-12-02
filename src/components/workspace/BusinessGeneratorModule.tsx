import React, { useState } from 'react';
import { Briefcase, Loader2, RefreshCw, Save } from 'lucide-react';
import { BusinessProfileData, BusinessProject } from '../../types/business';
import { generateBusinessProfile } from '../../services/aiClient';
import { saveBusinessProfile } from '../../services/firestoreService';
import { useAuth } from '../../contexts/AuthContext';

interface BusinessGeneratorModuleProps {
  business: BusinessProject;
}

export const BusinessGeneratorModule: React.FC<BusinessGeneratorModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [ideaInput, setIdeaInput] = useState(business.idea);
  const [regionInput, setRegionInput] = useState(business.region || 'Global');
  const [industryInput, setIndustryInput] = useState(business.industry || '');
  const [draftName, setDraftName] = useState(business.name);
  const [draftTagline, setDraftTagline] = useState(business.tagline);
  const [draftProfile, setDraftProfile] = useState<BusinessProfileData | undefined>(business.profile);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaInput.trim()) return;
    setGenerating(true);
    setError(null);
    setSavedNotice(false);
    try {
      const result = await generateBusinessProfile({
        idea: ideaInput.trim(),
        region: regionInput.trim(),
        industry: industryInput.trim(),
      });
      setDraftName(result.name);
      setDraftTagline(result.tagline);
      setIndustryInput(result.industry);
      setDraftProfile(result.profile);

      await saveBusinessProfile(business.id, {
        name: result.name,
        tagline: result.tagline,
        industry: result.industry,
        stage: business.stage === 'idea' ? 'planned' : business.stage,
        profile: result.profile,
      });
      await recordAiGeneration();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate business profile.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveManualEdits = async () => {
    if (!draftProfile) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await saveBusinessProfile(business.id, {
        name: draftName.trim() || business.name,
        tagline: draftTagline.trim(),
        industry: industryInput.trim() || business.industry,
        stage: business.stage,
        profile: draftProfile,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5 mb-2">
          <Briefcase className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">
            AI Business Generator
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-5">
          Describe or refine your business concept below to generate a complete mission, business model, revenue strategy, customer personas, SWOT analysis, and launch checklist.
        </p>

        <form onSubmit={handleGenerate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Business Idea
            </label>
            <textarea
              rows={3}
              required
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              placeholder="e.g., An online pharmacy marketplace where customers search medicines, upload prescriptions, and order same-day delivery from nearby pharmacies."
              className="w-full px-3.5 py-2.5 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Market / Region
              </label>
              <input
                type="text"
                value={regionInput}
                onChange={(e) => setRegionInput(e.target.value)}
                placeholder="United States, Europe, Ethiopia, Global..."
                className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Industry Focus (optional)
              </label>
              <input
                type="text"
                value={industryInput}
                onChange={(e) => setIndustryInput(e.target.value)}
                placeholder="Healthcare, FinTech, SaaS, E-Commerce..."
                className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Business Profile...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>{draftProfile ? 'Regenerate Business Profile' : 'Generate Business Profile'}</span>
                </>
              )}
            </button>

            {savedNotice && (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Saved to your workspace
              </span>
            )}
          </div>
        </form>
      </div>

      {draftProfile && (
        <div className="space-y-6">
          {/* Editable Identity & Strategy Fields */}
          <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                Editable Venture Strategy
              </h3>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveManualEdits}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Edits'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={draftTagline}
                  onChange={(e) => setDraftTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(
                [
                  ['mission', 'Mission Statement'],
                  ['vision', 'Vision Statement'],
                  ['businessModel', 'Business Model'],
                  ['revenueModel', 'Revenue Model'],
                  ['valueProposition', 'Core Value Proposition'],
                  ['brandStory', 'Brand Story'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    {label}
                  </label>
                  <textarea
                    rows={3}
                    value={draftProfile[key]}
                    onChange={(e) =>
                      setDraftProfile({ ...draftProfile, [key]: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Customer Personas */}
          <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4">
              Target Customer Personas
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {draftProfile.personas?.map((p, idx) => (
                <div
                  key={`${p.name}-${idx}`}
                  className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="text-sm font-bold text-slate-950 dark:text-white">{p.name}</div>
                  <div className="text-xs font-medium text-[#0066FF] dark:text-[#00E6FF]">{p.segment}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold">Pain Point:</span> {p.painPoint}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold">Willingness to Pay:</span> {p.willingnessToPay}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* SWOT & Launch Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-4">
                SWOT Analysis
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                {(
                  [
                    ['strengths', 'Strengths'],
                    ['weaknesses', 'Weaknesses'],
                    ['opportunities', 'Opportunities'],
                    ['threats', 'Threats'],
                  ] as const
                ).map(([k, title]) => (
                  <div
                    key={k}
                    className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800"
                  >
                    <div className="font-bold text-slate-900 dark:text-white mb-2">{title}</div>
                    <ul className="space-y-1.5 text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {draftProfile.swot?.[k]?.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-950 dark:text-white mb-3">
                  Launch Checklist
                </h3>
                <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {draftProfile.launchChecklist?.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-950 dark:text-white mb-3">
                  Execution Roadmap
                </h4>
                <div className="space-y-3">
                  {draftProfile.roadmap?.map((r, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {r.phase} · <span className="text-[#0066FF] dark:text-[#00E6FF]">{r.timeframe}</span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                        {r.milestones.join(' · ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
