// Quick validation script — run with: npx tsx scripts/test-mining.ts
import { readFileSync } from "fs";
import { parseCSV } from "../src/lib/csvParser";
import { discoverProcess, formatDuration } from "../src/lib/processmining";

const csv = readFileSync("public/sample-event-log.csv", "utf-8");
const { data, errors } = parseCSV(csv);

console.log(`\n📊 Parsed ${data.length} events with ${errors.length} errors`);

const analysis = discoverProcess(data);

console.log(`\n🔍 PROCESS ANALYSIS RESULTS:`);
console.log(`   Total cases: ${analysis.totalCases}`);
console.log(`   Avg cycle time: ${analysis.avgCycleTime.toFixed(1)} hours`);
console.log(`   Median cycle time: ${analysis.medianCycleTime.toFixed(1)} hours`);
console.log(`   Process variants: ${analysis.variants.length}`);
console.log(`   Bottlenecks: ${analysis.bottlenecks.join(", ") || "None"}`);

console.log(`\n📌 NODES (${analysis.nodes.length}):`);
for (const node of analysis.nodes) {
  console.log(
    `   ${node.activity}: ${node.frequency}x, avg ${formatDuration(node.avgDuration)}` +
    `${node.isBottleneck ? " ⚠️ BOTTLENECK" : ""}` +
    `${node.isStart ? " 🟢 START" : ""}` +
    `${node.isEnd ? " 🔴 END" : ""}`
  );
}

console.log(`\n🔗 EDGES (top 10):`);
for (const edge of analysis.edges.slice(0, 10)) {
  console.log(
    `   ${edge.source} → ${edge.target}: ${edge.frequency}x, avg ${formatDuration(edge.avgDuration)}`
  );
}

console.log(`\n🔀 VARIANTS:`);
for (const v of analysis.variants) {
  console.log(
    `   ${v.isHappyPath ? "⭐ " : "   "}${v.activities.join(" → ")}` +
    `\n      ${v.frequency} cases (${v.percentage.toFixed(1)}%), avg ${v.avgCycleTime.toFixed(1)}h`
  );
}

console.log("\n✅ Algorithm test complete!\n");
