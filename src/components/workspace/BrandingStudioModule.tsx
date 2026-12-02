import React, { useState } from 'react';
import { Check, Copy, Download, Loader2, Palette, RefreshCw, Save } from 'lucide-react';
import { BrandingData, BusinessProject } from '../../types/business';
import { generateBrandIdentity } from '../../services/aiClient';
import { saveBranding } from '../../services/firestoreService';
import { downloadTextFile, sanitizeSvgMarkup } from '../../utils/exportHelpers';
import { useAuth } from '../../contexts/AuthContext';

interface BrandingStudioModuleProps {
  business: BusinessProject;
}

export const BrandingStudioModule: React.FC<BrandingStudioModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [tonePreference, setTonePreference] = useState('Modern, credible, crisp, high-trust');
  const [colorPreference, setColorPreference] = useState('Business Blue #0066FF, AI Purple #8A2BE2, Dark Navy #0B0F2D');
  const [brand, setBrand] = useState<BrandingData | undefined>(business.branding);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    setSavedNotice(false);
    try {
      const result = await generateBrandIdentity({
        idea: business.idea,
        businessName: business.name,
        tonePreference,
        colorPreference,
      });
      setBrand(result);
      await saveBranding(
        business.id,
        result,
        business.stage === 'idea' || business.stage === 'planned' ? 'branded' : business.stage
      );
      await recordAiGeneration();
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Brand generation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdits = async () => {
    if (!brand) return;
    setSaving(true);
    setError(null);
    setSavedNotice(false);
    try {
      await saveBranding(business.id, brand, business.stage);
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save brand edits.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyHex = (hex: string) => {
    void navigator.clipboard.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  const handleDownloadSvg = () => {
    if (!brand?.logoSvg) return;
    const clean = sanitizeSvgMarkup(brand.logoSvg);
    const slug = brand.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'logo';
    downloadTextFile(`${slug}-logo.svg`, clean, 'image/svg+xml;charset=utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Palette className="w-5 h-5 text-[#8A2BE2] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Step-by-Step AI Branding Studio
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Craft your naming system, color palette, typography, vector SVG logo, voice guidelines, and social collateral step by step.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Designing Brand Kit...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>{brand ? 'Regenerate Brand Kit' : 'Generate Brand Kit'}</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Brand Personality & Tone
            </label>
            <input
              type="text"
              value={tonePreference}
              onChange={(e) => setTonePreference(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Color Direction
            </label>
            <input
              type="text"
              value={colorPreference}
              onChange={(e) => setColorPreference(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {brand && (
        <div className="space-y-6">
          {/* Step Navigation Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
              {[
                { id: 1 as const, label: '01. Name & Slogan' },
                { id: 2 as const, label: '02. Colors & Typography' },
                { id: 3 as const, label: '03. Logo & Collateral' },
              ].map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    step === s.id
                      ? 'bg-white dark:bg-[#0066FF] text-slate-950 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Saved
                </span>
              )}
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveEdits}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving...' : 'Save Brand Kit'}</span>
              </button>
            </div>
          </div>

          {step === 1 && (
            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Selected Brand Name
                  </label>
                  <input
                    type="text"
                    value={brand.brandName}
                    onChange={(e) => setBrand({ ...brand, brandName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg text-sm font-semibold bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Primary Slogan
                  </label>
                  <input
                    type="text"
                    value={brand.slogan}
                    onChange={(e) => setBrand({ ...brand, slogan: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Click to adopt an alternative name
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {brand.nameAlternatives?.map((alt) => (
                      <button
                        key={alt}
                        type="button"
                        onClick={() => setBrand({ ...brand, brandName: alt })}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 hover:border-[#0066FF] text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        {alt}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Click to adopt an alternative slogan
                  </div>
                  <div className="space-y-2">
                    {brand.sloganAlternatives?.map((alt) => (
                      <button
                        key={alt}
                        type="button"
                        onClick={() => setBrand({ ...brand, slogan: alt })}
                        className="block w-full text-left px-3 py-2 rounded-lg text-xs bg-slate-100 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 hover:border-[#0066FF] text-slate-800 dark:text-slate-200 cursor-pointer"
                      >
                        {alt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  Brand Color Palette
                </h3>
                <div className="space-y-3">
                  {brand.palette?.map((swatch, idx) => (
                    <div
                      key={`${swatch.name}-${idx}`}
                      className="flex items-center justify-between gap-4 p-3 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={/^#[0-9A-Fa-f]{6}$/.test(swatch.hex) ? swatch.hex : '#0066FF'}
                          onChange={(e) => {
                            const updated = [...brand.palette];
                            updated[idx] = { ...swatch, hex: e.target.value };
                            setBrand({ ...brand, palette: updated });
                          }}
                          className="w-10 h-10 rounded-md border border-slate-300 dark:border-slate-700 cursor-pointer bg-transparent"
                          aria-label={`Color picker for ${swatch.name}`}
                        />
                        <div>
                          <div className="text-sm font-semibold text-slate-950 dark:text-white">
                            {swatch.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {swatch.usage}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyHex(swatch.hex)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {copiedHex === swatch.hex ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{swatch.hex}</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-5">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  Typography & Voice Guidelines
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Display Font</div>
                    <div className="text-base font-bold text-slate-950 dark:text-white mt-0.5">
                      {brand.typography?.displayFont}
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Body Font</div>
                    <div className="text-base font-bold text-slate-950 dark:text-white mt-0.5">
                      {brand.typography?.bodyFont}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {brand.typography?.rationale}
                </p>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-emerald-600 dark:text-emerald-400 mb-1.5">Do</div>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {brand.voiceGuidelines?.doList?.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-rose-600 dark:text-rose-400 mb-1.5">Avoid</div>
                    <ul className="space-y-1 text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {brand.voiceGuidelines?.dontList?.map((d, i) => (
                        <li key={i}>{d}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Vector Logo Concept
                  </h3>
                  <button
                    type="button"
                    onClick={handleDownloadSvg}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download SVG</span>
                  </button>
                </div>
                <div className="p-8 rounded-xl bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-4">
                  <div
                    className="w-32 h-32 flex items-center justify-center"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeSvgMarkup(brand.logoSvg || ''),
                    }}
                  />
                  <div className="text-center">
                    <div className="text-lg font-bold text-slate-950 dark:text-white">
                      {brand.brandName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{brand.slogan}</div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {brand.logoConceptNotes}
                </p>
              </div>

              <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="text-base font-bold text-slate-950 dark:text-white">
                  Brand Collateral & Social Bios
                </h3>
                {(
                  [
                    ['businessCardHeadline', 'Business Card Headline'],
                    ['emailSignature', 'Email Signature'],
                    ['linkedinBio', 'LinkedIn Company Bio'],
                    ['instagramBio', 'Instagram Bio'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      {label}
                    </label>
                    <textarea
                      rows={2}
                      value={brand.collateral?.[key] || ''}
                      onChange={(e) =>
                        setBrand({
                          ...brand,
                          collateral: {
                            ...brand.collateral,
                            [key]: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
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
