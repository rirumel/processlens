import {
  EventLog,
  ProcessAnalysis,
  ProcessNode,
  ProcessEdge,
  ProcessVariant,
} from "@/types";

// ── Helper: group events by case and sort by timestamp ──
function groupByCase(events: EventLog[]): Map<string, EventLog[]> {
  const cases = new Map<string, EventLog[]>();

  for (const event of events) {
    const existing = cases.get(event.case_id) || [];
    existing.push(event);
    cases.set(event.case_id, existing);
  }

  // Sort each case's events chronologically
  for (const [caseId, caseEvents] of cases) {
    cases.set(
      caseId,
      caseEvents.sort(
        (a, b) =>
          new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      )
    );
  }

  return cases;
}

// ── Helper: calculate minutes between two ISO timestamps ──
function minutesBetween(ts1: string, ts2: string): number {
  const d1 = new Date(ts1).getTime();
  const d2 = new Date(ts2).getTime();
  return (d2 - d1) / (1000 * 60);
}

// ── Helper: median of a number array ──
function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

// ── Main: Discover process from event log ──
export function discoverProcess(events: EventLog[]): ProcessAnalysis {
  const cases = groupByCase(events);

  // ── Build Directly-Follows Graph ──
  // Track edge frequencies and durations
  const edgeFreq = new Map<string, number>();
  const edgeDurations = new Map<string, number[]>();

  // Track node frequencies and time-at-activity
  const nodeFreq = new Map<string, number>();
  const nodeDurations = new Map<string, number[]>();

  // Track start/end activities
  const startActivities = new Map<string, number>();
  const endActivities = new Map<string, number>();

  // Track variants (sequence of activities per case)
  const variantMap = new Map<string, { activities: string[]; cycleTimes: number[] }>();

  // Cycle times for all cases
  const allCycleTimes: number[] = [];

  for (const [, caseEvents] of cases) {
    if (caseEvents.length === 0) continue;

    // Track start and end
    const firstActivity = caseEvents[0].activity;
    const lastActivity = caseEvents[caseEvents.length - 1].activity;
    startActivities.set(
      firstActivity,
      (startActivities.get(firstActivity) || 0) + 1
    );
    endActivities.set(
      lastActivity,
      (endActivities.get(lastActivity) || 0) + 1
    );

    // Cycle time for this case (first event to last event, in hours)
    const cycleTime =
      minutesBetween(
        caseEvents[0].timestamp,
        caseEvents[caseEvents.length - 1].timestamp
      ) / 60;
    allCycleTimes.push(cycleTime);

    // Build variant key
    const variantActivities = caseEvents.map((e) => e.activity);
    const variantKey = variantActivities.join(" → ");

    if (!variantMap.has(variantKey)) {
      variantMap.set(variantKey, {
        activities: variantActivities,
        cycleTimes: [],
      });
    }
    variantMap.get(variantKey)!.cycleTimes.push(cycleTime);

    // Process each event and edge
    for (let i = 0; i < caseEvents.length; i++) {
      const current = caseEvents[i];
      const activity = current.activity;

      // Node frequency
      nodeFreq.set(activity, (nodeFreq.get(activity) || 0) + 1);

      // Duration AT this activity (time until next activity)
      if (i < caseEvents.length - 1) {
        const next = caseEvents[i + 1];
        const duration = minutesBetween(current.timestamp, next.timestamp);

        // Node duration (time spent at this activity before moving on)
        if (!nodeDurations.has(activity)) {
          nodeDurations.set(activity, []);
        }
        nodeDurations.get(activity)!.push(duration);

        // Edge: directly-follows relation
        const edgeKey = `${activity}||${next.activity}`;
        edgeFreq.set(edgeKey, (edgeFreq.get(edgeKey) || 0) + 1);

        if (!edgeDurations.has(edgeKey)) {
          edgeDurations.set(edgeKey, []);
        }
        edgeDurations.get(edgeKey)!.push(duration);
      }
    }
  }

  // ── Compute averages ──
  const avgCycleTime =
    allCycleTimes.length > 0
      ? allCycleTimes.reduce((a, b) => a + b, 0) / allCycleTimes.length
      : 0;

  const medianCycleTime = median(allCycleTimes);

  // ── Build nodes ──
  const nodeAvgDurations = new Map<string, number>();
  for (const [activity, durations] of nodeDurations) {
    const avg = durations.reduce((a, b) => a + b, 0) / durations.length;
    nodeAvgDurations.set(activity, avg);
  }

  // Bottleneck threshold: activities with avg duration > overall average
  const allNodeAvgDurations = Array.from(nodeAvgDurations.values());
  const overallAvgNodeDuration =
    allNodeAvgDurations.length > 0
      ? allNodeAvgDurations.reduce((a, b) => a + b, 0) /
        allNodeAvgDurations.length
      : 0;

  // A node is a bottleneck if its avg duration is > 1.5x the overall average
  const bottleneckThreshold = overallAvgNodeDuration * 1.5;

  const nodes: ProcessNode[] = [];
  const bottlenecks: string[] = [];

  for (const [activity, freq] of nodeFreq) {
    const avgDuration = nodeAvgDurations.get(activity) || 0;
    const isBottleneck = avgDuration > bottleneckThreshold;
    const isStart = startActivities.has(activity);
    const isEnd = endActivities.has(activity);

    if (isBottleneck) {
      bottlenecks.push(activity);
    }

    nodes.push({
      activity,
      frequency: freq,
      avgDuration,
      isBottleneck,
      isStart,
      isEnd,
    });
  }

  // Sort nodes by frequency (descending)
  nodes.sort((a, b) => b.frequency - a.frequency);

  // ── Build edges ──
  const edges: ProcessEdge[] = [];

  for (const [edgeKey, freq] of edgeFreq) {
    const [source, target] = edgeKey.split("||");
    const durations = edgeDurations.get(edgeKey) || [];
    const avgDuration =
      durations.length > 0
        ? durations.reduce((a, b) => a + b, 0) / durations.length
        : 0;

    edges.push({ source, target, frequency: freq, avgDuration });
  }

  // Sort edges by frequency
  edges.sort((a, b) => b.frequency - a.frequency);

  // ── Build variants ──
  const totalCases = cases.size;
  const variants: ProcessVariant[] = [];
  let variantIndex = 0;

  for (const [, variant] of variantMap) {
    const freq = variant.cycleTimes.length;
    const avgCT =
      variant.cycleTimes.reduce((a, b) => a + b, 0) /
      variant.cycleTimes.length;

    variants.push({
      id: `variant-${variantIndex++}`,
      activities: variant.activities,
      frequency: freq,
      percentage: (freq / totalCases) * 100,
      avgCycleTime: avgCT,
      isHappyPath: false, // set below
    });
  }

  // Sort by frequency, mark the most common as happy path
  variants.sort((a, b) => b.frequency - a.frequency);
  if (variants.length > 0) {
    variants[0].isHappyPath = true;
  }

  return {
    nodes,
    edges,
    variants,
    totalCases,
    avgCycleTime,
    medianCycleTime,
    bottlenecks,
    startActivities: Array.from(startActivities.keys()),
    endActivities: Array.from(endActivities.keys()),
  };
}

// ── Format duration for display ──
export function formatDuration(minutes: number): string {
  if (minutes < 1) return `${Math.round(minutes * 60)}s`;
  if (minutes < 60) return `${Math.round(minutes)}m`;
  if (minutes < 1440) return `${(minutes / 60).toFixed(1)}h`;
  return `${(minutes / 1440).toFixed(1)}d`;
}
