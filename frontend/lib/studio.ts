import { create } from "zustand";
import type { Graph, Node as Definition, EdgePort } from "./api";
import type { Node, Edge } from "@xyflow/react";
export type N8nNodeMeta = {
  catalogId?: string;
  action?: string;
  color?: string;
  isAiAgent?: boolean;
  isSwitch?: boolean;
  subRole?: "chat_model" | "memory" | "tool";
  aiModel?: string;
  systemPrompt?: string;
  memoryWindow?: number;
  sessionKey?: string;
  dbQuery?: string;
  conditionOp?: string;
  credential?: string;
  httpMethod?: string;
  webhookPath?: string;
  authType?: string;
  respondMode?: string;
  scheduleRule?: string;
  timezone?: string;
  formTitle?: string;
  chatMode?: string;
  imapMailbox?: string;
  mqttTopic?: string;
  mqttQos?: string;
  repoOwner?: string;
  repoName?: string;
  triggerEvent?: string;
  alwaysOutputData?: boolean;
  executeOnce?: boolean;
  retryOnFail?: boolean;
  continueOnFail?: boolean;
  notes?: string;
};
export type Tile = Node<{ spec: Definition; meta?: N8nNodeMeta }, "task">;
export type Saved = { id: string; revision: number; graph: Graph };
export type Run = {
  id: string;
  created: string;
  flow: string;
  revision: number;
  result: {
    steps: { id: string; label: string; message: string }[];
    output: object;
  };
};
export const usePanel = create<{
  panel: string;
  open: (panel: string) => void;
}>((set) => ({ panel: "Test", open: (panel) => set({ panel }) }));
export const unpack = (g: Graph) => ({
  nodes: g.nodes.map((spec) => ({
    id: spec.id,
    type: "task" as const,
    position: { x: spec.x, y: spec.y },
    data: { spec },
  })),
  edges: g.edges.map((e) => ({
    ...e,
    id: e.source + "-" + e.port,
    sourceHandle: e.port || "next",
    label: e.port === "next" ? "" : e.port,
  })),
});
export const pack = (name: string, nodes: Tile[], edges: Edge[]): Graph => ({
  schema_version: 1,
  name,
  nodes: nodes.map((n) => ({
    ...n.data.spec,
    x: n.position.x,
    y: n.position.y,
  })),
  edges: edges.map(({ source, target, sourceHandle }) => ({
    source,
    target,
    port: (sourceHandle || "next") as EdgePort,
  })),
});
export async function api<T>(
  path: string,
  body?: unknown,
  method = body === undefined ? "GET" : "POST",
  projectId?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-FnF": "1",
  };
  if (projectId) headers["X-FnF-Project"] = projectId;
  const res = await fetch("/api" + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new Error(
      data?.detail || "API unavailable. Check the backend service.",
    );
  return data;
}
