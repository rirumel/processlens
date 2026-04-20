// ── Raw Event Log (parsed from CSV) ──
export interface EventLog {
  case_id: string;
  activity: string;
  timestamp: string;
  resource?: string;
  cost?: number;
}

// ── Process Mining Results ──
export interface ProcessNode {
  activity: string;
  frequency: number;
  avgDuration: number; // avg time spent AT this activity (minutes)
  isBottleneck: boolean;
  isStart: boolean;
  isEnd: boolean;
}

export interface ProcessEdge {
  source: string;
  target: string;
  frequency: number;
  avgDuration: number; // avg transition time between activities (minutes)
}

export interface ProcessVariant {
  id: string;
  activities: string[];
  frequency: number;
  percentage: number;
  avgCycleTime: number; // hours
  isHappyPath: boolean;
}

export interface ProcessAnalysis {
  nodes: ProcessNode[];
  edges: ProcessEdge[];
  variants: ProcessVariant[];
  totalCases: number;
  avgCycleTime: number; // hours
  medianCycleTime: number; // hours
  bottlenecks: string[];
  startActivities: string[];
  endActivities: string[];
}

// ── AI Insights ──
export interface AIInsight {
  title: string;
  description: string;
  impact: "high" | "medium" | "low";
  category: "bottleneck" | "automation" | "compliance" | "cost";
}

// ── API Responses ──
export interface UploadResponse {
  success: boolean;
  data?: EventLog[];
  error?: string;
  rowCount?: number;
}

export interface AnalyzeResponse {
  success: boolean;
  data?: ProcessAnalysis;
  error?: string;
}

export interface InsightsResponse {
  success: boolean;
  data?: AIInsight[];
  error?: string;
}
