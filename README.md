# ProcessLens

**AI-Powered Business Process Mining Dashboard**

ProcessLens transforms raw business event logs into visual process maps,
bottleneck reports, and AI-generated optimization insights — all in the browser.
Upload a CSV, and within seconds, you see exactly how your process actually runs,
where it slows down, and what to do about it.

Live Demo → [https://processlens.vercel.app](https://processlens-three.vercel.app/)

---

## The Problem It Solves

Business processes rarely run the way they were designed. Orders get stuck in
credit review. Inventory checks create unexpected delays. Some cases take 3 days,
others take 3 weeks — and nobody knows why.

Process mining answers that question by analyzing the actual event history of
every case and reconstructing the real process from data. ProcessLens makes this
accessible without enterprise tooling like SAP Signavio or Celonis.

---

## Features

**Process Discovery**
Automatically builds a Directly-Follows Graph (DFG) from your event log.
Every activity and transition is extracted, with frequency counts and average
durations calculated across all cases.

**Interactive Flow Visualization**
The discovered process renders as a zoomable, pannable node-edge diagram built
with React Flow. Edge thickness scales with frequency — the busiest paths are
immediately visible. Bottleneck nodes are highlighted in red.

**Bottleneck Detection**
Activities where the average processing time exceeds 1.5× the overall mean are
automatically flagged as bottlenecks, both in the graph and in the KPI panel.

**Variant Analysis**
Every unique sequence of activities across your cases is identified as a process
variant. The most frequent becomes the happy path. The table shows each variant's
frequency, share of total cases, and average cycle time.

**AI-Powered Insights**
Claude analyzes the complete process mining output and returns 4–5 specific,
data-backed optimization recommendations. Not generic advice — real observations
referencing your actual activity names, frequencies, and cycle times.

**Built-in Sample Data**
A realistic Order-to-Cash dataset with 40 cases and 4 variants is included.
Click one button to load it — no CSV preparation needed for a quick demo.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Frontend | React 18 |
| Styling | Tailwind CSS |
| Process Graph | React Flow + dagre |
| AI | Anthropic Claude API (claude-sonnet) |
| Deployment | Vercel |

---

## How the Algorithm Works

The core is a **Directly-Follows Graph** discovery algorithm — the same
foundational technique used in academic process mining tools like ProM and
commercial tools like Celonis.

1. Events are grouped by `case_id` and sorted chronologically
2. For each consecutive pair of events in a case, a directed edge is recorded
   (Activity A followed by Activity B)
3. Edge and node frequencies are aggregated across all cases
4. Average transition times are calculated per edge and per node
5. Bottlenecks are flagged where average node duration exceeds 1.5× the mean
6. Unique activity sequences are extracted and ranked as process variants

The result is a `ProcessAnalysis` object consumed by all frontend components.

---

## CSV Format

Your event log must be a CSV file with at least these three columns:
```
case_id, activity, timestamp
```
Optional columns: `resource`, `cost`

Example:
```
case_id,activity,timestamp,resource,cost
1001,Order Created,2024-03-01 08:00:00,ERP System,0
1001,Credit Check,2024-03-01 08:35:00,Finance Bot,5
1001,Order Approved,2024-03-01 10:00:00,Sales Manager,15
1001,Shipped,2024-03-02 09:00:00,Logistics,50
1001,Payment Received,2024-03-07 11:00:00,Finance Bot,0
1002,Order Created,2024-03-01 09:00:00,ERP System,0
```

Each row is one event. One case has many events. The minimum for meaningful analysis is 2 cases.

---

## Running Locally

**Prerequisites**

- Node.js 18 or higher
- An Anthropic API key from https://console.anthropic.com (only needed for AI Insights)

**Install**

```bash
git clone https://github.com/rirumel/processlens.git
cd processlens
npm install
```

**Configure**

```bash
cp .env.example .env.local
```

Open `.env.local` and set your key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

**Run**

```bash
npm run dev
```

Open http://localhost:3000

Click **"Try with sample Order-to-Cash data"** to immediately see the
dashboard in action without preparing any CSV.

---

## Project Structure
```
processlens/
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Main page and state management
│   │   ├── layout.tsx                # Root layout
│   │   ├── globals.css               # Design tokens and theme
│   │   └── api/
│   │       ├── upload/route.ts       # CSV upload and parsing
│   │       ├── analyze/route.ts      # Process mining logic
│   │       └── insights/route.ts     # Claude AI insights
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── FileUpload.tsx            # Drag-and-drop upload
│   │   ├── ProcessFlowGraph.tsx      # React Flow visualization
│   │   ├── KPIDashboard.tsx          # Metric cards
│   │   ├── VariantsTable.tsx         # Variant breakdown table
│   │   └── AIInsightsPanel.tsx       # Claude-powered suggestions
│   ├── lib/
│   │   ├── processmining.ts          # Core DFG algorithm
│   │   ├── csvParser.ts              # CSV validation and parsing
│   │   └── claude.ts                 # Anthropic API wrapper
│   └── types/
│       └── index.ts                  # TypeScript interfaces
├── public/
│   └── sample-event-log.csv          # Built-in Order-to-Cash dataset
└── scripts/
└── test-mining.ts                # Algorithm validation script
```
---

## Deployment

This project deploys to Vercel in under two minutes:

1. Push the repo to GitHub
2. Go to vercel.com → Add New Project → Import from GitHub
3. Select the `processlens` repository
4. Under Environment Variables, add `ANTHROPIC_API_KEY`
5. Click Deploy

No build configuration needed — Vercel detects Next.js automatically.

---

## Sample Dataset

The included dataset models an Order-to-Cash process with 40 cases:

| Variant | Cases | Share | Avg Cycle Time |
|---|---|---|---|
| Happy Path (direct approval) | 26 | 65% | ~7 days |
| Credit Rejection → Manual Review → Approval | 6 | 15% | ~10 days |
| Credit Rejection → Order Cancelled | 4 | 10% | ~1.4 days |
| Out of Stock → Backorder → Fulfilled | 4 | 10% | ~11 days |

---

## What I Would Add in Production

- **XES format support** — industry-standard event log format used by ProM and Celonis
- **Conformance checking** — compare the discovered process against a reference BPMN model
- **Resource analysis** — which teams or roles contribute most to delays
- **Time filters** — compare process performance across date ranges
- **Database persistence** — store logs and results for longitudinal analysis
- **Export to BPMN 2.0** — generate standard process model XML from the discovered graph

---

## License

MIT

---

Built by Rayhanul Islam Rumel — https://github.com/rirumel
