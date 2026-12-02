# Business Plus AI

AI-powered business creation platform to plan, research, brand, build real applications, and forecast finances from a single idea.

## Implemented Capabilities
- **AI Business Generator**: Generates mission, vision, brand story, business & revenue models, customer personas, SWOT analysis, launch checklist, and roadmap.
- **Automated Market Research**: Live Google Search-grounded industry reports, competitor matrices, pricing benchmarks, stated assumptions, confidence levels, and clickable source citations.
- **Step-by-Step Branding Studio**: Naming alternatives, slogans, editable color palettes, typography pairings, voice guidelines, social collateral, and downloadable SVG logo marks.
- **AI Application & Website Builder**: Generates multi-file React + Express + SQL source packages with an isolated sandboxed preview (desktop/tablet/mobile), live code editor, iterative AI edits, version history, and downloadable `.zip` source code.
- **Interactive Financial Planner**: Live-recalculating 1, 3, and 5-year P&L, cash flow, startup capital, break-even month, LTV:CAC ratio, visual chart, and CSV export.
- **AI Business Planner, Marketing & Docs, and Business Coach**: 10-section editable business plans (Markdown & Print-to-PDF), SEO & social calendars, editable legal/sales document templates, and a persistent context-aware AI Business Coach.

## Environment Configuration
- `GEMINI_API_KEY`: Server-side Gemini API key configured in Secrets / `.env`.
- `APP_URL`: Public application URL.
- `firebase-applet-config.json`: Provisioned Firebase Authentication & Firestore configuration.

## Running Locally
```bash
npm install
npm run dev
```
The Express + Vite full-stack server runs on port `3000`.
