"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ReactFlow,
  Controls,
  Background,
  Position,
  Handle,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  useUpdateNodeInternals,
  useEdges,
  MarkerType,
  type NodeProps,
  type Edge,
} from "@xyflow/react";
import {
  ArrowLeft,
  ArrowRight,
  Save,
  Plus,
  Play,
  Sparkles,
  GitBranch,
  PenLine,
  Bell,
  Octagon,
  Filter,
  TriangleAlert,
  MousePointerClick,
  ShieldCheck,
  TestTube2,
  Search,
  Clock,
  ListChecks,
  Mail,
  Table,
  Slack,
  Cable,
  List,
  Copy,
  Archive,
  FileJson,
  Workflow,
  StickyNote,
  PanelRight,
  Radio,
  LogIn,
  FolderOpen,
  CheckCheck,
  Bot,
  Briefcase,
  UserCheck,
  Zap,
  Repeat,
  Globe,
} from "lucide-react";
import { z } from "zod";
import type { Graph, NodeKind, Node as Spec } from "@/lib/api";
import {
  api,
  pack,
  unpack,
  usePanel,
  type Saved,
  type Run,
  type Tile,
  type N8nNodeMeta,
} from "@/lib/studio";
import {
  N8N_CATALOG,
  CATALOG_CATEGORIES,
  findCatalogItem,
  AppLogo,
  DefaultLogoForKind,
  type CatalogCategory,
  type N8nCatalogItem,
} from "@/lib/n8n-catalog";
import {
  APP_MASTER_GROUPS,
  GITHUB_RESOURCES,
  GMAIL_RESOURCES,
} from "@/lib/app-master-catalog";
import { Button } from "./ui/button";
import type { User } from "@/app/page";
// One entry per node kind the backend declares. Keyed by NodeKind from the
// generated client, so a kind added to the registry without a label here is a
// type error rather than a crash on the canvas — which is how `filter` and
// `error` went unnoticed while contracts/openapi.json was stale.
const kinds: Record<NodeKind, readonly [string, typeof MousePointerClick]> = {
  manual: ["Trigger", MousePointerClick],
  set: ["Edit field", PenLine],
  if: ["Condition", GitBranch],
  filter: ["Filter", Filter],
  notify: ["Notify", Bell],
  stop: ["Stop", Octagon],
  error: ["Stop with error", TriangleAlert],
} as const;
const CanvasActionContext = createContext<{
  addFromPort: (sourceId: string, sourceHandle: string, subRole?: "chat_model" | "memory" | "tool") => void;
  updateNote: (nodeId: string, text: string) => void;
  deleteNode: (nodeId: string) => void;
} | null>(null);

function Task({ id, data, selected }: NodeProps<Tile>) {
  const canvasActions = useContext(CanvasActionContext);
  const onAddFromPort = canvasActions?.addFromPort;
  const updateNodeInternals = useUpdateNodeInternals();
  const allEdges = useEdges();
  const isPortConnected = (handleId: string) =>
    allEdges.some(
      (e) =>
        (e.source === id && (e.sourceHandle || "next") === handleId) ||
        (e.target === id && e.targetHandle === handleId),
    );
  const n = data.spec;
  const meta = data.meta;
  const [title] = kinds[n.kind];
  const isSwitch = Boolean(meta?.isSwitch);
  const isAiAgent = Boolean(meta?.isAiAgent);
  const subtitle = meta?.action || title;
  const accent = meta?.color;
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      updateNodeInternals(id);
    });
    ro.observe(el);
    const t = setTimeout(() => updateNodeInternals(id), 60);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, [id, isAiAgent, isSwitch, meta?.subRole, n.kind, updateNodeInternals]);

  if (meta?.catalogId === "sticky_note") {
    return (
      <div ref={cardRef} className={"sticky-note-card" + (selected ? " selected" : "")}>
        <div className="sticky-note-head">
          <span>Sticky Note</span>
          <button
            type="button"
            className="sticky-note-delete nodrag"
            title="Delete sticky note"
            aria-label="Delete sticky note"
            onClick={(e) => {
              e.stopPropagation();
              canvasActions?.deleteNode(id);
            }}
          >
            ×
          </button>
        </div>
        <textarea
          className="sticky-note-input nodrag"
          value={String(n.value ?? "")}
          onChange={(e) => canvasActions?.updateNote(id, e.target.value)}
          placeholder="Write workflow notes here..."
          rows={4}
        />
      </div>
    );
  }

  if (meta?.subRole) {
    return (
      <div
        ref={cardRef}
        className={"n8n-node-wrap sub-node-wrap" + (selected ? " selected" : "")}
      >
        <div
          className={"n8n-circle-card" + (selected ? " selected" : "")}
          style={accent ? ({ "--node-accent": accent } as React.CSSProperties) : undefined}
        >
          <Handle
            id={meta.subRole}
            type="source"
            position={Position.Top}
            className="n8n-diamond-handle"
            title={meta.subRole}
          />
          <span className="n8n-card-logo" style={accent ? { color: accent } : undefined}>
            {meta?.catalogId ? <AppLogo id={meta.catalogId} size={26} /> : <DefaultLogoForKind kind={n.kind} size={26} />}
          </span>
        </div>
        <div className="n8n-node-caption">
          <strong>{n.label}</strong>
        </div>
      </div>
    );
  }

  if (isAiAgent) {
    return (
      <div
        ref={cardRef}
        className={"n8n-node-wrap ai-wrap" + (selected ? " selected" : "")}
      >
        <div
          className={"n8n-wide-card" + (selected ? " selected" : "")}
          style={accent ? ({ "--node-accent": accent } as React.CSSProperties) : undefined}
        >
          <Handle type="target" position={Position.Left} />
          <div className="n8n-wide-inner">
            <span className="n8n-card-logo" style={accent ? { color: accent } : undefined}>
              {meta?.catalogId ? <AppLogo id={meta.catalogId} size={24} /> : <DefaultLogoForKind kind={n.kind} size={24} />}
            </span>
            <strong>{n.label}</strong>
          </div>
          <Handle id="next" type="source" position={Position.Right} />
          {!isPortConnected("next") && (
            <button
              type="button"
              className="node-port-plus nodrag"
              title="Add next node"
              aria-label="Add next node"
              onClick={(e) => {
                e.stopPropagation();
                onAddFromPort?.(id, "next");
              }}
            >
              <Plus size={12} />
            </button>
          )}
          <Handle id="chat_model" type="target" position={Position.Bottom} className="n8n-diamond-handle" style={{ left: "20%" }} title="Model" />
          <Handle id="memory" type="target" position={Position.Bottom} className="n8n-diamond-handle" style={{ left: "50%" }} title="Memory" />
          <Handle id="tool" type="target" position={Position.Bottom} className="n8n-diamond-handle" style={{ left: "80%" }} title="Tool" />
        </div>
        <div className="ai-subports-outside" aria-label="AI Agent sub-connections">
          {(
            [
              ["chat_model", "Model", "20%"],
              ["memory", "Memory", "50%"],
              ["tool", "Tool", "80%"],
            ] as const
          ).map(([portId, label, left]) => (
            <div className="ai-subport" key={portId} style={{ left }}>
              {isPortConnected(portId) ? (
                <span className="subport-label">{label}</span>
              ) : (
                <button
                  type="button"
                  className="subport-plus nodrag"
                  title={`Add ${label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddFromPort?.(id, portId, portId);
                  }}
                >
                  {label} +
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isTriggerNode = n.kind === "manual";
  return (
    <div
      ref={cardRef}
      className={"n8n-node-wrap" + (selected ? " selected" : "")}
    >
      <div
        className={
          "n8n-square-card " +
          n.kind +
          (selected ? " selected" : "")
        }
        style={accent ? ({ "--node-accent": accent } as React.CSSProperties) : undefined}
      >
        {isTriggerNode && <span className="n8n-trigger-bolt" title="Trigger">⚡</span>}
        {!isTriggerNode && <Handle type="target" position={Position.Left} />}
        <span className="n8n-card-logo" style={accent ? { color: accent } : undefined}>
          {meta?.catalogId ? (
            <AppLogo id={meta.catalogId} size={30} />
          ) : (
            <DefaultLogoForKind kind={n.kind} size={30} />
          )}
        </span>
        {isSwitch ? (
          [
            ["branch_1", "Rule 1", "22%"],
            ["branch_2", "Rule 2", "50%"],
            ["fallback", "Fallback", "78%"],
          ].map(([portId, label, top]) => (
            <div key={portId}>
              <Handle
                type="source"
                id={portId}
                style={{ top }}
                position={Position.Right}
                title={label}
              />
              {!isPortConnected(portId) && (
                <button
                  type="button"
                  className="node-branch-plus nodrag"
                  style={{ top }}
                  title={`Add node to ${label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddFromPort?.(id, portId);
                  }}
                >
                  {label} +
                </button>
              )}
            </div>
          ))
        ) : n.kind === "if" ? (
          [
            ["yes", "true", "30%"],
            ["no", "false", "70%"],
          ].map(([p, label, top]) => (
            <div key={p}>
              <Handle
                type="source"
                id={p}
                style={{ top }}
                position={Position.Right}
                title={label}
              />
              <span className="n8n-branch-tag" style={{ top }}>{label}</span>
              {!isPortConnected(p) && (
                <button
                  type="button"
                  className={`node-branch-plus nodrag ${p === "yes" ? "yes" : "no"}`}
                  style={{ top }}
                  title={`Add node to ${label} branch`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddFromPort?.(id, p);
                  }}
                >
                  +
                </button>
              )}
            </div>
          ))
        ) : (
          n.kind !== "stop" && (
            <>
              <Handle id="next" type="source" position={Position.Right} />
              {!isPortConnected("next") && (
                <button
                  type="button"
                  className="node-port-plus nodrag"
                  title="Add next node"
                  aria-label="Add next node"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddFromPort?.(id, "next");
                  }}
                >
                  <Plus size={12} />
                </button>
              )}
            </>
          )
        )}
      </div>
      <div className="n8n-node-caption">
        <strong>{n.label}</strong>
        <small>{subtitle}</small>
      </div>
    </div>
  );
}
const nodeTypes = { task: Task };
const inputs = z.record(
  z.string(),
  z.union([z.string(), z.number(), z.boolean(), z.null()]),
);
type StudioProps = {
  user: User;
  projectId: string;
  readOnly: boolean;
  source: "blank" | "sample" | "saved";
  flowId?: string;
  onClose: () => void;
  onOpenTriggers: () => void;
  onOpenAi?: () => void;
};

export default function Studio(props: StudioProps) {
  const { projectId } = props;
  const library = useQuery({
    queryKey: ["flows", projectId],
    queryFn: () => api<Saved[]>("/flows", undefined, "GET", projectId),
  });
  const sample = useQuery({
    queryKey: ["sample"],
    queryFn: () => api<Graph>("/sample"),
  });
  const runs = useQuery({
    queryKey: ["runs", projectId],
    queryFn: () => api<Run[]>("/runs", undefined, "GET", projectId),
  });
  if (sample.isError || library.isError || runs.isError)
    return <main>Could not load workspace. Refresh to sign in again.</main>;
  if (!sample.data || !library.data || !runs.data)
    return <main>Loading editor…</main>;
  return (
    <Editor
      {...props}
      sample={sample.data}
      library={library.data}
      runs={runs.data}
      refresh={() => {
        void library.refetch();
        void runs.refetch();
      }}
    />
  );
}
function Editor({
  user,
  projectId,
  readOnly,
  source,
  flowId,
  onClose,
  onOpenTriggers,
  onOpenAi,
  sample,
  library,
  runs,
  refresh,
}: StudioProps & {
  sample: Graph;
  library: Saved[];
  runs: Run[];
  refresh: () => void;
}) {
  const first = source === "saved" ? library.find((flow) => flow.id === flowId) : undefined;
  const blank: Graph = {
    schema_version: 1,
    name: "Untitled workflow",
    nodes: [],
    edges: [],
  };
  const draftKey = `fnf:draft:${projectId}:${source}:${flowId ?? "new"}`;
  const restoredDraft = (() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(draftKey);
      return raw
        ? (JSON.parse(raw) as { name: string; nodes: Tile[]; edges: Edge[]; savedId?: string })
        : null;
    } catch {
      return null;
    }
  })();
  const initial = first?.graph || (source === "blank" ? blank : sample);
  const [nodes, setNodes, onNodesChange] = useNodesState<Tile>(
    restoredDraft?.nodes ?? unpack(initial).nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    (restoredDraft?.edges ?? unpack(initial).edges).map((e) => ({
      ...e,
      type: "default",
    })),
  );
  const [name, setName] = useState(restoredDraft?.name ?? initial.name),
    [saved, setSaved] = useState<Saved | undefined>(
      first ?? (restoredDraft?.savedId ? library.find((f) => f.id === restoredDraft.savedId) : undefined),
    );
  useEffect(() => {
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ name, nodes, edges, savedId: saved?.id }),
      );
    } catch {
      // ignore storage quota errors
    }
  }, [draftKey, name, nodes, edges, saved?.id]);
  const [selected, select] = useState(initial.nodes[0]?.id ?? ""),
    [busy, setBusy] = useState(false),
    [message, msg] = useState(""),
    [error, setError] = useState(""),
    [nodePicker, setNodePicker] = useState(false),
    [triggerSubView, setTriggerSubView] = useState<"main" | "app" | "other">("main"),
    [nextSubView, setNextSubView] = useState<CatalogCategory | "main">("main"),
    [appCategoryView, setAppCategoryView] = useState<string | null>(null),
    [inspectorOpen, setInspectorOpen] = useState(false),
    [nodeSearch, setNodeSearch] = useState(""),
    [pickerCategory, setPickerCategory] = useState<CatalogCategory | "all">("all"),
    [pendingPort, setPendingPort] = useState<{
      sourceId: string;
      sourceHandle: string;
      subRole?: "chat_model" | "memory" | "tool";
    } | null>(null),
    [paletteSearch, setPaletteSearch] = useState(""),
    [editorTab, setEditorTab] = useState<"editor" | "executions" | "evaluations">("editor"),
    [workflowListOpen, setWorkflowListOpen] = useState(false),
    [workflowSearch, setWorkflowSearch] = useState("");
  const importFile = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState("Alert sales when priority=high"),
    [input, setInput] = useState('{"priority":"high","name":"Demo Lead"}');
  const [run, show] = useState<Run>();
  const [simulation, setSimulation] = useState<Run["result"]>();
  const { panel, open } = usePanel(),
    { fitView, screenToFlowPosition } = useReactFlow();
  useEffect(() => {
    open("Node");
  }, [open]);
  const selectedTile = nodes.find((n) => n.id === selected);
  const node = selectedTile?.data.spec;
  const nodeMeta = selectedTile?.data.meta;
  const graph = pack(name, nodes, edges);
  const result = run?.result || simulation;
  const request = <T,>(path: string, body?: unknown, method = body === undefined ? "GET" : "POST") =>
    api<T>(path, body, method, projectId);
  function load(g: Graph, record?: Saved) {
    const next = unpack(g);
    setNodes(next.nodes);
    setEdges(next.edges);
    setName(g.name);
    setSaved(record);
    show(undefined);
    setSimulation(undefined);
    select("");
    open("Test");
    msg("");
    setError("");
    setTimeout(() => void fitView({ padding: 0.35, maxZoom: 0.95 }), 90);
  }
  function patch(changes: Partial<Spec>) {
    if (readOnly) return;
    setNodes((all) =>
      all.map((n) =>
        n.id === selected
          ? { ...n, data: { ...n.data, spec: { ...n.data.spec, ...changes } } }
          : n,
      ),
    );
  }
  function patchMeta(changes: Partial<N8nNodeMeta>) {
    if (readOnly) return;
    setNodes((all) =>
      all.map((n) =>
        n.id === selected
          ? { ...n, data: { ...n.data, meta: { ...n.data.meta, ...changes } } }
          : n,
      ),
    );
  }
  async function attempt(fn: () => Promise<void>) {
    setBusy(true);
    setError("");
    msg("");
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    if (readOnly) throw Error("Your role has read-only access.");
    const record = await (saved
      ? request<Saved>(
          "/flows/" + saved.id,
          { graph, revision: saved.revision },
          "PUT",
        )
      : request<Saved>("/flows", graph));
    setSaved(record);
    refresh();
    msg("Saved revision " + record.revision);
    return record;
  }
  async function test() {
    const parsed = inputs.safeParse(JSON.parse(input));
    if (!parsed.success) throw Error("Use a JSON object with simple values.");
    const record = await save();
    const v = await request<{ version: string }>(
      "/flows/" + record.id + "/publish?revision=" + record.revision,
      {},
    );
    const r = await request<Run>("/versions/" + v.version + "/run", parsed.data);
    setSimulation(undefined);
    show(r);
    msg("Run complete · revision " + record.revision);
    open("Test");
    refresh();
  }
  async function simulate() {
    const parsed = inputs.safeParse(JSON.parse(input));
    if (!parsed.success) throw Error("Use a JSON object with simple values.");
    const response = await request<{ result: Run["result"] }>("/simulate", { graph, inputs: parsed.data });
    show(undefined);
    setSimulation(response.result);
    msg("Draft simulation complete");
    open("Test");
  }
  function updateNote(nodeId: string, text: string) {
    setNodes((all) =>
      all.map((item) =>
        item.id === nodeId
          ? { ...item, data: { ...item.data, spec: { ...item.data.spec, value: text } } }
          : item,
      ),
    );
  }
  function deleteNode(nodeId: string) {
    setNodes((all) => all.filter((item) => item.id !== nodeId));
    setEdges((es) => es.filter((e) => e.source !== nodeId && e.target !== nodeId));
    if (selected === nodeId) {
      select("");
      setInspectorOpen(false);
    }
  }
  function handleAddFromPort(
    sourceId: string,
    sourceHandle: string,
    subRole?: "chat_model" | "memory" | "tool",
  ) {
    setPendingPort({ sourceId, sourceHandle, subRole });
    setPickerCategory(subRole ? "ai" : "all");
    setNextSubView("main");
    setAppCategoryView(null);
    setTriggerSubView("main");
    setNodeSearch("");
    setWorkflowListOpen(false);
    setInspectorOpen(false);
    setNodePicker(true);
  }
  function add(kind: NodeKind, catalogItem?: N8nCatalogItem) {
    const id = "n" + crypto.randomUUID().replaceAll("-", "");
    const fallbackSrc =
      !pendingPort && nodes.length > 0
        ? (nodes.find(
            (n) =>
              n.id === selected &&
              n.data.spec.kind !== "stop" &&
              !n.data.meta?.subRole,
          ) ??
          [...nodes]
            .reverse()
            .find(
              (n) => n.data.spec.kind !== "stop" && !n.data.meta?.subRole,
            ))
        : undefined;
    const effectivePort = pendingPort
      ? pendingPort
      : fallbackSrc
        ? {
            sourceId: fallbackSrc.id,
            sourceHandle:
              fallbackSrc.data.spec.kind === "if"
                ? fallbackSrc.data.meta?.isSwitch
                  ? "branch_1"
                  : "yes"
                : "next",
          }
        : null;
    const srcNode = effectivePort
      ? nodes.find((n) => n.id === effectivePort.sourceId)
      : undefined;
    let position = screenToFlowPosition({
      x: window.innerWidth * 0.44 + (nodes.length % 4) * 32,
      y: window.innerHeight * 0.42 + (nodes.length % 3) * 28,
    });
    if (srcNode && effectivePort) {
      if (effectivePort.subRole === "chat_model") {
        position = { x: srcNode.position.x - 165, y: srcNode.position.y + 185 };
      } else if (effectivePort.subRole === "memory") {
        position = { x: srcNode.position.x + 25, y: srcNode.position.y + 185 };
      } else if (effectivePort.subRole === "tool") {
        position = { x: srcNode.position.x + 215, y: srcNode.position.y + 185 };
      } else if (effectivePort.sourceHandle === "yes" || effectivePort.sourceHandle === "branch_1") {
        position = { x: srcNode.position.x + 300, y: srcNode.position.y - 75 };
      } else if (
        effectivePort.sourceHandle === "no" ||
        effectivePort.sourceHandle === "branch_2" ||
        effectivePort.sourceHandle === "fallback"
      ) {
        position = { x: srcNode.position.x + 300, y: srcNode.position.y + 85 };
      } else {
        position = { x: srcNode.position.x + 300, y: srcNode.position.y };
      }
    }
    const spec: Spec = {
      id,
      kind: catalogItem?.kind ?? kind,
      label: catalogItem?.name ?? kinds[kind][0],
      field: catalogItem?.category === "database" ? "sql_query" : "status",
      value: catalogItem?.defaultAction ?? "new",
      ...position,
    };
    const meta: N8nNodeMeta | undefined = catalogItem
      ? {
          catalogId: catalogItem.id,
          action: catalogItem.defaultAction,
          color: catalogItem.color,
          isAiAgent: catalogItem.isAiAgent,
          isSwitch: catalogItem.isSwitch,
          subRole: effectivePort?.subRole ?? catalogItem.subRole,
          aiModel: catalogItem.category === "ai" ? "gpt-4o" : undefined,
          memoryWindow: catalogItem.subRole === "memory" ? 10 : undefined,
          sessionKey: catalogItem.subRole === "memory" ? "{{ $json.sessionId }}" : undefined,
          dbQuery: catalogItem.category === "database" ? "SELECT * FROM execution_logs ORDER BY created_at DESC LIMIT 20;" : undefined,
          conditionOp: catalogItem.kind === "if" ? "equals" : undefined,
        }
      : undefined;
    setNodes((old) => [...old, { id, type: "task", position, data: { spec, meta } }]);
    if (srcNode && effectivePort && !catalogItem?.subRole && !effectivePort.subRole) {
      const edgeLabel =
        effectivePort.sourceHandle === "next"
          ? ""
          : effectivePort.sourceHandle === "yes"
            ? "True"
            : effectivePort.sourceHandle === "no"
              ? "False"
              : effectivePort.sourceHandle;
      setEdges((es) => [
        ...es,
        {
          id: `${srcNode.id}-${effectivePort.sourceHandle}-${id}`,
          source: srcNode.id,
          sourceHandle: effectivePort.sourceHandle,
          target: id,
          type: "default",
          markerEnd: { type: MarkerType.ArrowClosed, color: "#94a3b8", width: 16, height: 16 },
          style: { stroke: "#94a3b8", strokeWidth: 2 },
          label: edgeLabel,
        },
      ]);
    } else if (srcNode && effectivePort?.subRole) {
      const subRole = effectivePort.subRole;
      setEdges((es) => [
        ...es,
        {
          id: `${id}-${subRole}-${srcNode.id}`,
          source: id,
          sourceHandle: subRole,
          target: srcNode.id,
          targetHandle: effectivePort.sourceHandle,
          type: "default",
          style: { stroke: "#8b5cf6", strokeWidth: 2, strokeDasharray: "5 5" },
        },
      ]);
    }
    setPendingPort(null);
    select(id);
    open("Node");
    setEditorTab("editor");
  }
  const isN8nCanvas = source === "blank";
  const isBlankCanvas = isN8nCanvas && nodes.length === 0 && !saved && editorTab === "editor";
  const visibleWorkflows = library.filter((item) =>
    item.graph.name.toLowerCase().includes(workflowSearch.toLowerCase()),
  );
  const filteredPalette = (category: CatalogCategory) =>
    N8N_CATALOG.filter(
      (item) =>
        item.category === category &&
        (item.name.toLowerCase().includes(paletteSearch.toLowerCase()) ||
          item.subtitle.toLowerCase().includes(paletteSearch.toLowerCase())),
    );
  const needsTriggerFirst = nodes.length === 0 && !pendingPort;
  const filteredPicker = N8N_CATALOG.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(nodeSearch.toLowerCase()) ||
      item.subtitle.toLowerCase().includes(nodeSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (needsTriggerFirst) return item.category === "trigger";
    if (pendingPort?.subRole) return item.subRole === pendingPort.subRole;
    if (pickerCategory === "all") return item.category !== "trigger";
    return item.category === pickerCategory;
  });
  return (
    <div className={`shell ${isN8nCanvas && editorTab === "editor" ? "blank-editor" : ""}`}>
      <header>
        <Button className="editor-back" onClick={onClose} aria-label="Back to home"><ArrowLeft size={16} /></Button>
        <div className="editor-title">
          <input
            aria-label="Workflow name"
            className="name"
            value={name}
            readOnly={readOnly}
            onChange={(e) => setName(e.target.value)}
          />
          <span>{saved ? `Draft · revision ${saved.revision}` : "Draft · unsaved"} · saved just now</span>
        </div>
        <nav className="editor-tabs" aria-label="Workflow views">
          <button className={editorTab === "editor" ? "active" : ""} onClick={() => setEditorTab("editor")}>Editor</button>
          <button className={editorTab === "executions" ? "active" : ""} onClick={() => setEditorTab("executions")}>Executions</button>
          <button className={editorTab === "evaluations" ? "active" : ""} onClick={() => setEditorTab("evaluations")}>Evaluations</button>
        </nav>
        <span className="editor-problems">2 problems</span>
        <div className="editor-header-actions">
          <Button onClick={() => { open("Library"); setInspectorOpen(true); }}>Versions</Button>
          <Button disabled={busy} onClick={() => attempt(simulate)}><TestTube2 size={15} /> Test run</Button>
          <Button
            className="primary"
            disabled={busy || readOnly}
            onClick={() => attempt(test)}
          >
            <Play size={15} />
            {busy ? "Working…" : "Publish"}
          </Button>
        </div>
      </header>
      {editorTab === "executions" ? (
        <div className="editor-subpage">
          <div className="editor-subpage-head">
            <div>
              <h2>Execution & Database Logs</h2>
              <p>Live and recorded workflow runs, step traces, and database audit logs.</p>
            </div>
            <div className="button-group">
              <Button disabled={busy} onClick={() => attempt(simulate)}><TestTube2 size={15} /> Run simulation</Button>
              <Button className="primary" onClick={() => setEditorTab("editor")}>Back to canvas</Button>
            </div>
          </div>
          <div className="editor-logs-grid">
            <div className="content-card">
              <div className="card-heading"><h3>Recent executions ({runs.length})</h3></div>
              {runs.length === 0 && !result ? (
                <p className="p-4">No executions yet. Click &quot;Run simulation&quot; or &quot;Publish&quot; to see logs here.</p>
              ) : (
                <div className="editor-logs-list">
                  {result && (
                    <div className="editor-log-row active">
                      <span className="success-pill">{simulation ? "Simulated" : "Succeeded"}</span>
                      <div>
                        <strong>{name} · Latest run</strong>
                        <small>{result.steps.length} steps executed</small>
                      </div>
                    </div>
                  )}
                  {runs.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className={`editor-log-row ${run?.id === r.id ? "active" : ""}`}
                      onClick={() => {
                        setSimulation(undefined);
                        show(r);
                      }}
                    >
                      <span className="success-pill">Succeeded</span>
                      <div>
                        <strong>{library.find((l) => l.id === r.flow)?.graph.name ?? name} · v{r.revision}</strong>
                        <small>{new Date(r.created).toLocaleString()} · {r.result.steps.length} steps</small>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="content-card">
              <div className="card-heading"><h3>Step & Database Trace</h3></div>
              {result ? (
                <div className="editor-trace-body">
                  {result.steps.map((s) => (
                    <div className="step" key={s.id}>
                      <b>{s.label}</b>
                      <p>{s.message}</p>
                    </div>
                  ))}
                  <h4>Output JSON</h4>
                  <pre>{JSON.stringify(result.output, null, 2)}</pre>
                </div>
              ) : (
                <p className="p-4">Select an execution on the left or run a simulation to inspect database & step logs.</p>
              )}
            </div>
          </div>
        </div>
      ) : editorTab === "evaluations" ? (
        <div className="editor-subpage">
          <div className="editor-subpage-head">
            <div>
              <h2>Workflow Evaluations</h2>
              <p>Test AI Agent prompts, conditional branches, and database outputs against sample inputs.</p>
            </div>
            <div className="button-group">
              <Button className="primary" disabled={busy} onClick={() => attempt(simulate)}><Play size={15} /> Run evaluation</Button>
              <Button onClick={() => setEditorTab("editor")}>Back to canvas</Button>
            </div>
          </div>
          <div className="content-card p-5">
            <h3>Evaluation Dataset</h3>
            <p className="mb-3">Input payload used for evaluating <strong>{name}</strong>:</p>
            <textarea
              aria-label="Evaluation input"
              className="eval-textarea"
              rows={4}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            {result && (
              <div className="mt-4">
                <span className="success-pill">Pass · {result.steps.length} steps verified</span>
                <pre className="mt-3">{JSON.stringify(result.output, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      ) : (
      <div className="gridarea">
        <aside className="node-palette">
          <div className="palette-search">
            <Search size={13} />
            <input
              aria-label="Find a node"
              placeholder="Find a node or app"
              value={paletteSearch}
              onChange={(e) => setPaletteSearch(e.target.value)}
            />
          </div>
          {(
            [
              ["trigger", "Trigger Nodes"],
              ["ai", "Advanced AI"],
              ["app", "Actions in an App"],
              ["data", "Data Transformation"],
              ["flow", "Flow"],
              ["core", "Core"],
              ["human", "Human in the Loop"],
              ["database", "Databases"],
            ] as [CatalogCategory, string][]
          ).map(([cat, title]) => {
            const list = filteredPalette(cat);
            if (!list.length) return null;
            return (
              <div key={cat}>
                <p className="palette-label">{title}</p>
                <div className="palette-items">
                  {list.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => add(item.kind, item)}
                      disabled={readOnly}
                      title={item.subtitle}
                    >
                      <span style={{ color: item.color }}>
                        <AppLogo id={item.id} size={14} />
                      </span>
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </aside>
        <div className="canvas">
          <CanvasActionContext.Provider
            value={{ addFromPort: handleAddFromPort, updateNote, deleteNode }}
          >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodesDraggable={!readOnly}
            nodesConnectable={!readOnly}
            deleteKeyCode={readOnly ? null : "Backspace"}
            nodeTypes={nodeTypes}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeClick={(_, n) => {
              select(n.id);
              if (n.data.meta?.catalogId === "sticky_note") return;
              open("Node");
              setInspectorOpen(true);
              setNodePicker(false);
              setWorkflowListOpen(false);
            }}
            onConnect={(c) =>
              setEdges((es) =>
                addEdge(
                  {
                    ...c,
                    label:
                      c.sourceHandle === "next"
                        ? ""
                        : c.sourceHandle === "yes"
                          ? "True"
                          : c.sourceHandle === "no"
                            ? "False"
                            : c.sourceHandle,
                  },
                  es,
                ),
              )
            }
            fitView
            fitViewOptions={{ padding: 0.35, maxZoom: 0.95 }}
            defaultViewport={{ x: 0, y: 0, zoom: 0.95 }}
            minZoom={0.2}
            maxZoom={1.75}
            defaultEdgeOptions={{
              type: "default",
              markerEnd: { type: MarkerType.ArrowClosed, color: "#94a3b8", width: 16, height: 16 },
              style: { stroke: "#94a3b8", strokeWidth: 2 },
            }}
          >
            <Background color="var(--canvas-dots)" gap={20} />
            <Controls showInteractive={false} />
          </ReactFlow>
          </CanvasActionContext.Provider>
          <div className="n8n-canvas-dock" role="toolbar" aria-label="Canvas tools">
            {!readOnly && (
              <button
                type="button"
                className={`dock-btn ${nodePicker && !nodeSearch ? "active" : ""}`}
                title={nodes.length === 0 ? "Add trigger" : "Add node"}
                aria-label={nodes.length === 0 ? "Add trigger" : "Add node"}
                onClick={() => {
                  setPendingPort(null);
                  setPickerCategory(nodes.length === 0 ? "trigger" : "all");
                  setNextSubView("main");
                  setAppCategoryView(null);
                  setTriggerSubView("main");
                  setNodeSearch("");
                  setNodePicker((prev) => !prev);
                  setWorkflowListOpen(false);
                  setInspectorOpen(false);
                }}
              >
                <Plus size={18} strokeWidth={1.8} />
              </button>
            )}
            <button
              type="button"
              className="dock-btn"
              title="Search nodes & apps"
              aria-label="Search nodes and apps"
              onClick={() => {
                setPendingPort(null);
                setPickerCategory(nodes.length === 0 ? "trigger" : "all");
                setNodePicker(true);
                setWorkflowListOpen(false);
                setInspectorOpen(false);
              }}
            >
              <Search size={18} strokeWidth={1.8} />
            </button>
            {!readOnly && (
              <button
                type="button"
                className="dock-btn"
                title="Add sticky note"
                aria-label="Add sticky note"
                onClick={() => {
                  const id = "n" + crypto.randomUUID().replaceAll("-", "");
                  const position = screenToFlowPosition({
                    x: window.innerWidth * 0.45,
                    y: window.innerHeight * 0.35,
                  });
                  setNodes((old) => [
                    ...old,
                    {
                      id,
                      type: "task",
                      position,
                      data: {
                        spec: {
                          id,
                          kind: "set",
                          label: "Sticky Note",
                          field: "note",
                          value: "Write workflow notes here...",
                          ...position,
                        },
                        meta: {
                          catalogId: "sticky_note",
                          action: "Note",
                          color: "#eab308",
                        },
                      },
                    },
                  ]);
                  select(id);
                }}
              >
                <StickyNote size={18} strokeWidth={1.8} />
              </button>
            )}
            <button
              type="button"
              className={`dock-btn ${workflowListOpen ? "active" : ""}`}
              title={`Workflows (${library.length})`}
              aria-label="Open workflow list"
              aria-expanded={workflowListOpen}
              onClick={() => {
                setWorkflowListOpen((prev) => !prev);
                setNodePicker(false);
                setInspectorOpen(false);
              }}
            >
              <PanelRight size={18} strokeWidth={1.8} />
            </button>
            <button
              type="button"
              className={`dock-btn ${inspectorOpen && panel === "Draft" ? "active" : ""}`}
              title="AI Assistant"
              aria-label="Open AI Assistant"
              onClick={() => {
                open("Draft");
                setInspectorOpen((prev) => (panel === "Draft" ? !prev : true));
                setNodePicker(false);
                setWorkflowListOpen(false);
              }}
            >
              <Sparkles size={18} strokeWidth={1.8} />
            </button>
          </div>
          {!isBlankCanvas && (
            <button
              type="button"
              className="canvas-execute-pill"
              disabled={busy}
              onClick={() => attempt(simulate)}
            >
              <Play size={14} />
              <span>{busy ? "Executing…" : "Execute"}</span>
            </button>
          )}
          {isBlankCanvas && (
            <div className="blank-center-actions">
              <button
                type="button"
                className="blank-choice-card"
                onClick={() => {
                  setPendingPort(null);
                  setPickerCategory("trigger");
                  setTriggerSubView("main");
                  setNodeSearch("");
                  setWorkflowListOpen(false);
                  setNodePicker(true);
                }}
              >
                <span><Plus size={36} strokeWidth={1.6} /></span>
                <strong>Add first step...</strong>
              </button>
              <span className="blank-choice-or">or</span>
              <button
                type="button"
                className="blank-choice-card"
                onClick={() => {
                  if (onOpenAi) {
                    onOpenAi();
                  } else {
                    open("Draft");
                    setInspectorOpen(true);
                  }
                }}
              >
                <span><Sparkles size={32} strokeWidth={1.6} /></span>
                <strong>Build with AI</strong>
              </button>
            </div>
          )}
        </div>
        {workflowListOpen && (
          <aside className="blank-node-picker canvas-workflow-drawer" aria-label="Workflow list">
            <div className="blank-node-picker-head">
              <div><small>WORKFLOW LIST</small><h2>Saved workflows</h2></div>
              <button aria-label="Close workflow list" onClick={() => setWorkflowListOpen(false)}>×</button>
            </div>
            <div className="blank-node-search"><Search size={15} /><input autoFocus value={workflowSearch} onChange={(e) => setWorkflowSearch(e.target.value)} placeholder="Search workflows" /></div>
            {!readOnly && (
              <div className="canvas-workflow-actions">
                <Button size="sm" className="primary" onClick={() => { load(blank); setWorkflowListOpen(false); }}>
                  <Plus size={14} /> New blank
                </Button>
                <Button size="sm" disabled={busy} onClick={() => importFile.current?.click()}>
                  <FileJson size={14} /> Import JSON
                </Button>
                <input
                  ref={importFile}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(event) => {
                    const selectedFile = event.target.files?.[0];
                    if (selectedFile) {
                      void attempt(async () => {
                        const imported = JSON.parse(await selectedFile.text()) as Graph;
                        const created = await request<Saved>("/flows", imported);
                        refresh();
                        load(created.graph, created);
                        setWorkflowListOpen(false);
                      });
                    }
                    event.target.value = "";
                  }}
                />
              </div>
            )}
            <p className="palette-label">{visibleWorkflows.length} workflow{visibleWorkflows.length === 1 ? "" : "s"}</p>
            {error && <p role="alert">{error}</p>}
            <div className="canvas-workflow-items">
              {visibleWorkflows.length ? visibleWorkflows.map((item) => (
                <div
                  key={item.id}
                  className={`canvas-workflow-item ${saved?.id === item.id ? "active" : ""}`}
                >
                  <button
                    type="button"
                    className="canvas-workflow-open"
                    onClick={() => {
                      load(item.graph, item);
                      setWorkflowListOpen(false);
                    }}
                  >
                    <span><Workflow size={16} /></span>
                    <div>
                      <strong>{item.graph.name}</strong>
                      <small>{item.graph.nodes.length} steps · v{item.revision}</small>
                    </div>
                  </button>
                  {!readOnly && (
                    <div className="canvas-workflow-item-actions">
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Duplicate ${item.graph.name}`}
                        title="Duplicate"
                        onClick={() => void attempt(async () => {
                          await request(`/flows/${item.id}/duplicate`, {});
                          refresh();
                        })}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Archive ${item.graph.name}`}
                        title="Archive"
                        onClick={() => {
                          if (confirm(`Archive "${item.graph.name}"? Its execution history will remain available.`)) {
                            void attempt(async () => {
                              await request(`/flows/${item.id}`, undefined, "DELETE");
                              if (saved?.id === item.id) load(blank);
                              refresh();
                            });
                          }
                        }}
                      >
                        <Archive size={14} />
                      </button>
                    </div>
                  )}
                </div>
              )) : (
                <div className="canvas-workflow-empty">
                  <p>{workflowSearch ? "No matching workflows." : "No saved workflows yet."}</p>
                  {!workflowSearch && (
                    <Button size="sm" onClick={() => { load(sample); setWorkflowListOpen(false); }}>
                      Open lead example
                    </Button>
                  )}
                </div>
              )}
            </div>
          </aside>
        )}
        {nodePicker && (
          <aside className="blank-node-picker" aria-label="Add node or app">
            <div className="blank-node-picker-head">
              <div>
                {needsTriggerFirst ? (
                  <>
                    <h2>What triggers this workflow?</h2>
                    <p className="picker-subtitle">A trigger is a step that starts your workflow</p>
                  </>
                ) : (
                  <>
                    <small>
                      {pendingPort?.subRole
                        ? `CONNECT ${pendingPort.subRole.replace("_", " ").toUpperCase()}`
                        : "ADD NEXT NODE OR APP"}
                    </small>
                    <h2>
                      {pendingPort?.subRole
                        ? `Choose ${pendingPort.subRole.replace("_", " ")}`
                        : "What happens next?"}
                    </h2>
                  </>
                )}
              </div>
              <button aria-label="Close node chooser" onClick={() => { setNodePicker(false); setPendingPort(null); setTriggerSubView("main"); setNextSubView("main"); }}>×</button>
            </div>
            <div className="blank-node-search trigger-search-box">
              <Search size={15} />
              <input
                autoFocus
                value={nodeSearch}
                onChange={(e) => setNodeSearch(e.target.value)}
                placeholder="Search nodes..."
              />
            </div>
            {(needsTriggerFirst || pickerCategory === "trigger" || nextSubView === "trigger") && !nodeSearch ? (
              triggerSubView === "main" ? (
                <div className="trigger-clean-list">
                  {[
                    {
                      title: "On a schedule",
                      desc: "Runs the flow every day, hour, or custom interval",
                      icon: <Clock size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        const item = findCatalogItem("schedule");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "On app event",
                      desc: "Runs the flow when something happens in an app like Telegram, Notion or Airtable",
                      icon: <Radio size={20} strokeWidth={1.6} />,
                      arrow: true,
                      onClick: () => setTriggerSubView("app"),
                    },
                    {
                      title: "Trigger manually",
                      desc: "Runs the flow on clicking a button in n8n. Good for getting started quickly",
                      icon: <MousePointerClick size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        const item = findCatalogItem("manual");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "On webhook call",
                      desc: "Runs the flow on receiving an HTTP request",
                      icon: <Cable size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        const item = findCatalogItem("webhook");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "On form submission",
                      desc: "Generate webforms in n8n and pass their responses to the workflow",
                      icon: <ListChecks size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        const item = findCatalogItem("form_trigger");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "When executed by another workflow",
                      desc: "Runs the flow when called by the Execute Workflow node from a different workflow",
                      icon: <LogIn size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        const item = findCatalogItem("subworkflow_trigger");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "On chat message",
                      desc: "Runs the flow when a user sends a chat message. For use with AI nodes",
                      icon: <AppLogo id="chat_trigger" size={20} />,
                      onClick: () => {
                        const item = findCatalogItem("chat_trigger");
                        if (item) add(item.kind, item);
                        setNodePicker(false);
                      },
                    },
                    {
                      title: "When running evaluation",
                      desc: "Run a dataset through your workflow to test performance",
                      icon: <CheckCheck size={20} strokeWidth={1.6} />,
                      onClick: () => {
                        setNodePicker(false);
                        setEditorTab("evaluations");
                      },
                    },
                    {
                      title: "Other ways...",
                      desc: "Runs the flow on workflow errors, file changes, etc.",
                      icon: <FolderOpen size={20} strokeWidth={1.6} />,
                      arrow: true,
                      onClick: () => setTriggerSubView("other"),
                    },
                  ].map((row) => (
                    <button key={row.title} type="button" className="trigger-clean-row" onClick={row.onClick}>
                      <span className="trigger-clean-icon">{row.icon}</span>
                      <div className="trigger-clean-copy">
                        <strong>{row.title}</strong>
                        <small>{row.desc}</small>
                      </div>
                      {row.arrow && <ArrowRight size={16} className="trigger-clean-arrow" />}
                    </button>
                  ))}
                </div>
              ) : (
                <div>
                  <button
                    type="button"
                    className="trigger-back-link"
                    onClick={() => setTriggerSubView("main")}
                  >
                    <ArrowLeft size={14} /> Back to triggers
                  </button>
                  {(triggerSubView === "app"
                    ? (["B. Application Triggers"] as const)
                    : (["A. Core Triggers", "C. Custom Triggers"] as const)
                  ).map((group) => {
                    const groupItems = filteredPicker.filter(
                      (item) =>
                        item.triggerGroup === group &&
                        (triggerSubView !== "other" ||
                          !["manual", "schedule", "webhook", "form_trigger", "chat_trigger", "subworkflow_trigger"].includes(item.id)),
                    );
                    if (!groupItems.length) return null;
                    return (
                      <div key={group}>
                        <p className="palette-label">{group}</p>
                        <div className="blank-node-options">
                          {groupItems.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                add(item.kind, item);
                                setNodePicker(false);
                                setNodeSearch("");
                                setTriggerSubView("main");
                              }}
                            >
                              <span style={{ color: item.color }}>
                                <AppLogo id={item.id} size={20} />
                              </span>
                              <div>
                                <strong>{item.name}</strong>
                                <small>{item.subtitle}</small>
                              </div>
                              <ArrowRight size={15} />
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : !needsTriggerFirst && !pendingPort?.subRole && !nodeSearch && nextSubView === "main" ? (
              <div className="trigger-clean-list">
                {[
                  {
                    cat: "ai" as CatalogCategory,
                    title: "AI",
                    desc: "Build autonomous agents, summarize or search documents, etc.",
                    icon: <Bot size={20} strokeWidth={1.6} />,
                  },
                  {
                    cat: "app" as CatalogCategory,
                    title: "Action in an app",
                    desc: "Do something in an app or service like Google Sheets, Telegram or Notion",
                    icon: <Globe size={20} strokeWidth={1.6} />,
                  },
                  {
                    cat: "data" as CatalogCategory,
                    title: "Data transformation",
                    desc: "Manipulate, filter or convert data",
                    icon: <PenLine size={20} strokeWidth={1.6} />,
                  },
                  {
                    cat: "flow" as CatalogCategory,
                    title: "Flow",
                    desc: "Branch, merge or loop the flow, etc.",
                    icon: <Repeat size={20} strokeWidth={1.6} />,
                  },
                  {
                    cat: "core" as CatalogCategory,
                    title: "Core",
                    desc: "Run code, make HTTP requests, set webhooks, etc.",
                    icon: <Briefcase size={20} strokeWidth={1.6} />,
                  },
                  {
                    cat: "human" as CatalogCategory,
                    title: "Human review",
                    desc: "Request approval via services like Slack and Telegram before making tool calls",
                    icon: <UserCheck size={20} strokeWidth={1.6} />,
                  },
                ].map((row) => (
                  <button
                    key={row.cat}
                    type="button"
                    className="trigger-clean-row"
                    onClick={() => setNextSubView(row.cat)}
                  >
                    <span className="trigger-clean-icon">{row.icon}</span>
                    <div className="trigger-clean-copy">
                      <strong>{row.title}</strong>
                      <small>{row.desc}</small>
                    </div>
                    <ArrowRight size={16} className="trigger-clean-arrow" />
                  </button>
                ))}
                <div className="picker-divider" />
                <button
                  type="button"
                  className="trigger-clean-row"
                  onClick={() => {
                    setTriggerSubView("main");
                    setNextSubView("trigger");
                  }}
                >
                  <span className="trigger-clean-icon"><Zap size={20} strokeWidth={1.6} /></span>
                  <div className="trigger-clean-copy">
                    <strong>Add another trigger</strong>
                    <small>Triggers start your workflow. Workflows can have multiple triggers.</small>
                  </div>
                  <ArrowRight size={16} className="trigger-clean-arrow" />
                </button>
              </div>
            ) : (
              <div>
                {!needsTriggerFirst && !pendingPort?.subRole && !nodeSearch && nextSubView !== "main" && (
                  <button
                    type="button"
                    className="trigger-back-link"
                    onClick={() => setNextSubView("main")}
                  >
                    <ArrowLeft size={14} /> Back
                  </button>
                )}
                {nextSubView === "ai" && !nodeSearch && !pendingPort?.subRole ? (
                  (
                    [
                      "1. AI Agents",
                      "2. AI Chains",
                      "3. AI Information Processing",
                      "4. Language Models (LLMs)",
                      "5. Memory",
                      "6. Vector Stores",
                      "7. Embeddings",
                      "8. Document Loaders",
                      "9. Text Splitters",
                      "10. Retrievers",
                      "11. Output Parsers",
                      "12. AI Tools",
                    ] as const
                  ).map((group) => {
                    const groupItems = N8N_CATALOG.filter((item) => item.aiGroup === group);
                    if (!groupItems.length) return null;
                    return (
                      <div key={group}>
                        <p className="palette-label">{group}</p>
                        <div className="blank-node-options">
                          {groupItems.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                add(item.kind, item);
                                setNodePicker(false);
                                setNodeSearch("");
                                setTriggerSubView("main");
                                setNextSubView("main");
                              }}
                            >
                              <span style={{ color: item.color }}>
                                <AppLogo id={item.id} size={20} />
                              </span>
                              <div>
                                <strong>{item.name}</strong>
                                <small>{item.subtitle}</small>
                              </div>
                              <ArrowRight size={15} />
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                ) : nextSubView === "app" && !nodeSearch && !pendingPort?.subRole ? (
                  appCategoryView ? (
                    <div>
                      <button
                        type="button"
                        className="trigger-back-link"
                        onClick={() => setAppCategoryView(null)}
                      >
                        <ArrowLeft size={14} /> Back to app categories
                      </button>
                      <div className="blank-node-options">
                        {APP_MASTER_GROUPS.find((g) => g.id === appCategoryView)?.apps.map((appItem) => (
                          <button
                            key={`${appCategoryView}-${appItem.id}`}
                            onClick={() => {
                              const existing = findCatalogItem(appItem.id);
                              const item: N8nCatalogItem = existing ?? {
                                id: appItem.id,
                                name: appItem.name,
                                subtitle: `Actions in ${appItem.name}`,
                                category: "app",
                                kind: appItem.kind ?? "notify",
                                color: appItem.color ?? "#4f46e5",
                                actions: ["Create", "Get", "Get Many", "Update", "Delete"],
                                defaultAction: "Get",
                              };
                              add(item.kind, item);
                              setNodePicker(false);
                              setNodeSearch("");
                              setTriggerSubView("main");
                              setNextSubView("main");
                              setAppCategoryView(null);
                            }}
                          >
                            <span style={{ color: appItem.color }}>
                              <AppLogo id={appItem.id} size={20} />
                            </span>
                            <div>
                              <strong>{appItem.name}</strong>
                              <small>Actions in {appItem.name}</small>
                            </div>
                            <ArrowRight size={15} />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="trigger-clean-list">
                      {APP_MASTER_GROUPS.map((grp) => (
                        <button
                          key={grp.id}
                          type="button"
                          className="trigger-clean-row"
                          onClick={() => setAppCategoryView(grp.id)}
                        >
                          <span className="trigger-clean-icon" style={{ color: grp.color }}>
                            <Globe size={18} strokeWidth={1.7} />
                          </span>
                          <div className="trigger-clean-copy">
                            <strong>{grp.title}</strong>
                            <small>{grp.subtitle}</small>
                          </div>
                          <ArrowRight size={16} className="trigger-clean-arrow" />
                        </button>
                      ))}
                    </div>
                  )
                ) : nextSubView === "data" && !nodeSearch && !pendingPort?.subRole ? (
                  (
                    [
                      "1. Edit / Create Data",
                      "2. Filter / Select Data",
                      "5. Split / Iterate Data",
                      "6. Sort / Group",
                      "7. Date & Time",
                      "8. File Conversion",
                      "9. Text / Markup Processing",
                      "10. Structured Data Processing",
                      "11. Encoding / Compression / Security",
                    ] as const
                  ).map((group) => {
                    const groupItems = N8N_CATALOG.filter((item) => item.dataGroup === group);
                    if (!groupItems.length) return null;
                    return (
                      <div key={group}>
                        <p className="palette-label">{group}</p>
                        <div className="blank-node-options">
                          {groupItems.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                add(item.kind, item);
                                setNodePicker(false);
                                setNodeSearch("");
                                setTriggerSubView("main");
                                setNextSubView("main");
                              }}
                            >
                              <span style={{ color: item.color }}>
                                <AppLogo id={item.id} size={20} />
                              </span>
                              <div>
                                <strong>{item.name}</strong>
                                <small>{item.subtitle}</small>
                              </div>
                              <ArrowRight size={15} />
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                ) : nextSubView === "core" && !nodeSearch && !pendingPort?.subRole ? (
                  <div className="blank-node-options">
                    {[
                      "manual",
                      "schedule",
                      "core_webhook",
                      "code",
                      "set",
                      "filter",
                      "limit",
                      "remove_duplicates",
                      "compare_datasets",
                      "execute_command",
                      "http_request",
                      "respond_webhook",
                      "wait",
                      "stop_error",
                      "no_op",
                      "execution_data",
                      "error_trigger",
                    ]
                      .map((cid) => findCatalogItem(cid))
                      .filter((item): item is N8nCatalogItem => Boolean(item))
                      .map((item) => (
                        <button
                          key={`core-${item.id}`}
                          onClick={() => {
                            add(item.kind, item);
                            setNodePicker(false);
                            setNodeSearch("");
                            setTriggerSubView("main");
                            setNextSubView("main");
                          }}
                        >
                          <span style={{ color: item.color }}>
                            <AppLogo id={item.id} size={20} />
                          </span>
                          <div>
                            <strong>{item.name}</strong>
                            <small>{item.subtitle}</small>
                          </div>
                          <ArrowRight size={15} />
                        </button>
                      ))}
                  </div>
                ) : (
                  <div className="blank-node-options">
                    {(nodeSearch || pendingPort?.subRole
                      ? [
                          ...filteredPicker,
                          ...(nodeSearch && !pendingPort?.subRole
                            ? APP_MASTER_GROUPS.flatMap((g) => g.apps)
                                .filter(
                                  (a, idx, arr) =>
                                    a.name.toLowerCase().includes(nodeSearch.toLowerCase()) &&
                                    !filteredPicker.some((fp) => fp.id === a.id) &&
                                    arr.findIndex((x) => x.id === a.id) === idx,
                                )
                                .slice(0, 20)
                                .map(
                                  (a): N8nCatalogItem => ({
                                    id: a.id,
                                    name: a.name,
                                    subtitle: `Actions in ${a.name}`,
                                    category: "app",
                                    kind: a.kind ?? "notify",
                                    color: a.color ?? "#4f46e5",
                                    actions: ["Create", "Get", "Get Many", "Update", "Delete"],
                                    defaultAction: "Get",
                                  }),
                                )
                            : []),
                        ]
                      : N8N_CATALOG.filter((item) => item.category === nextSubView)
                    ).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          add(item.kind, item);
                          setNodePicker(false);
                          setNodeSearch("");
                          setTriggerSubView("main");
                          setNextSubView("main");
                          setAppCategoryView(null);
                        }}
                      >
                        <span style={{ color: item.color }}>
                          <AppLogo id={item.id} size={20} />
                        </span>
                        <div>
                          <strong>{item.name}</strong>
                          <small>{item.subtitle}</small>
                        </div>
                        <ArrowRight size={15} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {filteredPicker.length === 0 && (
              <p className="p-3">No matching nodes or apps found.</p>
            )}
          </aside>
        )}
        {isN8nCanvas && inspectorOpen && (
          <div
            className="n8n-ndv-backdrop"
            onClick={() => setInspectorOpen(false)}
          >
            <div
              className="n8n-ndv-modal"
              role="dialog"
              aria-modal="true"
              aria-label={node ? `${node.label} details` : "Node details"}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="n8n-ndv-topbar">
                <button
                  type="button"
                  className="n8n-ndv-back"
                  onClick={() => setInspectorOpen(false)}
                >
                  <ArrowLeft size={15} /> Back to canvas
                </button>
                <div className="n8n-ndv-title">
                  {node && (
                    <span
                      className="n8n-ndv-icon"
                      style={nodeMeta?.color ? { color: nodeMeta.color } : undefined}
                    >
                      {nodeMeta?.catalogId ? (
                        <AppLogo id={nodeMeta.catalogId} size={18} />
                      ) : (
                        <DefaultLogoForKind kind={node.kind} size={18} />
                      )}
                    </span>
                  )}
                  <strong>{node?.label ?? "Node"}</strong>
                  <small>
                    {nodeMeta?.catalogId
                      ? findCatalogItem(nodeMeta.catalogId)?.name
                      : node
                        ? kinds[node.kind][0]
                        : ""}
                  </small>
                </div>
                <div className="n8n-ndv-actions">
                  <Button
                    size="sm"
                    className="primary"
                    disabled={busy}
                    onClick={() => attempt(simulate)}
                  >
                    <Play size={13} /> {busy ? "Running…" : "Execute step"}
                  </Button>
                  <button
                    type="button"
                    className="n8n-ndv-close"
                    aria-label="Close"
                    onClick={() => setInspectorOpen(false)}
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className="n8n-ndv-columns">
                <section className="n8n-ndv-pane">
                  <div className="n8n-ndv-pane-head">
                    <span>INPUT</span>
                    <small>JSON</small>
                  </div>
                  <div className="n8n-ndv-pane-body">
                    <label className="ndv-field-label">
                      Trigger / Input Payload
                      <textarea
                        aria-label="Test input"
                        rows={8}
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                      />
                    </label>
                    <p className="ndv-hint">
                      Edit the incoming JSON payload and click <strong>Execute step</strong> to test.
                    </p>
                  </div>
                </section>

                <section className="n8n-ndv-pane n8n-ndv-center">
                  <div className="n8n-ndv-pane-head">
                    <div className="ndv-tabs">
                      <button
                        type="button"
                        className={panel === "Node" || panel === "Parameters" ? "active" : ""}
                        onClick={() => open("Node")}
                      >
                        Parameters
                      </button>
                      <button
                        type="button"
                        className={panel === "Logs" ? "active" : ""}
                        onClick={() => open("Logs")}
                      >
                        Settings &amp; Logs
                      </button>
                    </div>
                  </div>
                  <div className="n8n-ndv-pane-body">
                    {error && <p role="alert">{error}</p>}
                    {message && (
                      <p className="ok" role="status">
                        {message}
                      </p>
                    )}
                    {panel === "Logs" ? (
                      <div className="ndv-form">
                        <label className="ndv-toggle">
                          <input
                            type="checkbox"
                            checked={Boolean(nodeMeta?.alwaysOutputData)}
                            disabled={readOnly}
                            onChange={(e) => patchMeta({ alwaysOutputData: e.target.checked })}
                          />
                          <span>Always Output Data</span>
                        </label>
                        <label className="ndv-toggle">
                          <input
                            type="checkbox"
                            checked={Boolean(nodeMeta?.executeOnce)}
                            disabled={readOnly}
                            onChange={(e) => patchMeta({ executeOnce: e.target.checked })}
                          />
                          <span>Execute Once</span>
                        </label>
                        <label className="ndv-toggle">
                          <input
                            type="checkbox"
                            checked={Boolean(nodeMeta?.retryOnFail)}
                            disabled={readOnly}
                            onChange={(e) => patchMeta({ retryOnFail: e.target.checked })}
                          />
                          <span>Retry On Fail</span>
                        </label>
                        <label className="ndv-toggle">
                          <input
                            type="checkbox"
                            checked={Boolean(nodeMeta?.continueOnFail)}
                            disabled={readOnly}
                            onChange={(e) => patchMeta({ continueOnFail: e.target.checked })}
                          />
                          <span>Continue On Fail</span>
                        </label>
                        <label>
                          Notes
                          <textarea
                            rows={2}
                            value={nodeMeta?.notes || ""}
                            placeholder="Add a note for this node..."
                            readOnly={readOnly}
                            onChange={(e) => patchMeta({ notes: e.target.value })}
                          />
                        </label>
                        <h3 style={{ marginTop: 8, fontSize: 13 }}>Step Execution Logs</h3>
                        {result ? (
                          result.steps.map((s) => (
                            <div className="step" key={s.id}>
                              <b>{s.label}</b>
                              <p>{s.message}</p>
                            </div>
                          ))
                        ) : (
                          <p className="ndv-hint">Execute the step to view execution logs.</p>
                        )}
                      </div>
                    ) : node ? (
                      <div className="ndv-form">
                        <label>
                          Node Name
                          <input
                            value={node.label}
                            readOnly={readOnly}
                            onChange={(e) => patch({ label: e.target.value })}
                          />
                        </label>
                        {nodeMeta?.catalogId && (findCatalogItem(nodeMeta.catalogId)?.category === "app" || APP_MASTER_GROUPS.some((g) => g.apps.some((a) => a.id === nodeMeta.catalogId))) && (
                          <>
                            <label>
                              Credential to connect with
                              <input
                                value={nodeMeta.credential || `${node.label} account`}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ credential: e.target.value })}
                              />
                            </label>
                            <label>
                              Resource
                              <select
                                value={
                                  nodeMeta.repoName ||
                                  (nodeMeta.catalogId === "gmail"
                                    ? "Message"
                                    : nodeMeta.catalogId === "github"
                                      ? "Issue"
                                      : "Record")
                                }
                                disabled={readOnly}
                                onChange={(e) => {
                                  const res = e.target.value;
                                  const ops =
                                    nodeMeta.catalogId === "gmail"
                                      ? GMAIL_RESOURCES[res]
                                      : nodeMeta.catalogId === "github"
                                        ? GITHUB_RESOURCES[res]
                                        : undefined;
                                  patchMeta({ repoName: res, action: ops?.[0] ?? nodeMeta.action });
                                }}
                              >
                                {(nodeMeta.catalogId === "gmail"
                                  ? Object.keys(GMAIL_RESOURCES)
                                  : nodeMeta.catalogId === "github"
                                    ? Object.keys(GITHUB_RESOURCES)
                                    : ["Message", "User", "File", "Record", "Other"]
                                ).map((res) => (
                                  <option key={res} value={res}>{res}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Operation
                              <select
                                value={nodeMeta.action || ""}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ action: e.target.value })}
                              >
                                {(nodeMeta.catalogId === "gmail"
                                  ? GMAIL_RESOURCES[nodeMeta.repoName || "Message"] ?? []
                                  : nodeMeta.catalogId === "github"
                                    ? GITHUB_RESOURCES[nodeMeta.repoName || "Issue"] ?? []
                                    : ["Create", "Get", "Get Many", "Update", "Delete", "Send", "Search", "Archive"]
                                ).map((op) => (
                                  <option key={op} value={op}>{op}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {nodeMeta?.catalogId &&
                          findCatalogItem(nodeMeta.catalogId)?.category !== "app" &&
                          findCatalogItem(nodeMeta.catalogId)?.actions && (
                          <label>
                            Operation / Action
                            <select
                              value={nodeMeta.action || ""}
                              disabled={readOnly}
                              onChange={(e) => patchMeta({ action: e.target.value })}
                            >
                              {findCatalogItem(nodeMeta.catalogId)?.actions?.map((act) => (
                                <option key={act} value={act}>{act}</option>
                              ))}
                            </select>
                          </label>
                        )}
                        {(nodeMeta?.catalogId === "schedule" || nodeMeta?.catalogId === "schedule_based_trigger") && (
                          <>
                            <label>
                              Trigger Interval
                              <select
                                value={nodeMeta?.scheduleRule || "Hours"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ scheduleRule: e.target.value })}
                              >
                                {["Seconds", "Minutes", "Hours", "Days", "Weeks", "Months", "Custom (Cron)"].map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Timezone
                              <input
                                value={nodeMeta?.timezone || "Asia/Kolkata"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ timezone: e.target.value })}
                              />
                            </label>
                          </>
                        )}
                        {["webhook", "webhook_trigger", "custom_webhook", "core_webhook"].includes(nodeMeta?.catalogId || "") && (
                          <>
                            <label>
                              HTTP Method
                              <select
                                value={nodeMeta?.httpMethod || "POST"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ httpMethod: e.target.value })}
                              >
                                {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((m) => (
                                  <option key={m} value={m}>{m}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Path
                              <input
                                value={nodeMeta?.webhookPath || "/hook/lead-triage"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ webhookPath: e.target.value })}
                              />
                            </label>
                            <label>
                              Authentication
                              <select
                                value={nodeMeta?.authType || "None"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ authType: e.target.value })}
                              >
                                {["None", "Basic Auth", "Header Auth", "JWT Auth"].map((a) => (
                                  <option key={a} value={a}>{a}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              Respond
                              <select
                                value={nodeMeta?.respondMode || "Immediately"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ respondMode: e.target.value })}
                              >
                                {["Immediately", "When Last Node Finishes", "Using Respond to Webhook Node"].map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {nodeMeta?.catalogId === "form_trigger" && (
                          <>
                            <label>
                              Form Title
                              <input
                                value={nodeMeta?.formTitle || "Submit Request"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ formTitle: e.target.value })}
                              />
                            </label>
                            <label>
                              Form Path
                              <input
                                value={nodeMeta?.webhookPath || "/form/intake"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ webhookPath: e.target.value })}
                              />
                            </label>
                          </>
                        )}
                        {nodeMeta?.catalogId === "chat_trigger" && (
                          <label>
                            Chat Interface
                            <select
                              value={nodeMeta?.chatMode || "Embedded Chat"}
                              disabled={readOnly}
                              onChange={(e) => patchMeta({ chatMode: e.target.value })}
                            >
                              <option value="Public Chat">Public Chat</option>
                              <option value="Embedded Chat">Embedded Chat</option>
                            </select>
                          </label>
                        )}
                        {nodeMeta?.catalogId === "email_trigger" && (
                          <label>
                            IMAP Mailbox
                            <input
                              value={nodeMeta?.imapMailbox || "INBOX"}
                              readOnly={readOnly}
                              onChange={(e) => patchMeta({ imapMailbox: e.target.value })}
                            />
                          </label>
                        )}
                        {nodeMeta?.catalogId === "mqtt_trigger" && (
                          <>
                            <label>
                              MQTT Topic
                              <input
                                value={nodeMeta?.mqttTopic || "sensors/+/events"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ mqttTopic: e.target.value })}
                              />
                            </label>
                            <label>
                              QoS
                              <select
                                value={nodeMeta?.mqttQos || "1"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ mqttQos: e.target.value })}
                              >
                                <option value="0">0 · At most once</option>
                                <option value="1">1 · At least once</option>
                                <option value="2">2 · Exactly once</option>
                              </select>
                            </label>
                          </>
                        )}
                        {findCatalogItem(nodeMeta?.catalogId)?.triggerGroup === "B. Application Triggers" && (
                          <>
                            <label>
                              Owner / Account
                              <input
                                value={nodeMeta?.repoOwner || "acme-org"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ repoOwner: e.target.value })}
                              />
                            </label>
                            <label>
                              Resource / Repository
                              <input
                                value={nodeMeta?.repoName || "workflow-engine"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ repoName: e.target.value })}
                              />
                            </label>
                            <label>
                              Trigger Event
                              <select
                                value={nodeMeta?.triggerEvent || "Issues"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ triggerEvent: e.target.value })}
                              >
                                {["Push", "Pull Request", "Issues", "Release", "Star", "Fork", "Message Created"].map((ev) => (
                                  <option key={ev} value={ev}>{ev}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {(nodeMeta?.isAiAgent || findCatalogItem(nodeMeta?.catalogId)?.category === "ai") && !nodeMeta?.subRole && (
                          <>
                            <label>
                              AI Model
                              <select
                                value={nodeMeta?.aiModel || "gpt-4o"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ aiModel: e.target.value })}
                              >
                                <option value="gpt-4o">OpenAI GPT-4o</option>
                                <option value="claude-3.7-sonnet">Anthropic Claude 3.7 Sonnet</option>
                                <option value="gemini-2.5-pro">Google Gemini 2.5 Pro</option>
                              </select>
                            </label>
                            <label>
                              System Prompt
                              <textarea
                                rows={3}
                                value={nodeMeta?.systemPrompt || "You are a helpful automation agent."}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ systemPrompt: e.target.value })}
                              />
                            </label>
                          </>
                        )}
                        {nodeMeta?.subRole === "memory" && (
                          <>
                            <label>
                              Session ID Key
                              <input
                                value={nodeMeta?.sessionKey || "{{ $json.sessionId }}"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ sessionKey: e.target.value })}
                              />
                            </label>
                            <label>
                              Context Window Length
                              <input
                                type="number"
                                min={1}
                                max={100}
                                value={nodeMeta?.memoryWindow ?? 10}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ memoryWindow: Number(e.target.value) })}
                              />
                            </label>
                          </>
                        )}
                        {findCatalogItem(nodeMeta?.catalogId)?.category === "human" && (
                          <>
                            <label>
                              Assigned Approver
                              <input
                                value={nodeMeta?.repoOwner || "ops-lead@acme.com"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ repoOwner: e.target.value })}
                              />
                            </label>
                            <label>
                              Timeout / Expiry
                              <select
                                value={nodeMeta?.timezone || "24 hours"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ timezone: e.target.value })}
                              >
                                {["1 hour", "4 hours", "24 hours", "3 days", "7 days"].map((t) => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              On Timeout
                              <select
                                value={nodeMeta?.respondMode || "Escalate to backup approver"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ respondMode: e.target.value })}
                              >
                                {["Escalate to backup approver", "Reject on timeout", "Cancel on timeout"].map((p) => (
                                  <option key={p} value={p}>{p}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {findCatalogItem(nodeMeta?.catalogId)?.category === "database" && (
                          <label>
                            SQL / Query
                            <textarea
                              rows={3}
                              value={nodeMeta?.dbQuery || "SELECT * FROM execution_logs LIMIT 20;"}
                              readOnly={readOnly}
                              onChange={(e) => patchMeta({ dbQuery: e.target.value })}
                            />
                          </label>
                        )}
                        {nodeMeta?.catalogId === "http_request" && (
                          <>
                            <label>
                              Method
                              <select
                                value={nodeMeta?.httpMethod || "GET"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ httpMethod: e.target.value })}
                              >
                                {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((m) => (
                                  <option key={m} value={m}>{m}</option>
                                ))}
                              </select>
                            </label>
                            <label>
                              URL
                              <input
                                value={nodeMeta?.webhookPath || "https://api.example.com/v1/resource"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ webhookPath: e.target.value })}
                              />
                            </label>
                            <label>
                              Authentication
                              <select
                                value={nodeMeta?.authType || "None"}
                                disabled={readOnly}
                                onChange={(e) => patchMeta({ authType: e.target.value })}
                              >
                                {["None", "Bearer Token", "Basic Auth", "Header Auth", "OAuth2"].map((a) => (
                                  <option key={a} value={a}>{a}</option>
                                ))}
                              </select>
                            </label>
                          </>
                        )}
                        {nodeMeta?.catalogId === "code" && (
                          <>
                            <label>
                              Code ({nodeMeta?.action || "JavaScript"})
                              <textarea
                                rows={5}
                                value={nodeMeta?.dbQuery || "// Loop over input items and return transformed items\nreturn $input.all();"}
                                readOnly={readOnly}
                                onChange={(e) => patchMeta({ dbQuery: e.target.value })}
                              />
                            </label>
                          </>
                        )}
                        {nodeMeta?.catalogId === "execute_command" && (
                          <label>
                            Command
                            <input
                              value={nodeMeta?.dbQuery || "echo 'Workflow step executed'"}
                              readOnly={readOnly}
                              onChange={(e) => patchMeta({ dbQuery: e.target.value })}
                            />
                          </label>
                        )}
                        {nodeMeta?.catalogId === "respond_webhook" && (
                          <label>
                            Response Code
                            <select
                              value={nodeMeta?.mqttQos || "200"}
                              disabled={readOnly}
                              onChange={(e) => patchMeta({ mqttQos: e.target.value })}
                            >
                              {["200", "201", "202", "204", "400", "404", "500"].map((code) => (
                                <option key={code} value={code}>{code}</option>
                              ))}
                            </select>
                          </label>
                        )}
                        {nodeMeta?.catalogId === "loop" && (
                          <label>
                            Batch Size
                            <input
                              type="number"
                              min={1}
                              max={1000}
                              value={nodeMeta?.memoryWindow ?? 10}
                              readOnly={readOnly}
                              onChange={(e) => patchMeta({ memoryWindow: Number(e.target.value) })}
                            />
                          </label>
                        )}
                        {nodeMeta?.catalogId === "execute_subworkflow" && (
                          <label>
                            Sub-workflow ID
                            <input
                              value={nodeMeta?.repoName || "wf_sub_triage"}
                              readOnly={readOnly}
                              onChange={(e) => patchMeta({ repoName: e.target.value })}
                            />
                          </label>
                        )}
                        {["set", "if"].includes(node.kind) && (
                          <label>
                            Field
                            <input
                              value={node.field || ""}
                              readOnly={readOnly}
                              onChange={(e) => patch({ field: e.target.value })}
                            />
                          </label>
                        )}
                        {node.kind === "if" && (
                          <label>
                            Operator
                            <select
                              value={nodeMeta?.conditionOp || "equals"}
                              disabled={readOnly}
                              onChange={(e) => patchMeta({ conditionOp: e.target.value })}
                            >
                              <option value="equals">Equals</option>
                              <option value="contains">Contains</option>
                              <option value="greater_than">Greater than</option>
                              <option value="exists">Exists</option>
                            </select>
                          </label>
                        )}
                        {["set", "if", "notify"].includes(node.kind) && (
                          <label>
                            {node.kind === "if"
                              ? "Value to compare"
                              : node.kind === "notify"
                                ? "Message / Payload"
                                : "Value"}
                            <input
                              value={String(node.value ?? "")}
                              readOnly={readOnly}
                              onChange={(e) => patch({ value: e.target.value })}
                            />
                          </label>
                        )}
                        {node.kind !== "manual" && !readOnly && (
                          <div className="ndv-delete-row">
                            <Button
                              size="sm"
                              onClick={() => {
                                setNodes((ns) => ns.filter((n) => n.id !== node.id));
                                setEdges((es) =>
                                  es.filter(
                                    (e) => e.source !== node.id && e.target !== node.id,
                                  ),
                                );
                                select("");
                                setInspectorOpen(false);
                              }}
                            >
                              Delete node
                            </Button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="ndv-hint">Select a node to edit its parameters.</p>
                    )}
                  </div>
                </section>

                <section className="n8n-ndv-pane">
                  <div className="n8n-ndv-pane-head">
                    <span>OUTPUT</span>
                    <small>{result ? "JSON" : "Idle"}</small>
                  </div>
                  <div className="n8n-ndv-pane-body">
                    {result ? (
                      <pre className="ndv-json">{JSON.stringify(result.output, null, 2)}</pre>
                    ) : (
                      <div className="ndv-empty-output">
                        <p>Execute this node to view output data.</p>
                        <Button size="sm" disabled={busy} onClick={() => attempt(simulate)}>
                          <Play size={13} /> Execute step
                        </Button>
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          </div>
        )}
        <aside className={`node-inspector ${isN8nCanvas ? "hidden-inspector" : ""}`}>
          <nav>
            {["Settings", "Input", "Output", "Logs"].map((tab) => (
              <button
                className={(tab === "Settings" && panel === "Node") || panel === tab ? "active" : ""}
                onClick={() => open(tab === "Settings" ? "Node" : tab)}
                key={tab}
              >
                {tab}
              </button>
            ))}
            {isN8nCanvas && (
              <button
                type="button"
                className="inspector-close-btn"
                aria-label="Close inspector"
                onClick={() => setInspectorOpen(false)}
              >
                ×
              </button>
            )}
          </nav>
          <article>
            {error && <p role="alert">{error}</p>}
            {message && (
              <p className="ok" role="status">
                {message}
              </p>
            )}
            {(panel === "Test" || panel === "Input") && (
              <>
                <small>Trigger input · {user.runtime}</small>
                <h2>Test input</h2>
                <textarea
                  aria-label="Test input"
                  rows={4}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <p>
                  Try “high” or “low” for priority. Publishing saves a version.
                  Notifications are simulated.
                </p>
                {result && (panel === "Input" || panel === "Test") && (
                  <>
                    <h2>{simulation ? "Simulation snapshot" : "Run snapshot"}</h2>
                    {result.steps.map((s) => (
                      <div className="step" key={s.id}>
                        <b>{s.label}</b>
                        <p>{s.message}</p>
                      </div>
                    ))}
                    <pre>{JSON.stringify(result.output, null, 2)}</pre>
                  </>
                )}
              </>
            )}
            {panel === "Output" && (
              <>
                <h2>Run output</h2>
                {result ? <pre>{JSON.stringify(result.output, null, 2)}</pre> : <p>Run or simulate this workflow to preview the output.</p>}
              </>
            )}
            {panel === "Logs" && (
              <>
                <h2>Execution & DB Logs</h2>
                {result ? (
                  <>
                    {result.steps.map((s) => (
                      <div className="step" key={s.id}>
                        <b>{s.label}</b>
                        <p>{s.message}</p>
                      </div>
                    ))}
                    <pre>{JSON.stringify(result.output, null, 2)}</pre>
                  </>
                ) : (
                  <p>Run or simulate the workflow to inspect step-by-step and database logs.</p>
                )}
              </>
            )}
            {panel === "Node" &&
              (node ? (
                <>
                  <small>{nodeMeta?.catalogId ? findCatalogItem(nodeMeta.catalogId)?.name : kinds[node.kind][0]}</small>
                  <h2>Step settings</h2>
                  <label>
                    Label
                    <input
                      value={node.label}
                      readOnly={readOnly}
                      onChange={(e) => patch({ label: e.target.value })}
                    />
                  </label>
                  {nodeMeta?.catalogId && findCatalogItem(nodeMeta.catalogId)?.actions && (
                    <label>
                      Operation / Action
                      <select
                        value={nodeMeta.action || ""}
                        disabled={readOnly}
                        onChange={(e) => patchMeta({ action: e.target.value })}
                      >
                        {findCatalogItem(nodeMeta.catalogId)?.actions?.map((act) => (
                          <option key={act} value={act}>{act}</option>
                        ))}
                      </select>
                    </label>
                  )}
                  {(nodeMeta?.catalogId === "schedule" || nodeMeta?.catalogId === "schedule_based_trigger") && (
                    <>
                      <label>
                        Trigger Rules
                        <select
                          value={nodeMeta?.scheduleRule || "Hours"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ scheduleRule: e.target.value })}
                        >
                          {["Seconds", "Minutes", "Hours", "Days", "Weeks", "Months", "Custom (Cron)"].map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Timezone
                        <input
                          value={nodeMeta?.timezone || "Asia/Kolkata"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ timezone: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                  {["webhook", "webhook_trigger", "custom_webhook", "core_webhook"].includes(nodeMeta?.catalogId || "") && (
                    <>
                      <label>
                        HTTP Method
                        <select
                          value={nodeMeta?.httpMethod || "POST"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ httpMethod: e.target.value })}
                        >
                          {["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"].map((m) => (
                            <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Path
                        <input
                          value={nodeMeta?.webhookPath || "/hook/lead-triage"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ webhookPath: e.target.value })}
                        />
                      </label>
                      <label>
                        Authentication
                        <select
                          value={nodeMeta?.authType || "None"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ authType: e.target.value })}
                        >
                          {["None", "Basic Auth", "Header Auth", "JWT Auth"].map((a) => (
                            <option key={a} value={a}>{a}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Respond
                        <select
                          value={nodeMeta?.respondMode || "Immediately"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ respondMode: e.target.value })}
                        >
                          {["Immediately", "When Last Node Finishes", "Using Respond to Webhook Node"].map((r) => (
                            <option key={r} value={r}>{r}</option>
                          ))}
                        </select>
                      </label>
                      <p>Test URL: <code>/hook-test{nodeMeta?.webhookPath || "/lead-triage"}</code></p>
                    </>
                  )}
                  {nodeMeta?.catalogId === "form_trigger" && (
                    <>
                      <label>
                        Form Title
                        <input
                          value={nodeMeta?.formTitle || "Submit Request"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ formTitle: e.target.value })}
                        />
                      </label>
                      <label>
                        Form Path
                        <input
                          value={nodeMeta?.webhookPath || "/form/intake"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ webhookPath: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                  {nodeMeta?.catalogId === "chat_trigger" && (
                    <label>
                      Chat Interface
                      <select
                        value={nodeMeta?.chatMode || "Embedded Chat"}
                        disabled={readOnly}
                        onChange={(e) => patchMeta({ chatMode: e.target.value })}
                      >
                        <option value="Public Chat">Public Chat</option>
                        <option value="Embedded Chat">Embedded Chat</option>
                      </select>
                    </label>
                  )}
                  {nodeMeta?.catalogId === "email_trigger" && (
                    <label>
                      IMAP Mailbox
                      <input
                        value={nodeMeta?.imapMailbox || "INBOX"}
                        readOnly={readOnly}
                        onChange={(e) => patchMeta({ imapMailbox: e.target.value })}
                      />
                    </label>
                  )}
                  {nodeMeta?.catalogId === "mqtt_trigger" && (
                    <>
                      <label>
                        MQTT Topic
                        <input
                          value={nodeMeta?.mqttTopic || "sensors/+/events"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ mqttTopic: e.target.value })}
                        />
                      </label>
                      <label>
                        QoS
                        <select
                          value={nodeMeta?.mqttQos || "1"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ mqttQos: e.target.value })}
                        >
                          <option value="0">0 · At most once</option>
                          <option value="1">1 · At least once</option>
                          <option value="2">2 · Exactly once</option>
                        </select>
                      </label>
                    </>
                  )}
                  {nodeMeta?.catalogId === "error_trigger" && (
                    <p>Captures Failed Workflow, Execution ID, Error Message, Error Stack, and Last Node Executed.</p>
                  )}
                  {findCatalogItem(nodeMeta?.catalogId)?.triggerGroup === "B. Application Triggers" && (
                    <>
                      <label>
                        Owner / Account
                        <input
                          value={nodeMeta?.repoOwner || "acme-org"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ repoOwner: e.target.value })}
                        />
                      </label>
                      <label>
                        Resource / Repository
                        <input
                          value={nodeMeta?.repoName || "workflow-engine"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ repoName: e.target.value })}
                        />
                      </label>
                      <label>
                        Trigger Event
                        <select
                          value={nodeMeta?.triggerEvent || "Issues"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ triggerEvent: e.target.value })}
                        >
                          {["Push", "Pull Request", "Issues", "Release", "Star", "Fork", "Message Created"].map((ev) => (
                            <option key={ev} value={ev}>{ev}</option>
                          ))}
                        </select>
                      </label>
                    </>
                  )}
                  {(nodeMeta?.isAiAgent || findCatalogItem(nodeMeta?.catalogId)?.category === "ai") && !nodeMeta?.subRole && (
                    <>
                      <label>
                        AI Model
                        <select
                          value={nodeMeta?.aiModel || "gpt-4o"}
                          disabled={readOnly}
                          onChange={(e) => patchMeta({ aiModel: e.target.value })}
                        >
                          <option value="gpt-4o">OpenAI GPT-4o</option>
                          <option value="claude-3.7-sonnet">Anthropic Claude 3.7 Sonnet</option>
                          <option value="gemini-2.5-pro">Google Gemini 2.5 Pro</option>
                        </select>
                      </label>
                      <label>
                        System Prompt
                        <textarea
                          rows={3}
                          value={nodeMeta?.systemPrompt || "You are a helpful automation agent."}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ systemPrompt: e.target.value })}
                        />
                      </label>
                      <p>Connect Chat Model, Memory, and Tools to the bottom ports on the canvas.</p>
                    </>
                  )}
                  {nodeMeta?.subRole === "memory" && (
                    <>
                      <label>
                        Session ID Key
                        <input
                          value={nodeMeta?.sessionKey || "{{ $json.sessionId }}"}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ sessionKey: e.target.value })}
                        />
                      </label>
                      <label>
                        Context Window Length
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={nodeMeta?.memoryWindow ?? 10}
                          readOnly={readOnly}
                          onChange={(e) => patchMeta({ memoryWindow: Number(e.target.value) })}
                        />
                      </label>
                    </>
                  )}
                  {findCatalogItem(nodeMeta?.catalogId)?.category === "database" && (
                    <label>
                      SQL / Query
                      <textarea
                        rows={3}
                        value={nodeMeta?.dbQuery || "SELECT * FROM execution_logs LIMIT 20;"}
                        readOnly={readOnly}
                        onChange={(e) => patchMeta({ dbQuery: e.target.value })}
                      />
                    </label>
                  )}
                  {["set", "if"].includes(node.kind) && (
                    <label>
                      Field
                      <input
                        value={node.field || ""}
                        readOnly={readOnly}
                        onChange={(e) => patch({ field: e.target.value })}
                      />
                    </label>
                  )}
                  {node.kind === "if" && (
                    <label>
                      Operator
                      <select
                        value={nodeMeta?.conditionOp || "equals"}
                        disabled={readOnly}
                        onChange={(e) => patchMeta({ conditionOp: e.target.value })}
                      >
                        <option value="equals">Equals</option>
                        <option value="contains">Contains</option>
                        <option value="greater_than">Greater than</option>
                        <option value="exists">Exists</option>
                      </select>
                    </label>
                  )}
                  {["set", "if", "notify"].includes(node.kind) && (
                    <label>
                      {node.kind === "if"
                        ? "Equals"
                        : node.kind === "notify"
                          ? "Message / Payload"
                          : "Value"}{" "}
                      (text)
                      <input
                        value={String(node.value ?? "")}
                        readOnly={readOnly}
                        onChange={(e) => patch({ value: e.target.value })}
                      />
                    </label>
                  )}
                  {node.kind === "if" && (
                    <p>
                      Upper port = True. Lower port = False. Connect branches on the canvas.
                    </p>
                  )}
                  {node.kind !== "manual" && !readOnly && (
                    <Button
                      onClick={() => {
                        setNodes((ns) => ns.filter((n) => n.id !== node.id));
                        setEdges((es) =>
                          es.filter(
                            (e) => e.source !== node.id && e.target !== node.id,
                          ),
                        );
                        select("");
                      }}
                    >
                      Remove step
                    </Button>
                  )}
                </>
              ) : (
                <p>Select a step on the canvas to configure it.</p>
              ))}
            {panel === "Library" && (
              <>
                <h2>Saved drafts</h2>
                <p>Opening another draft replaces unsaved changes.</p>
                {library.map((item) => (
                  <button
                    className="step"
                    key={item.id}
                    onClick={() => load(item.graph, item)}
                  >
                    {item.graph.name} · v{item.revision}
                  </button>
                ))}
              </>
            )}
            {panel === "Runs" && (
              <>
                <h2>Recent runs</h2>
                {!runs.length && (
                  <p>Publish and run a workflow to see its results.</p>
                )}
                {runs.map((r) => (
                  <button
                    className="step"
                    key={r.id}
                    onClick={() => {
                      setSimulation(undefined);
                      show(r);
                      open("Test");
                      msg("Past run · " + r.id.slice(0, 8));
                    }}
                  >
                    {library.find((l) => l.id === r.flow)?.graph.name} · v
                    {r.revision}
                    <p>{new Date(r.created).toLocaleString()}</p>
                  </button>
                ))}
              </>
            )}
            {panel === "Draft" && (
              <>
                <small>{user.ai} mode</small>
                <h2>Draft assistant</h2>
                <p>
                  {user.ai === "offline"
                    ? "Offline exercise: enter field=value to customize the lead routing template."
                    : "Prompts go to the configured provider. Use sample data."}{" "}
                  Save current edits first.
                </p>
                <textarea
                  rows={4}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                />
                <Button
                  disabled={busy}
                  className="primary"
                  onClick={() =>
                    attempt(async () =>
                      load(await request<Graph>("/draft", { prompt })),
                    )
                  }
                >
                  Create draft
                </Button>
              </>
            )}
          </article>
        </aside>
      </div>
      )}
      <footer>
        {nodes.length} steps · {edges.length} connections ·{" "}
        {saved ? "Saved v" + saved.revision : "Unsaved sample"}
        <span>
          Drag ports to connect · Select an edge and press Backspace to remove
        </span>
      </footer>
    </div>
  );
}
