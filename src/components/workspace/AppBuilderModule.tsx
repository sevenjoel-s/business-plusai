import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Download,
  Eye,
  FileCode2,
  Loader2,
  Monitor,
  Save,
  Smartphone,
  Tablet,
  Wand2,
} from 'lucide-react';
import { AppBuild, BusinessProject, GeneratedCodeFile } from '../../types/business';
import { generateApplicationBuild } from '../../services/aiClient';
import {
  createAppBuild,
  updateAppBuild,
  updateAppBuildStatus,
} from '../../services/firestoreService';
import { downloadAppZip } from '../../utils/exportHelpers';
import { useAuth } from '../../contexts/AuthContext';

interface AppBuilderModuleProps {
  business: BusinessProject;
  appBuilds: AppBuild[];
}

const APP_TYPES = [
  'Full-Stack SaaS Application',
  'Online Marketplace',
  'E-Commerce Storefront',
  'Booking & Scheduling Portal',
  'Business Website & Lead Funnel',
  'Pharmacy / Healthcare Portal',
  'Restaurant & Ordering System',
  'CRM & Inventory Dashboard',
];

export const AppBuilderModule: React.FC<AppBuilderModuleProps> = ({ business, appBuilds }) => {
  const { user, recordAiGeneration } = useAuth();
  const [selectedBuildId, setSelectedBuildId] = useState<string | null>(appBuilds[0]?.id || null);
  const [appType, setAppType] = useState(APP_TYPES[0]);
  const [prompt, setPrompt] = useState(
    `Build a functional ${business.name} web application for: ${business.idea}`
  );
  const [editInstruction, setEditInstruction] = useState('');
  const [viewMode, setViewMode] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);
  const [localFiles, setLocalFiles] = useState<GeneratedCodeFile[]>([]);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeBuild =
    appBuilds.find((b) => b.id === selectedBuildId) || appBuilds[0] || null;

  useEffect(() => {
    if (activeBuild) {
      setSelectedBuildId(activeBuild.id);
      setLocalFiles(activeBuild.files || []);
      setSelectedFileIndex(0);
    }
  }, [activeBuild?.id, activeBuild?.version]);

  const brandColors =
    business.branding?.palette?.map((p) => p.hex).join(', ') || '#0066FF, #8A2BE2, #0B0F2D';

  const handleGenerateNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !prompt.trim()) return;
    setGenerating(true);
    setError(null);
    try {
      const generated = await generateApplicationBuild({
        prompt: prompt.trim(),
        appType,
        businessName: business.name,
        brandColors,
      });

      const nextVersion = appBuilds.length > 0 ? Math.max(...appBuilds.map((b) => b.version)) + 1 : 1;
      const newId = await createAppBuild(user.uid, business.id, {
        appName: generated.appName || business.name,
        appType,
        prompt: prompt.trim(),
        techStack: generated.techStack || 'React · Express · SQL',
        architectureSummary: generated.architectureSummary || '',
        files: generated.files,
        previewHtml: generated.previewHtml || '',
        status: 'prototype',
        version: nextVersion,
      });
      setSelectedBuildId(newId);
      await recordAiGeneration();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleEditWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeBuild || !editInstruction.trim()) return;
    setGenerating(true);
    setError(null);
    try {
      const updated = await generateApplicationBuild({
        prompt: activeBuild.prompt,
        appType: activeBuild.appType,
        businessName: business.name,
        brandColors,
        existingFiles: localFiles,
        editInstruction: editInstruction.trim(),
      });

      await updateAppBuild(business.id, activeBuild.id, {
        appName: updated.appName || activeBuild.appName,
        prompt: activeBuild.prompt,
        architectureSummary: updated.architectureSummary || activeBuild.architectureSummary,
        files: updated.files,
        previewHtml: updated.previewHtml || activeBuild.previewHtml,
        version: activeBuild.version + 1,
        status: 'prototype',
      });
      setEditInstruction('');
      await recordAiGeneration();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI edit failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveManualFileEdits = async () => {
    if (!activeBuild) return;
    setSaving(true);
    setError(null);
    try {
      await updateAppBuild(business.id, activeBuild.id, {
        appName: activeBuild.appName,
        prompt: activeBuild.prompt,
        architectureSummary: activeBuild.architectureSummary,
        files: localFiles,
        previewHtml: activeBuild.previewHtml,
        version: activeBuild.version,
        status: activeBuild.status,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save code edits.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status: AppBuild['status']) => {
    if (!activeBuild) return;
    try {
      await updateAppBuildStatus(business.id, activeBuild.id, status);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const currentFile = localFiles[selectedFileIndex] || localFiles[0];
  const viewportWidth =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  return (
    <div className="space-y-6">
      {/* Prompt & Generator Header */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Code2 className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                AI Application & Website Builder
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Generate real multi-file frontend, backend API, and SQL schema code with an isolated sandboxed preview and downloadable ZIP source package.
            </p>
          </div>
          {appBuilds.length > 0 && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Build Version:
              </label>
              <select
                value={activeBuild?.id || ''}
                onChange={(e) => setSelectedBuildId(e.target.value)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              >
                {appBuilds.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.appName} (v{b.version} · {b.status.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <form onSubmit={handleGenerateNew} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Application Type
              </label>
              <select
                value={appType}
                onChange={(e) => setAppType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              >
                {APP_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Application Requirements
              </label>
              <input
                type="text"
                required
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe features, user roles, forms, search, dashboards, and workflows..."
                className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={generating}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 cursor-pointer"
            >
              {generating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating Application Files...</span>
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  <span>Generate New Application Build</span>
                </>
              )}
            </button>

            {activeBuild && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void downloadAppZip(activeBuild.appName, localFiles)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Source (.zip)</span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Active Build Workspace */}
      {activeBuild && (
        <div className="space-y-4">
          {/* Toolbar */}
          <div className="p-4 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="inline-flex p-1 rounded-lg bg-slate-100 dark:bg-[#0B0F2D]">
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-white dark:bg-[#182254] text-[#0066FF] dark:text-[#00E6FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Live Preview</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('code')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                    viewMode === 'code'
                      ? 'bg-white dark:bg-[#182254] text-[#0066FF] dark:text-[#00E6FF] shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Code Explorer ({localFiles.length} files)</span>
                </button>
              </div>

              {viewMode === 'preview' && (
                <div className="hidden sm:inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B0F2D]">
                  <button
                    type="button"
                    onClick={() => setViewport('desktop')}
                    aria-label="Desktop preview"
                    className={`p-1.5 rounded cursor-pointer ${
                      viewport === 'desktop' ? 'bg-white dark:bg-[#182254] text-[#0066FF]' : 'text-slate-500'
                    }`}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('tablet')}
                    aria-label="Tablet preview"
                    className={`p-1.5 rounded cursor-pointer ${
                      viewport === 'tablet' ? 'bg-white dark:bg-[#182254] text-[#0066FF]' : 'text-slate-500'
                    }`}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewport('mobile')}
                    aria-label="Mobile preview"
                    className={`p-1.5 rounded cursor-pointer ${
                      viewport === 'mobile' ? 'bg-white dark:bg-[#182254] text-[#0066FF]' : 'text-slate-500'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                Stack: {activeBuild.techStack} · v{activeBuild.version}
              </span>
              <select
                value={activeBuild.status}
                onChange={(e) => void handleStatusChange(e.target.value as AppBuild['status'])}
                className="px-2.5 py-1.5 rounded-md bg-slate-100 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium"
                aria-label="Build readiness status"
              >
                <option value="prototype">Status: Interactive Prototype</option>
                <option value="tested">Status: Reviewed & Tested</option>
                <option value="ready_to_export">Status: Ready to Export</option>
              </select>
            </div>
          </div>

          {/* Edit with AI Bar */}
          <form
            onSubmit={handleEditWithAi}
            className="p-3 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={editInstruction}
              onChange={(e) => setEditInstruction(e.target.value)}
              placeholder='Edit with AI (e.g., "Add an admin inventory table and change accents to deep navy & cyan")'
              className="flex-1 px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={generating || !editInstruction.trim()}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {generating ? 'Applying Edit...' : 'Apply AI Edit'}
            </button>
          </form>

          {/* Preview or Code Workspace */}
          {viewMode === 'preview' ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-200/70 dark:bg-[#080B22] p-4 flex flex-col items-center">
              <div
                className="w-full bg-white rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 transition-all duration-200"
                style={{ maxWidth: viewportWidth }}
              >
                <iframe
                  title={`${activeBuild.appName} Live Preview`}
                  sandbox="allow-scripts allow-forms"
                  srcDoc={activeBuild.previewHtml}
                  className="w-full h-[540px] border-0 bg-white"
                />
              </div>
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-400 text-center">
                Isolated sandboxed preview ({activeBuild.status === 'prototype' ? 'Interactive Prototype' : activeBuild.status.replace('_', ' ')}). Download the ZIP package to run the full React + Express + SQL codebase locally or deploy to your hosting provider.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121942] overflow-hidden">
              <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 p-3 space-y-1 bg-slate-50 dark:bg-[#0E1436]">
                <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Project Files
                </div>
                {localFiles.map((file, idx) => (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedFileIndex(idx)}
                    className={`w-full text-left px-2.5 py-2 rounded-md text-xs font-mono truncate cursor-pointer ${
                      idx === selectedFileIndex
                        ? 'bg-[#0066FF] text-white font-semibold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                    }`}
                  >
                    {file.path}
                  </button>
                ))}
              </div>
              <div className="lg:col-span-9 flex flex-col">
                <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                    {currentFile?.path}
                  </span>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveManualFileEdits}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{saving ? 'Saving...' : 'Save Code Changes'}</span>
                  </button>
                </div>
                <textarea
                  value={currentFile?.content || ''}
                  onChange={(e) => {
                    const updated = [...localFiles];
                    updated[selectedFileIndex] = {
                      ...currentFile,
                      content: e.target.value,
                    };
                    setLocalFiles(updated);
                  }}
                  spellCheck={false}
                  className="w-full h-[460px] p-4 font-mono text-xs bg-slate-950 text-slate-100 focus:outline-none resize-none leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* Architecture Summary */}
          <div className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-950 dark:text-white mb-2">
              <CheckCircle2 className="w-4 h-4 text-[#0066FF] dark:text-[#00E6FF]" />
              <span>Architecture & Deployment Notes</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {activeBuild.architectureSummary}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
