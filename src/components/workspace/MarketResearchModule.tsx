import React, { useState } from 'react';
import { ExternalLink, Globe, Loader2, Search } from 'lucide-react';
import { BusinessProject, MarketResearchData } from '../../types/business';
import { runMarketResearch } from '../../services/aiClient';
import { saveMarketResearch } from '../../services/firestoreService';
import { useAuth } from '../../contexts/AuthContext';

interface MarketResearchModuleProps {
  business: BusinessProject;
}

export const MarketResearchModule: React.FC<MarketResearchModuleProps> = ({ business }) => {
  const { recordAiGeneration } = useAuth();
  const [region, setRegion] = useState(business.region || 'Global');
  const [industry, setIndustry] = useState(business.industry || '');
  const [report, setReport] = useState<MarketResearchData | undefined>(business.marketResearch);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunResearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await runMarketResearch({
        idea: business.idea,
        industry: industry.trim() || business.industry,
        region: region.trim() || business.region,
      });
      setReport(result);
      await saveMarketResearch(business.id, result);
      await recordAiGeneration();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Market research request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <Globe className="w-5 h-5 text-[#0066FF] dark:text-[#00E6FF]" />
              <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                Automated Market Research Engine
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Runs live Google Search grounding to gather current industry trends, real competitors, pricing benchmarks, and verifiable source links with explicit assumptions.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={handleRunResearch}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Researching Web Sources...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>{report ? 'Refresh Market Research' : 'Run Automated Research'}</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Industry Vertical
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Geographic Region
            </label>
            <input
              type="text"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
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

      {!report && !loading && (
        <div className="p-10 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 text-center">
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-4">
            No market research report generated for {business.name} yet. Run automated research to inspect grounded competitors, benchmarks, and cited web sources.
          </p>
          <button
            type="button"
            onClick={handleRunResearch}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-[#0066FF] text-white hover:bg-blue-700 cursor-pointer"
          >
            Run Automated Research
          </button>
        </div>
      )}

      {report && (
        <div className="space-y-6">
          {/* Metadata strip (unboxed typography) */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>Research Date: {report.researchDate}</span>
            <span aria-hidden="true">·</span>
            <span>Confidence Level: {report.confidenceLevel}</span>
            <span aria-hidden="true">·</span>
            <span>Grounded Web Sources: {report.sources?.length || 0}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Industry & Market Size Context
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {report.industrySummary}
              </p>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Market Size Context & Estimates
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.marketSizeContext}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Customer Demand & Pricing Benchmarks
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                  {report.customerDemand}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.pricingBenchmarks}
                </p>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Trends, Regional Opportunities & Positioning
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                {report.trends?.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Regional Opportunities
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.regionalOpportunities}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Recommended Market Positioning
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.positioningRecommendation}
                </p>
              </div>
            </div>
          </div>

          {/* Competitor Comparison Table */}
          <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-950 dark:text-white mb-4">
              Competitor Comparison Matrix
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Competitor</th>
                    <th className="py-2.5 px-4 font-semibold">Positioning</th>
                    <th className="py-2.5 px-4 font-semibold">Pricing Tier</th>
                    <th className="py-2.5 px-4 font-semibold">Key Strength</th>
                    <th className="py-2.5 pl-4 font-semibold">Opportunity Gap</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {report.competitors?.map((c, idx) => (
                    <tr key={`${c.name}-${idx}`}>
                      <td className="py-3 pr-4 font-semibold text-slate-950 dark:text-white">{c.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{c.positioning}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 tabular-nums">{c.pricingTier}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{c.strength}</td>
                      <td className="py-3 pl-4 text-slate-600 dark:text-slate-300">{c.gap}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Keywords, Stated Assumptions & Verified Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-950 dark:text-white mb-2">
                  Target Search Keywords
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {report.keywords?.join(' · ')}
                </p>
              </div>
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h4 className="text-sm font-bold text-slate-950 dark:text-white mb-2">
                  Research Assumptions & Disclosures
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {report.assumptions?.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-950 dark:text-white mb-3">
                Grounded Search Sources
              </h3>
              {report.sources && report.sources.length > 0 ? (
                <ul className="space-y-2.5 text-sm">
                  {report.sources.map((src, i) => (
                    <li key={i}>
                      <a
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[#0066FF] dark:text-[#00E6FF] hover:underline break-all"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{src.title}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No external web links were returned for this query. Treat quantitative figures as exploratory estimates.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
