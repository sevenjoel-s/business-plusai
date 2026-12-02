import React, { useState } from 'react';
import { Download, Loader2, Megaphone, RefreshCw, Save } from 'lucide-react';
import { BusinessProject, MarketingKitData } from '../../types/business';
import { generateMarketingKit } from '../../services/aiClient';
import { saveMarketingKit } from '../../services/firestoreService';
import { downloadTextFile } from '../../utils/exportHelpers';
import { useAuth } from '../../contexts/AuthContext';

interface MarketingAndDocsModuleProps {
  business: BusinessProject;
}

export const MarketingAndDocsModule: React.FC<MarketingAndDocsModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [kit, setKit] = useState<MarketingKitData | undefined>(business.marketingKit);
  const [tab, setTab] = useState<'marketing' | 'documents'>('marketing');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setGenerating(true);
    setError(null);
    setSavedNotice(false);
    try {
      const result = await generateMarketingKit({
        idea: business.idea,
        businessName: business.name,
        region: business.region,
      });
      setKit(result);
      await saveMarketingKit(business.id, result);
      await recordAiGeneration();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Marketing & documents generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!kit) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await saveMarketingKit(business.id, kit);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save marketing kit.');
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
              <Megaphone className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Marketing Engine & Business Documents
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Generate SEO keywords, email sequences, social calendars, ad copy, and editable legal & sales document templates.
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
              <span>{kit ? 'Regenerate Kit & Docs' : 'Generate Marketing & Docs'}</span>
            </button>
            {kit && (
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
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
            Marketing kit & document templates saved
          </div>
        )}
      </div>

      {kit && (
        <div className="space-y-6">
          <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setTab('marketing')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'marketing'
                  ? 'bg-white dark:bg-[#0066FF] text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Marketing & Social Calendar
            </button>
            <button
              type="button"
              onClick={() => setTab('documents')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'documents'
                  ? 'bg-white dark:bg-[#0066FF] text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Editable Document Templates ({kit.documents?.length || 0})
            </button>
          </div>

          {tab === 'marketing' ? (
            <div className="space-y-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  Go-To-Market Strategy & SEO Keywords
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {kit.strategySummary}
                </p>
                <div className="pt-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">SEO Keywords: </span>
                  {kit.seoKeywords?.join(' · ')}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Social Media Content Calendar
                  </h3>
                  <div className="space-y-3">
                    {kit.socialCalendar?.map((post, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 space-y-1.5"
                      >
                        <div className="text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF]">
                          {post.platform} · {post.format}
                        </div>
                        <div className="text-sm font-bold text-slate-950 dark:text-white">
                          {post.hook}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {post.caption}
                        </p>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {post.hashtags?.join(' ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Email Campaigns & Paid Ad Copy
                  </h3>
                  <div className="space-y-3">
                    {kit.emailCampaigns?.map((em, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 space-y-1"
                      >
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          Email Campaign · Audience: {em.audience}
                        </div>
                        <div className="text-sm font-bold text-slate-950 dark:text-white">
                          Subject: {em.subject}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                          {em.body}
                        </p>
                      </div>
                    ))}
                    {kit.adCopy?.map((ad, i) => (
                      <div
                        key={i}
                        className="p-4 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 space-y-1"
                      >
                        <div className="text-xs font-semibold text-[#8A2BE2] dark:text-[#00E6FF]">
                          {ad.channel} · CTA: {ad.cta}
                        </div>
                        <div className="text-sm font-bold text-slate-950 dark:text-white">
                          {ad.headline}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{ad.primaryText}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
                Legal Notice: AI-generated legal and contract templates are provided as general informational drafts only and require review by a qualified legal professional in your jurisdiction before formal use.
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {kit.documents?.map((docItem, idx) => (
                  <div
                    key={docItem.id || idx}
                    className="p-5 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-bold text-slate-950 dark:text-white">
                          {docItem.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {docItem.category} · {docItem.jurisdiction}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadTextFile(
                            `${docItem.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`,
                            docItem.content,
                            'text/markdown;charset=utf-8'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                    <textarea
                      rows={8}
                      value={docItem.content}
                      onChange={(e) => {
                        const updated = [...kit.documents];
                        updated[idx] = { ...docItem, content: e.target.value };
                        setKit({ ...kit, documents: updated });
                      }}
                      className="w-full px-3 py-2 rounded-lg text-xs font-mono bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 leading-relaxed"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
