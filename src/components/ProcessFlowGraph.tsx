"use client";

import { useMemo, useCallback } from "react";
import {
  ReactFlow,
  Node,
  Edge,
  Background,
  Controls,
  MarkerType,
  Position,
  Handle,
  NodeProps,
} from "reactflow";
import "reactflow/dist/style.css";
import dagre from "dagre";
import { ProcessAnalysis } from "@/types";
import { formatDuration } from "@/lib/processmining";
import { useLanguage } from "@/context/LanguageContext";

interface ProcessFlowGraphProps {
  analysis: ProcessAnalysis;
}

// ── Custom Node Component ──
function ProcessNodeComponent({ data }: NodeProps) {
  const bgColor = data.isBottleneck
    ? "var(--pl-bottleneck)"
    : data.isStart
      ? "var(--pl-success)"
      : data.isEnd
        ? "var(--pl-text-dim)"
        : "var(--pl-accent)";

  const { t } = useLanguage();

  return (
    <div
      className="rounded-lg px-4 py-3 min-w-[140px] text-center shadow-lg"
      style={{
        background: "var(--pl-bg-card)",
        border: `2px solid ${bgColor}`,
        boxShadow: data.isBottleneck
          ? "0 0 16px rgba(239, 68, 68, 0.25)"
          : "0 4px 12px rgba(0, 0, 0, 0.3)",
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: bgColor, border: "none", width: 8, height: 8 }} />
      <p
        className="text-sm font-semibold mb-1"
        style={{ color: "var(--pl-text)" }}
      >
        {data.label}
      </p>
      <div className="flex items-center justify-center gap-3 text-xs" style={{ color: "var(--pl-text-muted)" }}>
        <span>{data.frequency}×</span>
        {data.avgDuration > 0 && (
          <>
            <span>·</span>
            <span>{formatDuration(data.avgDuration)}</span>
          </>
        )}
      </div>
      {data.isBottleneck && (
        <div
          className="mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full inline-block"
          style={{
            background: "rgba(239, 68, 68, 0.15)",
            color: "var(--pl-bottleneck)",
          }}
        >
          ⚠ {t("graphBottleneck")}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: bgColor, border: "none", width: 8, height: 8 }} />
    </div>
  );
}

const nodeTypes = { processNode: ProcessNodeComponent };

// ── Dagre Layout ──
function layoutGraph(nodes: Node[], edges: Edge[]): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: "TB", nodesep: 60, ranksep: 80 });

  nodes.forEach((node) => {
    g.setNode(node.id, { width: 180, height: 80 });
  });

  edges.forEach((edge) => {
    g.setEdge(edge.source, edge.target);
  });

  dagre.layout(g);

  const layoutedNodes = nodes.map((node) => {
    const pos = g.node(node.id);
    return {
      ...node,
      position: { x: pos.x - 90, y: pos.y - 40 },
    };
  });

  return { nodes: layoutedNodes, edges };
}

export default function ProcessFlowGraph({ analysis }: ProcessFlowGraphProps) {
  const { nodes, edges } = useMemo(() => {
    const maxFreq = Math.max(...analysis.edges.map((e) => e.frequency), 1);

    const rfNodes: Node[] = analysis.nodes.map((node) => ({
      id: node.activity,
      type: "processNode",
      position: { x: 0, y: 0 },
      data: {
        label: node.activity,
        frequency: node.frequency,
        avgDuration: node.avgDuration,
        isBottleneck: node.isBottleneck,
        isStart: node.isStart,
        isEnd: node.isEnd,
      },
    }));

    const rfEdges: Edge[] = analysis.edges.map((edge, i) => {
      const relativeWidth = edge.frequency / maxFreq;
      const strokeWidth = Math.max(1.5, relativeWidth * 5);

      return {
        id: `e-${i}`,
        source: edge.source,
        target: edge.target,
        label: `${edge.frequency}× · ${formatDuration(edge.avgDuration)}`,
        labelStyle: {
          fill: "var(--pl-text-dim)",
          fontSize: 10,
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: "var(--pl-bg)",
          fillOpacity: 0.85,
        },
        labelBgPadding: [6, 3] as [number, number],
        style: {
          stroke: "var(--pl-accent)",
          strokeWidth,
          opacity: 0.4 + relativeWidth * 0.6,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: "var(--pl-accent)",
          width: 16,
          height: 16,
        },
        animated: edge.frequency === Math.max(...analysis.edges.map((e) => e.frequency)),
      };
    });

    return layoutGraph(rfNodes, rfEdges);
  }, [analysis]);

  const onInit = useCallback((instance: { fitView: () => void }) => {
    setTimeout(() => instance.fitView(), 100);
  }, []);

  const { t } = useLanguage();

  return (
    <div
      className="rounded-xl overflow-hidden animate-fade-in-up"
      style={{
        background: "var(--pl-bg-card)",
        border: "1px solid var(--pl-border)",
        height: 500,
      }}
    >
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--pl-border)" }}
      >
        <h3 className="text-sm font-semibold" style={{ color: "var(--pl-text)" }}>
          {t("graphTitle")}
        </h3>
        <div className="flex items-center gap-4 text-xs" style={{ color: "var(--pl-text-dim)" }}>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--pl-success)" }} />
            {t("graphStart")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--pl-bottleneck)" }} />
            {t("graphBottleneck")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--pl-text-dim)" }} />
            {t("graphEnd")}
          </span>
        </div>
      </div>
      <div style={{ height: "calc(100% - 44px)" }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onInit={onInit}
          fitView
          minZoom={0.3}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="var(--pl-border)" gap={20} size={1} />
          <Controls
            style={{
              background: "var(--pl-bg-card)",
              border: "1px solid var(--pl-border)",
              borderRadius: 8,
            }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
