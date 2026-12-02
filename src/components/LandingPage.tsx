import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  Code2,
  FileText,
  Globe,
  Layers,
  Moon,
  Palette,
  Play,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';

interface LandingPageProps {
  onStartBuilding: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAuthenticated: boolean;
  userEmail?: string | null;
}

type PreviewTab = 'business' | 'research' | 'branding' | 'app' | 'financials';

export const LandingPage: React.FC<LandingPageProps> = ({
  onStartBuilding,
  isDark,
  onToggleTheme,
  isAuthenticated,
  userEmail,
}) => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('business');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showDemoModal, setShowDemoModal] = useState(false);

  const previewTabs: { id: PreviewTab; label: string; icon: React.ReactNode }[] = [
    { id: 'business', label: 'Business Plan', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'research', label: 'Market Research', icon: <Search className="w-4 h-4" /> },
    { id: 'branding', label: 'Branding Studio', icon: <Palette className="w-4 h-4" /> },
    { id: 'app', label: 'App Builder', icon: <Code2 className="w-4 h-4" /> },
    { id: 'financials', label: 'Financials', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  const pricingTiers = [
    {
      name: 'Free',
      audience: 'For validating your first idea',
      monthlyPrice: 0,
      annualPrice: 0,
      limits: [
        '1 active business workspace',
        'Business profile & executive plan generator',
        'Starter branding palette & SVG concept',
        '1-year financial planning model',
      ],
      cta: 'Start Building Free',
      featured: false,
    },
    {
      name: 'Starter',
      audience: 'For solo founders preparing to launch',
      monthlyPrice: 29,
      annualPrice: 24,
      limits: [
        'Up to 5 active business workspaces',
        'Search-grounded market research reports',
        'Full step-by-step brand guidelines & logo export',
        '3-year financial forecasts with CSV export',
      ],
      cta: 'Choose Starter',
      featured: false,
    },
    {
      name: 'Professional',
      audience: 'For builders shipping live web apps',
      monthlyPrice: 79,
      annualPrice: 64,
      limits: [
        'Unlimited business workspaces & plan exports',
        'Full AI Application Builder with ZIP source export',
        '5-year P&L, cash flow & break-even modeling',
        'Marketing calendar, ad copy & document templates',
      ],
      cta: 'Start with Professional',
      featured: true,
    },
    {
      name: 'Business',
      audience: 'For growing ventures & studio teams',
      monthlyPrice: 199,
      annualPrice: 159,
      limits: [
        'Multi-version app builds & AI Coach context',
        'Priority AI generation throughput',
        'Dedicated workspace backup & export controls',
        'Commercial team rollout support',
      ],
      cta: 'Select Business',
      featured: false,
    },
  ];

  const faqs = [
    {
      q: 'How does automated market research avoid fabricated statistics?',
      a: 'Market research requests use live Google Search grounding on the server. Each report displays clickable source URLs, the exact research date, stated planning assumptions, and an explicit confidence level.',
    },
    {
      q: 'What does the AI Application Builder actually generate?',
      a: 'It generates real multi-file project code—including package.json, React frontend components, Express API routes, SQL schema definitions, environment templates, and README documentation—alongside a live interactive preview and downloadable ZIP package.',
    },
    {
      q: 'Can I customize my financial forecasts and brand assets manually?',
      a: 'Yes. Every assumption (starting customers, monthly growth, ARPU, gross margin, churn, CAC, startup costs, and fixed expenses) is editable in real time with automatic formula recalculation, and every brand color, tagline, and plan section can be edited and saved.',
    },
    {
      q: 'Where is my business project data stored?',
      a: 'Once you sign in with Google, your business profiles, market research reports, branding assets, financial models, application builds, and AI Business Coach conversations persist in your private database workspace.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B0F2D] dark:text-slate-100">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-[#0B0F2D]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a href="#top" className="whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] rounded">
            <BrandMark />
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#workflow" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
            <a href="#research" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Market Research
            </a>
            <a href="#app-builder" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              App Builder
            </a>
            <a href="#financials" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Financials
            </a>
            <a href="#pricing" className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onStartBuilding}
              className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAuthenticated ? 'Open Workspace' : 'Start Building Free'}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* 1. Hero Section */}
        <section className="pt-16 pb-20 lg:pt-24 lg:pb-28 border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0B0F2D]">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-3xl mx-auto text-center">
              <p className="text-sm font-medium text-[#0066FF] dark:text-[#00E6FF] mb-4">
                Plan · Brand · Build · Forecast
              </p>
              <h1
                className="font-display font-extrabold tracking-tight text-slate-950 dark:text-white text-balance leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4.2vw, 3.75rem)' }}
              >
                Turn Your Ideas Into a Profitable Business with AI
              </h1>
              <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
                Business Plus AI turns a single concept into a structured business plan, search-grounded market research, step-by-step brand identity, working software application, and 5-year financial model.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={onStartBuilding}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{isAuthenticated ? `Continue as ${userEmail?.split('@')[0] || 'Founder'}` : 'Start Building Free'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowDemoModal(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="w-4 h-4 text-[#0066FF] dark:text-[#00E6FF]" />
                  <span>Watch Interactive Demo</span>
                </button>
              </div>
            </div>

            {/* Interactive Animated Dashboard Preview */}
            <div className="mt-14 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0F163B] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111942] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-white">Sample Workspace</span>
                  <span aria-hidden="true">·</span>
                  <span>MedLink Pharmacy Marketplace</span>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto p-1 rounded-lg bg-slate-100 dark:bg-[#0B0F2D]">
                  {previewTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-white dark:bg-[#182254] text-[#0066FF] dark:text-[#00E6FF] shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 lg:p-8 min-h-[340px]">
                {activeTab === 'business' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      <h3 className="text-xl font-bold text-slate-950 dark:text-white">
                        MedLink — Licensed Local Pharmacy Delivery Network
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Connects neighborhood pharmacies with patients for same-day prescription verification, transparent medication pricing, and scheduled refills with automated compliance tracking.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div className="p-4 rounded-lg bg-white dark:bg-[#131C48] border border-slate-200 dark:border-slate-800">
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Revenue Model</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            6% marketplace fulfillment fee + $79/mo pharmacy portal SaaS
                          </div>
                        </div>
                        <div className="p-4 rounded-lg bg-white dark:bg-[#131C48] border border-slate-200 dark:border-slate-800">
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Target Launch Window</div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            12-week pilot across 18 independent clinics
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="p-5 rounded-lg bg-white dark:bg-[#131C48] border border-slate-200 dark:border-slate-800">
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                        Launch Readiness Checklist
                      </div>
                      <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>Executive summary & SWOT finalized</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>Competitor pricing benchmarks grounded</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>Brand palette & SVG logo generated</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-[#0066FF] dark:text-[#00E6FF] shrink-0 mt-0.5" />
                          <span>Full-stack marketplace code ready for ZIP export</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                )}

                {activeTab === 'research' && (
                  <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                          Search-Grounded Market & Competitor Analysis
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          Confidence: Medium · Methodology: Live Google Search Grounding + Cited Pricing Benchmarks
                        </p>
                      </div>
                    </div>
                    <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C48]">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="py-3 px-4 font-semibold">Competitor</th>
                            <th className="py-3 px-4 font-semibold">Positioning</th>
                            <th className="py-3 px-4 font-semibold">Pricing Tier</th>
                            <th className="py-3 px-4 font-semibold">Market Gap</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          <tr>
                            <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">National Mail-Order Chains</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">2–5 day bulk shipping</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300 tabular-nums">$0–$9 delivery</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">Slow urgent care turnaround</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">Local Independent Pharmacies</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">Walk-in neighborhood trust</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300 tabular-nums">Standard copay</td>
                            <td className="py-3 px-4 text-slate-600 dark:text-slate-300">Lack digital prescription intake</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeTab === 'branding' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                        Step-by-Step Visual Identity & Brand Kit
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        Generate cohesive brand names, slogans, custom vector SVG logos, accessible color palettes, typography pairings, and ready-to-use email & social bios.
                      </p>
                      <div className="grid grid-cols-5 gap-2.5 pt-2">
                        {[
                          { label: 'Blue', hex: '#0066FF' },
                          { label: 'Purple', hex: '#8A2BE2' },
                          { label: 'Cyan', hex: '#00E6FF' },
                          { label: 'Navy', hex: '#0B0F2D' },
                          { label: 'White', hex: '#FFFFFF' },
                        ].map((swatch) => (
                          <div key={swatch.hex} className="text-center">
                            <div
                              className="h-12 rounded-lg border border-slate-200 dark:border-slate-700"
                              style={{ backgroundColor: swatch.hex }}
                            />
                            <div className="mt-1.5 text-[11px] font-mono text-slate-600 dark:text-slate-400">
                              {swatch.hex}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131C48] p-3">
                      <img
                        src="/assets/aistudio/Business_Plus_AI_Brand_Board_992c413c.png"
                        alt="Business Plus AI Brand Board showcasing logo, colors, and dashboard system"
                        referrerPolicy="no-referrer"
                        className="w-full h-auto rounded-md object-cover"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'app' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="p-4 rounded-lg bg-[#0B0F2D] text-slate-100 border border-slate-800 font-mono text-xs space-y-2">
                      <div className="text-[#00E6FF] font-semibold pb-2 border-b border-slate-800">
                        Generated Project Files
                      </div>
                      <div>package.json</div>
                      <div className="text-[#00E6FF]">src/App.tsx</div>
                      <div>server/index.ts</div>
                      <div>db/schema.sql</div>
                      <div>.env.example</div>
                      <div>README.md</div>
                    </div>
                    <div className="lg:col-span-2 p-5 rounded-lg bg-white dark:bg-[#131C48] border border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          Full-Stack Source Code + Live Preview + ZIP Export
                        </span>
                        <span className="text-xs font-mono text-[#0066FF] dark:text-[#00E6FF]">
                          React · Express · SQL
                        </span>
                      </div>
                      <pre className="p-3.5 rounded-lg bg-slate-950 text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
{`// Generated server/index.ts API Route
app.post('/api/prescriptions', validatePayload, async (req, res) => {
  const { patientId, pharmacyId, medication } = req.body;
  const order = await db.createFulfillmentOrder({ patientId, pharmacyId, medication });
  res.status(201).json(order);
});`}
                      </pre>
                    </div>
                  </div>
                )}

                {activeTab === 'financials' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {[
                        { label: 'Startup Capital', value: '$28,500' },
                        { label: 'Monthly Fixed Burn', value: '$4,200' },
                        { label: 'Projected Break-Even', value: 'Month 9' },
                        { label: 'LTV : CAC Ratio', value: '4.6x' },
                      ].map((kpi) => (
                        <div
                          key={kpi.label}
                          className="p-4 rounded-lg bg-white dark:bg-[#131C48] border border-slate-200 dark:border-slate-800"
                        >
                          <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
                          <div className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                            {kpi.value}
                          </div>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      All figures in Financial Planner dynamically recalculate when you edit growth rate, ARPU, margin, churn, or operating expenses. Estimates are planning models, not guarantees.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2. How It Works (5-Step Sequence) */}
        <section id="workflow" className="py-20 bg-slate-50 dark:bg-[#0E1338] border-b border-slate-200 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-balance">
                From a single sentence to a launch-ready business system
              </h2>
              <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                Every stage feeds directly into the next, preserving your business context across planning, research, branding, software generation, and financial modeling.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
              {[
                {
                  num: '01. Ideate',
                  title: 'Business Profile',
                  desc: 'Describe your idea and region. Generate mission, revenue model, SWOT, and customer personas.',
                },
                {
                  num: '02. Validate',
                  title: 'Market Research',
                  desc: 'Run search-grounded competitor analysis, pricing benchmarks, and cited industry trends.',
                },
                {
                  num: '03. Brand',
                  title: 'Branding Studio',
                  desc: 'Step through naming, color palettes, typography, custom SVG logos, and collateral.',
                },
                {
                  num: '04. Build',
                  title: 'Application Builder',
                  desc: 'Generate full-stack source files, preview in desktop/mobile frames, edit with AI, and export ZIP.',
                },
                {
                  num: '05. Forecast',
                  title: 'Financial Planner',
                  desc: 'Model 1, 3, and 5-year P&L, cash flow, startup costs, and break-even scenarios.',
                },
              ].map((step) => (
                <div
                  key={step.num}
                  className="p-6 rounded-xl bg-white dark:bg-[#131A44] border border-slate-200 dark:border-slate-800"
                >
                  <div className="text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] mb-3">
                    {step.num}
                  </div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Asymmetric Feature Deep-Dives */}
        <section id="research" className="py-20 bg-white dark:bg-[#0B0F2D] border-b border-slate-200 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6 space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 p-8 rounded-xl bg-slate-50 dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] mb-3">
                    <Globe className="w-4 h-4" />
                    <span>Automated Market Research</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-950 dark:text-white text-balance">
                    Real web-grounded intelligence with cited sources and confidence ratings
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Instead of guessing market sizes, Business Plus AI queries live search results, structures competitor positioning and pricing tiers, surfaces regional opportunities, and separates verified references from planning assumptions.
                  </p>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <div className="font-semibold text-slate-950 dark:text-white">Source URLs</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Extracted automatically</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-950 dark:text-white">Competitor Matrix</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Positioning & gaps</div>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-950 dark:text-white">Dated Reports</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Explicit assumptions</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 p-8 rounded-xl bg-slate-50 dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A2BE2] dark:text-[#00E6FF] mb-3">
                    <Layers className="w-4 h-4" />
                    <span>Step-by-Step Branding Studio</span>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-950 dark:text-white text-balance">
                    Complete brand guidelines and exportable SVG logo marks
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Walk through naming alternatives, slogan crafting, accessible color palettes, typography pairings, voice rules, and social collateral—then export your custom SVG mark directly.
                  </p>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={onStartBuilding}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0066FF] dark:text-[#00E6FF] hover:underline cursor-pointer"
                  >
                    <span>Open Branding Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <div id="app-builder" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-5 p-8 rounded-xl bg-slate-50 dark:bg-[#121942] border border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] mb-3">
                    <BarChart3 className="w-4 h-4" />
                    <span>Interactive Financial Forecasting</span>
                  </div>
                  <h3 id="financials" className="text-2xl font-bold text-slate-950 dark:text-white text-balance">
                    1, 3, and 5-year P&L, cash flow, and break-even modeling
                  </h3>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Adjust customer growth, ARPU, churn, gross margin, CAC, startup capex, and monthly fixed costs. Watch break-even month, LTV:CAC, and annual P&L rows update instantaneously—and export to CSV.
                  </p>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={onStartBuilding}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0066FF] dark:text-[#00E6FF] hover:underline cursor-pointer"
                  >
                    <span>Build Your Financial Model</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 p-8 rounded-xl bg-[#0B0F2D] text-white border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00E6FF] mb-3">
                    <Code2 className="w-4 h-4" />
                    <span>AI Application & Website Builder</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white text-balance">
                    Generate multi-file software architectures, inspect every file, and download ZIP source
                  </h3>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                    Describe an online marketplace, booking system, SaaS dashboard, or ecommerce storefront. Business Plus AI produces React components, Express APIs, SQL schemas, README setup docs, and a live sandboxed preview—with iterative AI edits and version history.
                  </p>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-[#00E6FF]" /> Multi-file Code Editor</span>
                    <span className="inline-flex items-center gap-1.5"><Code2 className="w-3.5 h-3.5 text-[#00E6FF]" /> Responsive Live Preview</span>
                  </div>
                  <button
                    type="button"
                    onClick={onStartBuilding}
                    className="px-4 py-2 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-semibold transition-colors cursor-pointer"
                  >
                    Launch App Builder
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Pricing Section */}
        <section id="pricing" className="py-20 bg-slate-50 dark:bg-[#0E1338] border-b border-slate-200 dark:border-slate-800/80">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-xl">
                <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
                  Transparent plans for every stage of growth
                </h2>
                <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
                  Start free in the workspace immediately with Google Sign-In. Upgrade plans when you scale into multi-venture operations.
                </p>
              </div>
              <div className="inline-flex items-center p-1 rounded-lg bg-white dark:bg-[#131A44] border border-slate-200 dark:border-slate-800 self-start">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    billingCycle === 'monthly'
                      ? 'bg-[#0066FF] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    billingCycle === 'annual'
                      ? 'bg-[#0066FF] text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {pricingTiers.map((tier) => {
                const price = billingCycle === 'monthly' ? tier.monthlyPrice : tier.annualPrice;
                return (
                  <div
                    key={tier.name}
                    className={`p-6 rounded-xl flex flex-col justify-between border ${
                      tier.featured
                        ? 'bg-white dark:bg-[#151F52] border-[#0066FF] ring-1 ring-[#0066FF]'
                        : 'bg-white dark:bg-[#131A44] border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="text-lg font-bold text-slate-950 dark:text-white">{tier.name}</div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{tier.audience}</p>
                      <div className="mt-5 flex items-baseline gap-1">
                        <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
                          ${price}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">/month</span>
                      </div>
                      <ul className="mt-6 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                        {tier.limits.map((lim) => (
                          <li key={lim} className="flex items-start gap-2">
                            <Check className="w-4 h-4 text-[#0066FF] dark:text-[#00E6FF] shrink-0 mt-0.5" />
                            <span>{lim}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={onStartBuilding}
                      className={`mt-8 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                        tier.featured
                          ? 'bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] text-white hover:opacity-95'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {tier.cta}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. FAQ Section */}
        <section className="py-20 bg-white dark:bg-[#0B0F2D]">
          <div className="max-w-3xl mx-auto px-6">
            <h2 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white text-center mb-10">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
              {faqs.map((item, idx) => (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left font-semibold text-slate-950 dark:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-slate-500 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-14 p-8 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] text-white text-center">
              <h3 className="text-2xl font-bold">Ready to turn your idea into a complete business?</h3>
              <p className="mt-2 text-sm text-white/90 max-w-xl mx-auto">
                Open your Business Plus AI workspace to generate your business plan, grounded market research, brand identity, software build, and financial forecast.
              </p>
              <button
                type="button"
                onClick={onStartBuilding}
                className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-[#0B0F2D] text-sm font-bold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <span>Start Building Free</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#080B22] py-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <BrandMark size="sm" />
            <span>·</span>
            <span>Plan · Build · Grow</span>
          </div>
          <div>
            © {new Date().getFullYear()} Business Plus AI. Built for founders and operators.
          </div>
        </div>
      </footer>

      {/* Interactive Demo Modal */}
      {showDemoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive Platform Demo"
        >
          <div className="max-w-4xl w-full bg-white dark:bg-[#11173D] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-950 dark:text-white">
                Business Plus AI — End-to-End Venture Walkthrough
              </h3>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close demo"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <img
                src="/assets/aistudio/Business_Plus_AI_Brand_Board_992c413c.png"
                alt="Business Plus AI Platform Overview"
                referrerPolicy="no-referrer"
                className="w-full max-h-[380px] object-contain rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-950"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#161F50] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-950 dark:text-white">1. Grounded Strategy</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Generates business plans and live Google Search-grounded competitor reports.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#161F50] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-950 dark:text-white">2. Brand & Software</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Crafts SVG brand kits and multi-file web applications with live preview and ZIP download.
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#161F50] border border-slate-200 dark:border-slate-800">
                  <div className="font-semibold text-slate-950 dark:text-white">3. Live Financial Modeling</div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Models 1–5 year cash flow, break-even month, and unit economics with CSV export.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowDemoModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDemoModal(false);
                    onStartBuilding();
                  }}
                  className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] cursor-pointer"
                >
                  Open Live Workspace
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
