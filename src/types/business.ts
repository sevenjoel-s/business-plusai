export type BusinessStage = 'idea' | 'planned' | 'branded' | 'built' | 'launched';

export interface CustomerPersona {
  name: string;
  segment: string;
  painPoint: string;
  willingnessToPay: string;
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface BusinessProfileData {
  mission: string;
  vision: string;
  brandStory: string;
  businessModel: string;
  revenueModel: string;
  valueProposition: string;
  personas: CustomerPersona[];
  swot: SwotAnalysis;
  launchChecklist: string[];
  roadmap: {
    phase: string;
    timeframe: string;
    milestones: string[];
  }[];
}

export interface BusinessPlanData {
  executiveSummary: string;
  companyOverview: string;
  marketOpportunity: string;
  productsServices: string;
  competitorAnalysis: string;
  operationsPlan: string;
  marketingPlan: string;
  salesPlan: string;
  riskAssessment: string;
  exitStrategy: string;
}

export interface MarketCompetitor {
  name: string;
  positioning: string;
  pricingTier: string;
  strength: string;
  gap: string;
}

export interface GroundedSource {
  title: string;
  uri: string;
}

export interface MarketResearchData {
  industrySummary: string;
  marketSizeContext: string;
  trends: string[];
  competitors: MarketCompetitor[];
  customerDemand: string;
  pricingBenchmarks: string;
  keywords: string[];
  regionalOpportunities: string;
  positioningRecommendation: string;
  assumptions: string[];
  confidenceLevel: 'High' | 'Medium' | 'Exploratory';
  researchDate: string;
  sources: GroundedSource[];
}

export interface BrandColorSwatch {
  name: string;
  hex: string;
  usage: string;
}

export interface BrandingData {
  brandName: string;
  slogan: string;
  nameAlternatives: string[];
  sloganAlternatives: string[];
  logoSvg: string;
  logoConceptNotes: string;
  palette: BrandColorSwatch[];
  typography: {
    displayFont: string;
    bodyFont: string;
    rationale: string;
  };
  voiceGuidelines: {
    tone: string;
    doList: string[];
    dontList: string[];
  };
  collateral: {
    businessCardHeadline: string;
    emailSignature: string;
    linkedinBio: string;
    instagramBio: string;
  };
}

export interface StartupCostItem {
  item: string;
  category: string;
  amount: number;
}

export interface MonthlyExpenseItem {
  item: string;
  category: string;
  monthlyAmount: number;
}

export interface FinancialAssumptions {
  currency: string;
  startingCustomers: number;
  monthlyGrowthRatePct: number;
  averageOrderOrArpu: number;
  grossMarginPct: number;
  monthlyChurnPct: number;
  customerAcquisitionCost: number;
}

export interface YearlyForecastRow {
  year: number;
  customersEndOfYear: number;
  annualRevenue: number;
  cogs: number;
  grossProfit: number;
  operatingExpenses: number;
  ebitda: number;
  cumulativeCashFlow: number;
}

export interface FinancialsData {
  currency: string;
  horizonYears: 1 | 3 | 5;
  assumptions: FinancialAssumptions;
  startupCosts: StartupCostItem[];
  monthlyExpenses: MonthlyExpenseItem[];
  breakEvenSummary: string;
  fundingRecommendation: string;
  notesAndDisclaimers: string;
}

export interface MarketingDocumentTemplate {
  id: string;
  title: string;
  category: 'Legal Template' | 'Sales & Growth' | 'Operations';
  jurisdiction: string;
  content: string;
}

export interface SocialPostItem {
  platform: 'LinkedIn' | 'Instagram' | 'X' | 'TikTok';
  format: string;
  hook: string;
  caption: string;
  hashtags: string[];
}

export interface MarketingKitData {
  strategySummary: string;
  seoKeywords: string[];
  emailCampaigns: {
    subject: string;
    audience: string;
    body: string;
  }[];
  socialCalendar: SocialPostItem[];
  adCopy: {
    channel: string;
    headline: string;
    primaryText: string;
    cta: string;
  }[];
  documents: MarketingDocumentTemplate[];
}

export interface BusinessProject {
  id: string;
  ownerId: string;
  name: string;
  idea: string;
  industry: string;
  region: string;
  tagline: string;
  stage: BusinessStage;
  profile?: BusinessProfileData;
  businessPlan?: BusinessPlanData;
  marketResearch?: MarketResearchData;
  branding?: BrandingData;
  financials?: FinancialsData;
  marketingKit?: MarketingKitData;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GeneratedCodeFile {
  path: string;
  language: string;
  content: string;
}

export interface AppBuild {
  id: string;
  ownerId: string;
  businessId: string;
  appName: string;
  appType: string;
  prompt: string;
  techStack: string;
  architectureSummary: string;
  files: GeneratedCodeFile[];
  previewHtml: string;
  status: 'prototype' | 'tested' | 'ready_to_export';
  version: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CoachMessage {
  id: string;
  ownerId: string;
  businessId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  plan: 'free' | 'starter' | 'pro' | 'business';
  aiGenerationsCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}
