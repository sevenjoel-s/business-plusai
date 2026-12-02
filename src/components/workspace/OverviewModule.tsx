import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CheckCircle2,
  Circle,
  Code2,
  FileText,
  Palette,
  Search,
  Trash2,
} from 'lucide-react';
import { AppBuild, BusinessProject, BusinessStage } from '../../types/business';
import { deleteBusiness, updateBusinessCore } from '../../services/firestoreService';

export type WorkspaceSection =
  | 'overview'
  | 'generator'
  | 'research'
  | 'branding'
  | 'appBuilder'
  | 'financials'
  | 'businessPlan'
  | 'marketingDocs'
  | 'coach';

interface OverviewModuleProps {
  business: BusinessProject;
  appBuilds: AppBuild[];
  onNavigate: (section: WorkspaceSection) => void;
  onDeleted: () => void;
}

export const OverviewModule: React.FC<OverviewModuleProps> = ({
  business,
  appBuilds,
  onNavigate,
  onDeleted,
}) => {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(business.name);
  const [tagline, setTagline] = useState(business.tagline);
  const [industry, setIndustry] = useState(business.industry);
  const [region, setRegion] = useState(business.region);
  const [idea, setIdea] = useState(business.idea);
  const [stage, setStage] = useState<BusinessStage>(business.stage);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const milestones = [
    {
      label: 'Business Profile',
      done: Boolean(business.profile),
      section: 'generator' as WorkspaceSection,
      icon: <Briefcase className="w-4 h-4" />,
      desc: 'Mission, revenue model, SWOT, and launch roadmap',
    },
    {
      label: 'Market Research',
      done: Boolean(business.marketResearch),
      section: 'research' as WorkspaceSection,
      icon: <Search className="w-4 h-4" />,
      desc: 'Search-grounded competitors, pricing, and demand trends',
    },
    {
      label: 'Brand Identity',
      done: Boolean(business.branding),
      section: 'branding' as WorkspaceSection,
      icon: <Palette className="w-4 h-4" />,
      desc: 'Logo SVG, palette, typography, and brand collateral',
    },
    {
      label: 'Application Build',
      done: appBuilds.length > 0,
      section: 'appBuilder' as WorkspaceSection,
      icon: <Code2 className="w-4 h-4" />,
      desc: 'Multi-file source code, live preview, and ZIP package',
    },
    {
      label: 'Financial Forecast',
      done: Boolean(business.financials),
      section: 'financials' as WorkspaceSection,
      icon: <BarChart3 className="w-4 h-4" />,
      desc: 'Startup budget, P&L, cash flow, and break-even model',
    },
    {
      label: 'Plan & Documents',
      done: Boolean(business.businessPlan || business.marketingKit),
      section: 'businessPlan' as WorkspaceSection,
      icon: <FileText className="w-4 h-4" />,
      desc: 'Executive plan, marketing kit, and legal templates',
    },
  ];

  const completedCount = milestones.filter((m) => m.done).length;
  const completionPct = Math.round((completedCount / milestones.length) * 100);

  const handleSaveCore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await updateBusinessCore(business.id, {
        name: name.trim() || business.name,
        tagline: tagline.trim(),
        industry: industry.trim() || 'General',
        region: region.trim() || 'Global',
        idea: idea.trim() || business.idea,
        stage,
      });
      setEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update business details.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      await deleteBusiness(business.id);
      onDeleted();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete project.');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{business.industry || 'General'}</span>
              <span aria-hidden="true">·</span>
              <span>{business.region || 'Global'}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">Stage: {business.stage}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              {business.name}
            </h1>
            {business.tagline && (
              <p className="text-sm font-medium text-[#0066FF] dark:text-[#00E6FF]">
                {business.tagline}
              </p>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
              {business.idea}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setName(business.name);
                setTagline(business.tagline);
                setIndustry(business.industry);
                setRegion(business.region);
                setIdea(business.idea);
                setStage(business.stage);
                setEditing(!editing);
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              {editing ? 'Cancel Edit' : 'Edit Core Details'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        {/* Real Progress Bar */}
        <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Venture Completion ({completedCount} of {milestones.length} modules ready)
            </span>
            <span className="font-mono tabular-nums font-semibold text-[#0066FF] dark:text-[#00E6FF]">
              {completionPct}%
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        {editing && (
          <form onSubmit={handleSaveCore} className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Business Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Industry
                </label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Region
                </label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Business Idea Description
              </label>
              <textarea
                rows={3}
                required
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Stage:</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as BusinessStage)}
                  className="px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option value="idea">Idea</option>
                  <option value="planned">Planned</option>
                  <option value="branded">Branded</option>
                  <option value="built">Built</option>
                  <option value="launched">Launched</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}

        {confirmDelete && (
          <div className="mt-6 p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
              Permanently delete "{business.name}"? This cannot be undone.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-1.5 rounded-md text-xs font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="px-3 py-1.5 rounded-md text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer"
              >
                {saving ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Module Directory */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {milestones.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={() => onNavigate(m.section)}
            className="text-left p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 hover:border-[#0066FF] dark:hover:border-[#00E6FF] transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white">
                <span className="text-[#0066FF] dark:text-[#00E6FF]">{m.icon}</span>
                <span>{m.label}</span>
              </span>
              {m.done ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Saved</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                  <Circle className="w-3.5 h-3.5" />
                  <span>Not started</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
              {m.desc}
            </p>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] group-hover:translate-x-0.5 transition-transform">
              <span>{m.done ? 'Open & Edit' : 'Generate Now'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
