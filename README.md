# ProcessLens — AI-Powered Process Mining Dashboard

> Upload business process event logs → discover process flows → identify bottlenecks → get AI-powered optimization insights.

[**Live Demo**](https://processlens.vercel.app) · [**Demo Video**](https://loom.com/share/YOUR_LOOM_ID)

![ProcessLens Dashboard](docs/screenshot-dashboard.png)

---

## What It Does

ProcessLens is a web-based process mining tool that transforms raw event log data into actionable business insights. It implements core process mining techniques (Directly-Follows Graph discovery, variant analysis, bottleneck detection) and augments them with AI-powered optimization recommendations via Claude.

### Key Features

- **CSV Upload** — Drag-and-drop event log upload with validation and a built-in sample dataset (Order-to-Cash process with 40 cases)
- **Process Discovery** — Automatically discovers the Directly-Follows Graph from event data and renders it as an interactive, zoomable flow diagram
- **Bottleneck Detection** — Identifies activities where processing time significantly exceeds the average, highlighting them visually in the process graph
- **Variant Analysis** — Extracts all unique process paths, calculates their frequency and cycle times, and identifies the happy path
- **AI Insights** — Claude analyzes the full process mining output and generates specific, data-backed optimization recommendations categorized by type (bottleneck, automation, compliance, cost)

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + TypeScript | Component-based UI |
| Framework | Next.js 14 (App Router) | Full-stack in one repo, API routes, SSR |
| Styling | Tailwind CSS | Utility-first, custom dark theme |
| Process Graph | React Flow + dagre | Interactive node/edge diagram with auto-layout |
| Charts | Recharts | KPI visualizations |
| AI | Anthropic Claude API | Process optimization insights |
| Deployment | Vercel | Zero-config deployment |

---

## Process Mining Algorithm

The core algorithm implements a **Directly-Follows Graph (DFG)** discovery approach, a foundational technique in process mining:

1. **Event Grouping** — Events are grouped by `case_id` and sorted chronologically within each case
2. **Directly-Follows Extraction** — For each consecutive pair of events within a case, a directed edge is created (Activity A → Activity B)
3. **Frequency & Duration Calculation** — Edge and node frequencies are aggregated across all cases, with average transition times calculated
4. **Bottleneck Identification** — Activities where the average processing time exceeds 1.5× the overall average are flagged as bottlenecks
5. **Variant Discovery** — Unique sequences of activities across cases are identified as process variants, with the most common marked as the "happy path"

This approach is inspired by tools like **SAP Signavio** and **Celonis**, adapted for a lightweight, browser-based implementation.

---

## AI-Native Development

This project was built using an AI-native development workflow:

- **Claude Code** was used for scaffolding components, debugging TypeScript issues, and iterating on the process mining algorithm
- **Context engineering** — Structured prompts with domain-specific process mining requirements guided architecture decisions
- **AI-augmented testing** — The process mining algorithm was validated against expected outputs using AI-assisted test generation

The AI insights feature itself demonstrates practical LLM integration: Claude receives structured process mining data and returns categorized, data-specific recommendations — not generic advice, but insights that reference actual activity names, frequencies, and cycle times from the uploaded data.

---

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/) (for AI insights feature)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/processlens.git
cd processlens

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local and add your ANTHROPIC_API_KEY

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click **"Try with sample Order-to-Cash data"** to see it in action.

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `ANTHROPIC_API_KEY` | Yes (for AI features) | Your Anthropic API key |

> **Note:** The app works fully without an API key — CSV upload, process discovery, bottleneck detection, and variant analysis all run locally. Only the AI Insights feature requires the API key.

---

## Project Structure

```
processlens/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Main dashboard (state management)
│   │   ├── layout.tsx                # Root layout with metadata
│   │   ├── globals.css               # Design tokens & animations
│   │   └── api/
│   │       ├── upload/route.ts       # CSV parsing endpoint
│   │       ├── analyze/route.ts      # Process mining endpoint
│   │       └── insights/route.ts     # Claude AI insights endpoint
│   ├── components/
│   │   ├── Header.tsx                # App header with branding
│   │   ├── FileUpload.tsx            # Drag-and-drop CSV upload
│   │   ├── ProcessFlowGraph.tsx      # React Flow visualization
│   │   ├── KPIDashboard.tsx          # Metric cards
│   │   ├── VariantsTable.tsx         # Process variant breakdown
│   │   └── AIInsightsPanel.tsx       # Claude-powered insights
│   ├── lib/
│   │   ├── processmining.ts          # Core DFG algorithm
│   │   ├── csvParser.ts              # CSV validation & parsing
│   │   └── claude.ts                 # Anthropic API wrapper
│   └── types/
│       └── index.ts                  # TypeScript interfaces
├── public/
│   └── sample-event-log.csv          # 40-case Order-to-Cash dataset
└── scripts/
    └── test-mining.ts                # Algorithm validation script
```

---

## Sample Data

The included sample dataset models an **Order-to-Cash** process with 40 cases across 4 variants:

| Variant | Cases | Description |
|---------|-------|-------------|
| Happy Path | 26 (65%) | Order → Credit Check → Inventory → Approve → Ship → Invoice → Payment |
| Credit Rejection → Approval | 6 (15%) | Credit rejected, manual review, then approved |
| Credit Rejection → Cancellation | 4 (10%) | Credit rejected, reviewed, order rejected |
| Backorder Path | 4 (10%) | Out of stock, backorder created, stock replenished, then shipped |

---

## Architecture Decisions

| Decision | Rationale |
|----------|-----------|
| **Next.js App Router** | Single repo for frontend + API, easy Vercel deployment |
| **In-memory processing** | Prototype-appropriate — no database overhead for a demo |
| **React Flow + dagre** | Industry-standard graph layout; interactive and performant |
| **Server-side Claude calls** | API key stays on server, never exposed to client |
| **Dark theme** | Professional look for data-heavy dashboards |

---

## Future Improvements

For a production version, I would add:

- **XES format support** — Industry-standard event log format used by ProM and Celonis
- **Conformance checking** — Compare discovered process against a reference BPMN model
- **Resource analysis** — Identify which teams/roles contribute most to delays
- **Time-based filtering** — Analyze process performance across different time periods
- **Database persistence** — PostgreSQL for storing uploaded logs and analysis results
- **SAP Signavio integration** — Import process models directly from SAP's process management suite
- **Export to BPMN** — Generate BPMN 2.0 XML from the discovered process

---

## License

MIT

---

Built by [Your Name](https://linkedin.com/in/YOUR_PROFILE) · Powered by [Next.js](https://nextjs.org) and [Anthropic Claude](https://anthropic.com)
