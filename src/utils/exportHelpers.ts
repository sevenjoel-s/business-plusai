import JSZip from 'jszip';
import { BusinessProject, GeneratedCodeFile, YearlyForecastRow } from '../types/business';

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadAppZip(appName: string, files: GeneratedCodeFile[]): Promise<void> {
  const zip = new JSZip();
  for (const file of files) {
    const cleanPath = file.path.replace(/^\/+/, '');
    if (cleanPath) {
      zip.file(cleanPath, file.content);
    }
  }
  const blob = await zip.generateAsync({ type: 'blob' });
  const slug = appName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'generated-app';
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${slug}-source.zip`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadFinancialCsv(businessName: string, currency: string, rows: YearlyForecastRow[]): void {
  const headers = [
    'Year',
    'End-of-Year Customers',
    `Annual Revenue (${currency})`,
    `COGS (${currency})`,
    `Gross Profit (${currency})`,
    `Operating Expenses (${currency})`,
    `EBITDA (${currency})`,
    `Cumulative Cash Flow (${currency})`,
  ];
  const lines = [
    headers.join(','),
    ...rows.map((r) =>
      [
        `Year ${r.year}`,
        r.customersEndOfYear,
        r.annualRevenue,
        r.cogs,
        r.grossProfit,
        r.operatingExpenses,
        r.ebitda,
        r.cumulativeCashFlow,
      ].join(',')
    ),
  ];
  const slug = businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'venture';
  downloadTextFile(`${slug}-financial-forecast.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
}

export function exportBusinessPlanMarkdown(business: BusinessProject): void {
  const p = business.businessPlan;
  if (!p) return;
  const md = `# ${business.name} — Business Plan
${business.tagline ? `> ${business.tagline}\n` : ''}
**Industry:** ${business.industry} | **Region:** ${business.region}

## 1. Executive Summary
${p.executiveSummary}

## 2. Company Overview
${p.companyOverview}

## 3. Market Opportunity
${p.marketOpportunity}

## 4. Products & Services
${p.productsServices}

## 5. Competitor Analysis
${p.competitorAnalysis}

## 6. Operations Plan
${p.operationsPlan}

## 7. Marketing Plan
${p.marketingPlan}

## 8. Sales Plan
${p.salesPlan}

## 9. Risk Assessment
${p.riskAssessment}

## 10. Exit Strategy
${p.exitStrategy}
`;
  const slug = business.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'business';
  downloadTextFile(`${slug}-business-plan.md`, md, 'text/markdown;charset=utf-8');
}

export function sanitizeSvgMarkup(rawSvg: string): string {
  // Strip any script tags, event handlers, or external refs from AI-generated SVG
  return rawSvg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/on\w+='[^']*'/gi, '')
    .replace(/javascript:/gi, '');
}
