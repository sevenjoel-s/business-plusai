import {
  BrandingData,
  BusinessPlanData,
  BusinessProfileData,
  FinancialsData,
  GeneratedCodeFile,
  MarketResearchData,
  MarketingKitData,
} from '../types/business';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const errMsg = typeof payload?.error === 'string' ? payload.error : `Request failed (${response.status})`;
    throw new Error(errMsg);
  }
  return payload as T;
}

export function generateBusinessProfile(params: {
  idea: string;
  region?: string;
  industry?: string;
}) {
  return postJson<{
    name: string;
    tagline: string;
    industry: string;
    profile: BusinessProfileData;
  }>('/api/ai/generate-business', params);
}

export function runMarketResearch(params: {
  idea: string;
  industry?: string;
  region?: string;
}) {
  return postJson<MarketResearchData>('/api/ai/market-research', params);
}

export function generateBrandIdentity(params: {
  idea: string;
  businessName: string;
  tonePreference?: string;
  colorPreference?: string;
}) {
  return postJson<BrandingData>('/api/ai/branding-studio', params);
}

export function generateFinancialForecast(params: {
  idea: string;
  businessName: string;
  region?: string;
  horizonYears: 1 | 3 | 5;
  currency: string;
}) {
  return postJson<FinancialsData>('/api/ai/financial-forecast', params);
}

export function generateBusinessPlan(params: {
  idea: string;
  businessName: string;
  industry?: string;
  region?: string;
}) {
  return postJson<BusinessPlanData>('/api/ai/business-plan', params);
}

export function generateApplicationBuild(params: {
  prompt: string;
  appType: string;
  businessName: string;
  brandColors?: string;
  existingFiles?: GeneratedCodeFile[];
  editInstruction?: string;
}) {
  return postJson<{
    appName: string;
    techStack: string;
    architectureSummary: string;
    files: GeneratedCodeFile[];
    previewHtml: string;
  }>('/api/ai/app-builder', params);
}

export function generateMarketingKit(params: {
  idea: string;
  businessName: string;
  region?: string;
}) {
  return postJson<MarketingKitData>('/api/ai/marketing-studio', params);
}

export function askBusinessCoach(params: {
  message: string;
  businessContext: Record<string, unknown>;
  history: { role: 'user' | 'assistant'; content: string }[];
}) {
  return postJson<{ reply: string }>('/api/ai/coach', params);
}
