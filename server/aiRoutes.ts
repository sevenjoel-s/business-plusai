import { Router, Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in server environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function safeJsonParse<T>(rawText: string | undefined, fallbackError: string): T {
  if (!rawText) {
    throw new Error(fallbackError);
  }
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const startIdx = cleaned.indexOf('{');
    const endIdx = cleaned.lastIndexOf('}');
    if (startIdx !== -1 && endIdx > startIdx) {
      return JSON.parse(cleaned.slice(startIdx, endIdx + 1)) as T;
    }
    throw new Error(fallbackError);
  }
}

function validateNonEmptyString(val: unknown, maxLen: number): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.length > maxLen) return null;
  return trimmed;
}

export function createAiRouter(): Router {
  const router = Router();

  // 1. AI Business Generator
  router.post('/generate-business', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const region = validateNonEmptyString(req.body?.region, 120) || 'Global';
      const preferredIndustry = validateNonEmptyString(req.body?.industry, 120) || '';
      if (!idea) {
        return res.status(400).json({ error: 'Please provide a business idea (1-4000 characters).' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate a complete, realistic, actionable startup business profile for the following idea.
Idea: ${idea}
Target Region: ${region}
${preferredIndustry ? `Industry Focus: ${preferredIndustry}` : ''}

Be concrete, practical, and commercially grounded. Avoid generic fluff.`,
        config: {
          systemInstruction: 'You are a senior startup strategist and venture architect. Return valid JSON matching the requested schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              tagline: { type: Type.STRING },
              industry: { type: Type.STRING },
              profile: {
                type: Type.OBJECT,
                properties: {
                  mission: { type: Type.STRING },
                  vision: { type: Type.STRING },
                  brandStory: { type: Type.STRING },
                  businessModel: { type: Type.STRING },
                  revenueModel: { type: Type.STRING },
                  valueProposition: { type: Type.STRING },
                  personas: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        segment: { type: Type.STRING },
                        painPoint: { type: Type.STRING },
                        willingnessToPay: { type: Type.STRING },
                      },
                      required: ['name', 'segment', 'painPoint', 'willingnessToPay'],
                    },
                  },
                  swot: {
                    type: Type.OBJECT,
                    properties: {
                      strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                      weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                      opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                      threats: { type: Type.ARRAY, items: { type: Type.STRING } },
                    },
                    required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
                  },
                  launchChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
                  roadmap: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        phase: { type: Type.STRING },
                        timeframe: { type: Type.STRING },
                        milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
                      },
                      required: ['phase', 'timeframe', 'milestones'],
                    },
                  },
                },
                required: [
                  'mission',
                  'vision',
                  'brandStory',
                  'businessModel',
                  'revenueModel',
                  'valueProposition',
                  'personas',
                  'swot',
                  'launchChecklist',
                  'roadmap',
                ],
              },
            },
            required: ['name', 'tagline', 'industry', 'profile'],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse generated business profile.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to generate business profile.';
      console.error('AI generate-business error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 2. Automated Market Research (with Google Search Grounding)
  router.post('/market-research', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const industry = validateNonEmptyString(req.body?.industry, 120) || 'Technology & Services';
      const region = validateNonEmptyString(req.body?.region, 120) || 'Global';
      if (!idea) {
        return res.status(400).json({ error: 'Business idea is required for market research.' });
      }

      const ai = getAiClient();
      const today = new Date().toISOString().split('T')[0];

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Conduct automated market research as of ${today} for this business concept:
Business Idea: ${idea}
Industry: ${industry}
Target Region: ${region}

Use Google Search to investigate real industry trends, real competitors, pricing benchmarks, and demand drivers.
IMPORTANT:
- Never fabricate verified statistics. Clearly distinguish verified web findings from planning estimates and state your assumptions.
- Return ONLY a single valid JSON object (no markdown commentary outside JSON) with these exact keys:
{
  "industrySummary": "string",
  "marketSizeContext": "string (distinguish cited market context vs directional estimate)",
  "trends": ["string"],
  "competitors": [
    {
      "name": "string",
      "positioning": "string",
      "pricingTier": "string",
      "strength": "string",
      "gap": "string"
    }
  ],
  "customerDemand": "string",
  "pricingBenchmarks": "string",
  "keywords": ["string"],
  "regionalOpportunities": "string",
  "positioningRecommendation": "string",
  "assumptions": ["string"],
  "confidenceLevel": "High" | "Medium" | "Exploratory"
}`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const parsed = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse market research report.');

      // Extract grounded web sources from Google Search metadata
      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const seenUris = new Set<string>();
      const sources: { title: string; uri: string }[] = [];
      for (const chunk of rawChunks) {
        const uri = chunk?.web?.uri;
        const title = chunk?.web?.title;
        if (typeof uri === 'string' && uri.startsWith('http') && !seenUris.has(uri)) {
          seenUris.add(uri);
          sources.push({
            title: typeof title === 'string' && title.trim() ? title.trim() : uri,
            uri,
          });
        }
      }

      return res.json({
        ...parsed,
        researchDate: today,
        sources,
      });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Market research failed.';
      console.error('AI market-research error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 3. Step-by-Step AI Branding Studio
  router.post('/branding-studio', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const businessName = validateNonEmptyString(req.body?.businessName, 120) || 'Venture';
      const tonePreference = validateNonEmptyString(req.body?.tonePreference, 120) || 'Modern, trustworthy, ambitious';
      const colorPreference = validateNonEmptyString(req.body?.colorPreference, 120) || 'Executive navy, electric blue, crisp white';
      if (!idea) {
        return res.status(400).json({ error: 'Business idea is required to generate branding.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Design a complete visual and verbal brand identity for:
Business Name: ${businessName}
Concept: ${idea}
Tone Direction: ${tonePreference}
Color Direction: ${colorPreference}

Requirements for logoSvg:
- Produce a clean, minimalist, geometric vector logo SVG string (viewBox="0 0 120 120", width="120", height="120", no external URLs, no <script>, no <image>, using clean <rect>, <circle>, <path>, <polygon>, <defs>/<linearGradient> tags).
- Keep the SVG mark crisp, memorable, and directly related to the business domain.`,
        config: {
          systemInstruction: 'You are a senior brand identity director. Return valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              brandName: { type: Type.STRING },
              slogan: { type: Type.STRING },
              nameAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
              sloganAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
              logoSvg: { type: Type.STRING },
              logoConceptNotes: { type: Type.STRING },
              palette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    hex: { type: Type.STRING },
                    usage: { type: Type.STRING },
                  },
                  required: ['name', 'hex', 'usage'],
                },
              },
              typography: {
                type: Type.OBJECT,
                properties: {
                  displayFont: { type: Type.STRING },
                  bodyFont: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                },
                required: ['displayFont', 'bodyFont', 'rationale'],
              },
              voiceGuidelines: {
                type: Type.OBJECT,
                properties: {
                  tone: { type: Type.STRING },
                  doList: { type: Type.ARRAY, items: { type: Type.STRING } },
                  dontList: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['tone', 'doList', 'dontList'],
              },
              collateral: {
                type: Type.OBJECT,
                properties: {
                  businessCardHeadline: { type: Type.STRING },
                  emailSignature: { type: Type.STRING },
                  linkedinBio: { type: Type.STRING },
                  instagramBio: { type: Type.STRING },
                },
                required: ['businessCardHeadline', 'emailSignature', 'linkedinBio', 'instagramBio'],
              },
            },
            required: [
              'brandName',
              'slogan',
              'nameAlternatives',
              'sloganAlternatives',
              'logoSvg',
              'logoConceptNotes',
              'palette',
              'typography',
              'voiceGuidelines',
              'collateral',
            ],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse brand identity.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Branding generation failed.';
      console.error('AI branding-studio error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 4. Financial Forecasting Assumptions Generator
  router.post('/financial-forecast', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const businessName = validateNonEmptyString(req.body?.businessName, 120) || 'Venture';
      const region = validateNonEmptyString(req.body?.region, 120) || 'Global';
      const horizonYears = [1, 3, 5].includes(Number(req.body?.horizonYears)) ? Number(req.body.horizonYears) : 3;
      const currency = validateNonEmptyString(req.body?.currency, 10) || 'USD';
      if (!idea) {
        return res.status(400).json({ error: 'Business idea is required for financial forecasting.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Create realistic financial modeling assumptions, startup costs, and monthly operating expenses for:
Business Name: ${businessName}
Idea: ${idea}
Region: ${region}
Currency: ${currency}
Forecast Horizon: ${horizonYears} years

Provide grounded unit economics assumptions (starting customers, realistic monthly growth rate %, ARPU/order value, gross margin %, monthly churn %, CAC), itemized startup costs, and itemized monthly fixed operating expenses.
Clearly state that these are planning estimates and assumptions, not guaranteed financial outcomes.`,
        config: {
          systemInstruction: 'You are a startup CFO and FP&A modeler. Return strictly valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              currency: { type: Type.STRING },
              horizonYears: { type: Type.INTEGER },
              assumptions: {
                type: Type.OBJECT,
                properties: {
                  currency: { type: Type.STRING },
                  startingCustomers: { type: Type.NUMBER },
                  monthlyGrowthRatePct: { type: Type.NUMBER },
                  averageOrderOrArpu: { type: Type.NUMBER },
                  grossMarginPct: { type: Type.NUMBER },
                  monthlyChurnPct: { type: Type.NUMBER },
                  customerAcquisitionCost: { type: Type.NUMBER },
                },
                required: [
                  'currency',
                  'startingCustomers',
                  'monthlyGrowthRatePct',
                  'averageOrderOrArpu',
                  'grossMarginPct',
                  'monthlyChurnPct',
                  'customerAcquisitionCost',
                ],
              },
              startupCosts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    category: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                  },
                  required: ['item', 'category', 'amount'],
                },
              },
              monthlyExpenses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    item: { type: Type.STRING },
                    category: { type: Type.STRING },
                    monthlyAmount: { type: Type.NUMBER },
                  },
                  required: ['item', 'category', 'monthlyAmount'],
                },
              },
              breakEvenSummary: { type: Type.STRING },
              fundingRecommendation: { type: Type.STRING },
              notesAndDisclaimers: { type: Type.STRING },
            },
            required: [
              'currency',
              'horizonYears',
              'assumptions',
              'startupCosts',
              'monthlyExpenses',
              'breakEvenSummary',
              'fundingRecommendation',
              'notesAndDisclaimers',
            ],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse financial forecast.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Financial forecast failed.';
      console.error('AI financial-forecast error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 5. Business Plan Generator
  router.post('/business-plan', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const businessName = validateNonEmptyString(req.body?.businessName, 120) || 'Venture';
      const industry = validateNonEmptyString(req.body?.industry, 120) || 'General';
      const region = validateNonEmptyString(req.body?.region, 120) || 'Global';
      if (!idea) {
        return res.status(400).json({ error: 'Business idea is required to generate a business plan.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Write a comprehensive, investor-ready business plan for:
Business Name: ${businessName}
Industry: ${industry}
Region: ${region}
Business Idea: ${idea}

Write clear, detailed, well-structured prose for each section.`,
        config: {
          systemInstruction: 'You are a venture capital advisor and business plan author. Return valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              companyOverview: { type: Type.STRING },
              marketOpportunity: { type: Type.STRING },
              productsServices: { type: Type.STRING },
              competitorAnalysis: { type: Type.STRING },
              operationsPlan: { type: Type.STRING },
              marketingPlan: { type: Type.STRING },
              salesPlan: { type: Type.STRING },
              riskAssessment: { type: Type.STRING },
              exitStrategy: { type: Type.STRING },
            },
            required: [
              'executiveSummary',
              'companyOverview',
              'marketOpportunity',
              'productsServices',
              'competitorAnalysis',
              'operationsPlan',
              'marketingPlan',
              'salesPlan',
              'riskAssessment',
              'exitStrategy',
            ],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse business plan.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Business plan generation failed.';
      console.error('AI business-plan error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 6. Real AI Application & Website Builder
  router.post('/app-builder', async (req: Request, res: Response) => {
    try {
      const prompt = validateNonEmptyString(req.body?.prompt, 4000);
      const appType = validateNonEmptyString(req.body?.appType, 80) || 'Full-Stack Web Application';
      const businessName = validateNonEmptyString(req.body?.businessName, 120) || 'VentureApp';
      const brandColors = validateNonEmptyString(req.body?.brandColors, 200) || '#0066FF, #8A2BE2, #0B0F2D';
      const existingFiles = Array.isArray(req.body?.existingFiles) ? req.body.existingFiles.slice(0, 12) : null;
      const editInstruction = validateNonEmptyString(req.body?.editInstruction, 2000);

      if (!prompt) {
        return res.status(400).json({ error: 'Application prompt is required.' });
      }

      const ai = getAiClient();
      const isEdit = Boolean(existingFiles && editInstruction);

      const userPrompt = isEdit
        ? `Update the existing generated application based on this edit instruction while preserving existing working features:
Edit Instruction: ${editInstruction}
Business Name: ${businessName}
App Type: ${appType}
Original Prompt: ${prompt}
Existing Files Summary: ${JSON.stringify(existingFiles.map((f: { path?: string; content?: string }) => ({ path: f.path, preview: (f.content || '').slice(0, 600) })))}

Regenerate the complete updated file set AND a complete self-contained runnable previewHtml document reflecting the requested change.`
        : `Build a complete, real, multi-file functional web application package for:
Business Name: ${businessName}
Application Type: ${appType}
Brand Colors: ${brandColors}
Requirements: ${prompt}

Generate:
1. A clean architectureSummary explaining frontend, backend API, database schema, and auth layers.
2. Real project source files in "files" (6-10 files):
   - package.json (real dependencies & scripts)
   - index.html
   - src/App.tsx (complete functional React component with state, forms, search/filter, dashboards)
   - src/styles.css
   - server/index.ts (Express API routes with validation & error handling)
   - db/schema.sql (Relational SQL schema with tables, primary/foreign keys, indexes)
   - .env.example
   - README.md (installation, env setup, and run instructions)
3. "previewHtml": A single, completely self-contained, interactive HTML5 document (with inline <style> and inline <script>, zero external CDN dependencies needed except system fonts) that renders a working interactive prototype of the generated app inside an iframe (working tabs, search/filter, interactive forms, cart/booking/dashboard state transitions, clean responsive layout using ${brandColors}). Keep previewHtml clean, under 80,000 characters, and safe (no external network requests).`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction:
            'You are a principal full-stack software architect. Return valid JSON matching the schema. Write real, syntactically valid TypeScript, SQL, HTML, CSS, and JSON inside the generated files.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              appName: { type: Type.STRING },
              techStack: { type: Type.STRING },
              architectureSummary: { type: Type.STRING },
              files: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    path: { type: Type.STRING },
                    language: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['path', 'language', 'content'],
                },
              },
              previewHtml: { type: Type.STRING },
            },
            required: ['appName', 'techStack', 'architectureSummary', 'files', 'previewHtml'],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse generated application files.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Application generation failed.';
      console.error('AI app-builder error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 7. Marketing Studio & Legal Document Templates
  router.post('/marketing-studio', async (req: Request, res: Response) => {
    try {
      const idea = validateNonEmptyString(req.body?.idea, 4000);
      const businessName = validateNonEmptyString(req.body?.businessName, 120) || 'Venture';
      const region = validateNonEmptyString(req.body?.region, 120) || 'United States / Global';
      if (!idea) {
        return res.status(400).json({ error: 'Business idea is required for marketing & document generation.' });
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Generate a go-to-market Marketing Kit and editable Business/Legal Document Templates for:
Business Name: ${businessName}
Idea: ${idea}
Jurisdiction / Region: ${region}

Include:
- Strategy summary, 10 SEO keywords, 3 email launch campaigns, 4 social media posts across LinkedIn/Instagram/X/TikTok, 3 paid ad copy variants.
- 4 editable document templates: Privacy Policy, Terms & Conditions, Non-Disclosure Agreement (NDA), and Client Service Proposal.
- For legal templates, include a clear disclaimer that the draft is general information and requires review by a qualified legal professional before use.`,
        config: {
          systemInstruction: 'You are a growth marketing director and commercial operations specialist. Return valid JSON matching the schema.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              strategySummary: { type: Type.STRING },
              seoKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              emailCampaigns: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    subject: { type: Type.STRING },
                    audience: { type: Type.STRING },
                    body: { type: Type.STRING },
                  },
                  required: ['subject', 'audience', 'body'],
                },
              },
              socialCalendar: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    platform: { type: Type.STRING },
                    format: { type: Type.STRING },
                    hook: { type: Type.STRING },
                    caption: { type: Type.STRING },
                    hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                  required: ['platform', 'format', 'hook', 'caption', 'hashtags'],
                },
              },
              adCopy: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    channel: { type: Type.STRING },
                    headline: { type: Type.STRING },
                    primaryText: { type: Type.STRING },
                    cta: { type: Type.STRING },
                  },
                  required: ['channel', 'headline', 'primaryText', 'cta'],
                },
              },
              documents: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    category: { type: Type.STRING },
                    jurisdiction: { type: Type.STRING },
                    content: { type: Type.STRING },
                  },
                  required: ['id', 'title', 'category', 'jurisdiction', 'content'],
                },
              },
            },
            required: ['strategySummary', 'seoKeywords', 'emailCampaigns', 'socialCalendar', 'adCopy', 'documents'],
          },
        },
      });

      const data = safeJsonParse<Record<string, unknown>>(response.text, 'Failed to parse marketing kit.');
      return res.json(data);
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Marketing studio generation failed.';
      console.error('AI marketing-studio error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  // 8. Interactive AI Business Coach
  router.post('/coach', async (req: Request, res: Response) => {
    try {
      const message = validateNonEmptyString(req.body?.message, 4000);
      const businessContext = req.body?.businessContext ? JSON.stringify(req.body.businessContext).slice(0, 8000) : '{}';
      const history = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
      if (!message) {
        return res.status(400).json({ error: 'Message is required.' });
      }

      const ai = getAiClient();
      const formattedHistory = history
        .map((m: { role?: string; content?: string }) => `${m.role === 'assistant' ? 'Coach' : 'Founder'}: ${String(m.content || '').slice(0, 1200)}`)
        .join('\n');

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `Active Business Context:
${businessContext}

Recent Conversation:
${formattedHistory}

Founder Question:
${message}`,
        config: {
          systemInstruction:
            'You are the Business Plus AI Executive Coach. Give crisp, practical, high-leverage strategic, pricing, product, and growth advice tailored specifically to the founder’s active business context. Use clear headings and bullet points where helpful.',
        },
      });

      return res.json({ reply: response.text || 'I could not generate a response right now. Please try again.' });
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Business coach request failed.';
      console.error('AI coach error:', error);
      return res.status(500).json({ error: msg });
    }
  });

  return router;
}
