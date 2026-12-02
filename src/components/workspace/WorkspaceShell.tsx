import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Briefcase,
  Code2,
  FileText,
  Globe,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  Moon,
  Palette,
  Plus,
  Sun,
  X,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AppBuild, BusinessProject } from '../../types/business';
import {
  createBusiness,
  subscribeAppBuilds,
  subscribeBusinesses,
} from '../../services/firestoreService';
import { BrandMark } from '../BrandMark';
import { OverviewModule, WorkspaceSection } from './OverviewModule';
import { BusinessGeneratorModule } from './BusinessGeneratorModule';
import { MarketResearchModule } from './MarketResearchModule';
import { BrandingStudioModule } from './BrandingStudioModule';
import { AppBuilderModule } from './AppBuilderModule';
import { FinancialPlannerModule } from './FinancialPlannerModule';
import { BusinessPlanModule } from './BusinessPlanModule';
import { MarketingAndDocsModule } from './MarketingAndDocsModule';
import { BusinessCoachModule } from './BusinessCoachModule';

interface WorkspaceShellProps {
  onBackToHome: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: WorkspaceSection; label: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'generator', label: 'AI Business Generator', icon: <Briefcase className="w-4 h-4" /> },
  { id: 'research', label: 'Market Research', icon: <Globe className="w-4 h-4" /> },
  { id: 'branding', label: 'Branding Studio', icon: <Palette className="w-4 h-4" /> },
  { id: 'appBuilder', label: 'App & Web Builder', icon: <Code2 className="w-4 h-4" /> },
  { id: 'financials', label: 'Financial Planner', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'businessPlan', label: 'Business Plan', icon: <FileText className="w-4 h-4" /> },
  { id: 'marketingDocs', label: 'Marketing & Docs', icon: <Megaphone className="w-4 h-4" /> },
  { id: 'coach', label: 'AI Business Coach', icon: <MessageSquare className="w-4 h-4" /> },
];

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  onBackToHome,
  isDark,
  onToggleTheme,
}) => {
  const { user, profile, loading, authError, signInWithGoogle, signOut } = useAuth();
  const [businesses, setBusinesses] = useState<BusinessProject[]>([]);
  const [activeBusinessId, setActiveBusinessId] = useState<string | null>(null);
  const [appBuilds, setAppBuilds] = useState<AppBuild[]>([]);
  const [section, setSection] = useState<WorkspaceSection>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newIdea, setNewIdea] = useState('');
  const [newIndustry, setNewIndustry] = useState('');
  const [newRegion, setNewRegion] = useState('Global');
  const [creating, setCreating] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setBusinesses([]);
      setActiveBusinessId(null);
      return;
    }
    const unsub = subscribeBusinesses(
      user.uid,
      (items) => {
        setBusinesses(items);
        setActiveBusinessId((prev) => {
          if (prev && items.some((b) => b.id === prev)) return prev;
          return items[0]?.id || null;
        });
      },
      (err) => setDbError(err.message)
    );
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user || !activeBusinessId) {
      setAppBuilds([]);
      return;
    }
    const unsub = subscribeAppBuilds(
      user.uid,
      activeBusinessId,
      (items) => setAppBuilds(items),
      (err) => setDbError(err.message)
    );
    return () => unsub();
  }, [user, activeBusinessId]);

  const activeBusiness =
    businesses.find((b) => b.id === activeBusinessId) || businesses[0] || null;

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newIdea.trim()) return;
    setCreating(true);
    setDbError(null);
    try {
      const id = await createBusiness(user.uid, {
        name: newName.trim() || 'New Venture',
        idea: newIdea.trim(),
        industry: newIndustry.trim() || 'Technology & Services',
        region: newRegion.trim() || 'Global',
      });
      setActiveBusinessId(id);
      setShowCreateModal(false);
      setNewName('');
      setNewIdea('');
      setNewIndustry('');
      setSection('generator');
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to create business project.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0B0F2D]">
        <div className="text-sm text-slate-600 dark:text-slate-300">Loading workspace...</div>
      </div>
    );
  }

  // Sign-In Gate for Persistent Workspace
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F2D] flex flex-col">
        <header className="px-6 h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F2D] flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Homepage</span>
          </button>
          <BrandMark size="sm" />
          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="max-w-md w-full p-8 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 text-center space-y-5">
            <BrandMark size="lg" className="justify-center" />
            <h1 className="text-2xl font-bold text-slate-950 dark:text-white">
              Sign in to your Business Workspace
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Sign in with Google to save your business plans, grounded market research reports, brand kits, generated application source code, and financial forecasts across sessions.
            </p>
            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-xs text-rose-700 dark:text-rose-300 text-left">
                {authError}
              </div>
            )}
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="w-full py-3 px-5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] hover:opacity-95 transition-opacity cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentNavLabel = NAV_ITEMS.find((i) => i.id === section)?.label || 'Overview';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0B0F2D] text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1438]">
        <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button type="button" onClick={onBackToHome} className="cursor-pointer">
            <BrandMark size="sm" />
          </button>
        </div>

        {/* Project Switcher */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Active Business
            </span>
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0066FF] dark:text-[#00E6FF] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New</span>
            </button>
          </div>
          {businesses.length > 0 ? (
            <select
              value={activeBusiness?.id || ''}
              onChange={(e) => setActiveBusinessId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-xs font-semibold bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
              aria-label="Select business project"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : (
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#0066FF] text-white hover:bg-blue-700 cursor-pointer"
            >
              + Create First Business
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                section === item.id
                  ? 'bg-[#0066FF] text-white'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs">
            <div className="font-semibold text-slate-950 dark:text-white truncate">
              {profile?.displayName || user.displayName || 'Founder'}
            </div>
            <div className="text-slate-500 dark:text-slate-400 truncate">
              {user.email} · {profile?.aiGenerationsCount ?? 0} AI runs
            </div>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Header */}
        <header className="h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1438] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
              <span>{activeBusiness ? activeBusiness.name : 'Workspace'}</span>
              <span className="mx-2" aria-hidden="true">/</span>
              <span className="font-semibold text-slate-950 dark:text-white">{currentNavLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] text-white hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create a Business</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </header>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {dbError && (
            <div className="mb-6 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
              {dbError}
            </div>
          )}

          {!activeBusiness ? (
            <div className="p-10 rounded-xl bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 text-center max-w-xl mx-auto mt-10 space-y-4">
              <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
                Create Your First Business Project
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Start with a single sentence describing your idea. Business Plus AI will help you generate a complete plan, search-grounded market research, branding, application code, and financial forecast.
              </p>
              <button
                type="button"
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create a Business</span>
              </button>
            </div>
          ) : (
            <>
              {section === 'overview' && (
                <OverviewModule
                  business={activeBusiness}
                  appBuilds={appBuilds}
                  onNavigate={setSection}
                  onDeleted={() => setActiveBusinessId(null)}
                />
              )}
              {section === 'generator' && <BusinessGeneratorModule business={activeBusiness} />}
              {section === 'research' && <MarketResearchModule business={activeBusiness} />}
              {section === 'branding' && <BrandingStudioModule business={activeBusiness} />}
              {section === 'appBuilder' && (
                <AppBuilderModule business={activeBusiness} appBuilds={appBuilds} />
              )}
              {section === 'financials' && <FinancialPlannerModule business={activeBusiness} />}
              {section === 'businessPlan' && <BusinessPlanModule business={activeBusiness} />}
              {section === 'marketingDocs' && <MarketingAndDocsModule business={activeBusiness} />}
              {section === 'coach' && <BusinessCoachModule business={activeBusiness} />}
            </>
          )}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#0E1438] h-full flex flex-col p-4 z-10">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <BrandMark size="sm" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-500"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-3 space-y-1 flex-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold ${
                    section === item.id
                      ? 'bg-[#0066FF] text-white'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void signOut()}
              className="mt-2 py-2 px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              Sign Out ({user.email})
            </button>
          </div>
        </div>
      )}

      {/* Create Business Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Create a Business"
        >
          <div className="max-w-lg w-full bg-white dark:bg-[#121942] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-950 dark:text-white">
                Create a Business Project
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBusiness} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Working Business Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., MedLink Pharmacy Network"
                  className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Describe Your Business Idea
                </label>
                <textarea
                  rows={3}
                  required
                  value={newIdea}
                  onChange={(e) => setNewIdea(e.target.value)}
                  placeholder="e.g., An online pharmacy marketplace where customers search medicines, upload prescriptions, find nearby pharmacies, and order delivery."
                  className="w-full px-3.5 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    placeholder="Healthcare, SaaS, Retail..."
                    className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Region
                  </label>
                  <input
                    type="text"
                    value={newRegion}
                    onChange={(e) => setNewRegion(e.target.value)}
                    placeholder="Global, US, Ethiopia..."
                    className="w-full px-3 py-2 rounded-lg text-sm bg-slate-50 dark:bg-[#0B0F2D] border border-slate-200 dark:border-slate-700 text-slate-950 dark:text-white"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#0066FF] to-[#8A2BE2] disabled:opacity-50 cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create & Open Generator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
