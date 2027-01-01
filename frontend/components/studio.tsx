"use client";
import { useEffect, useState } from "react";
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
} from "@/lib/studio";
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
function Task({ data, selected }: NodeProps<Tile>) {
  const n = data.spec;
  const [title, Icon] = kinds[n.kind];
  return (
    <div className={"task " + n.kind + (selected ? " selected" : "")}>
      {n.kind !== "manual" && <Handle type="target" position={Position.Left} />}
      <div className="flex gap-2 items-center">
        <i>
          <Icon size={16} />
        </i>
        <small>{title}</small>
      </div>
      <strong>{n.label}</strong>
      {n.kind === "if"
        ? ["yes", "no"].map((p, i) => (
            <Handle
              key={p}
              type="source"
              id={p}
              style={{ top: i ? "74%" : "26%" }}
              position={Position.Right}
              title={p}
            />
          ))
        : n.kind !== "stop" && (
            <Handle id="next" type="source" position={Position.Right} />
          )}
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
  const initial = first?.graph || (source === "blank" ? blank : sample);
  const [nodes, setNodes, onNodesChange] = useNodesState<Tile>(
    unpack(initial).nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    unpack(initial).edges,
  );
  const [name, setName] = useState(initial.name),
    [saved, setSaved] = useState<Saved | undefined>(first);
  const [selected, select] = useState(initial.nodes[0]?.id ?? ""),
    [busy, setBusy] = useState(false),
    [message, msg] = useState(""),
    [error, setError] = useState(""),
    [nodePicker, setNodePicker] = useState(false),
    [nodeSearch, setNodeSearch] = useState("");
  const [prompt, setPrompt] = useState("Alert sales when priority=high"),
    [input, setInput] = useState('{"priority":"high","name":"Demo Lead"}');
  const [run, show] = useState<Run>();
  const [simulation, setSimulation] = useState<Run["result"]>();
  const { panel, open } = usePanel(),
    { fitView, screenToFlowPosition } = useReactFlow();
  useEffect(() => {
    open("Node");
  }, [open]);
  const node = nodes.find((n) => n.id === selected)?.data.spec;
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
    setTimeout(() => void fitView({ padding: 0.12 }), 90);
  }
  function patch(changes: Partial<Spec>) {
    if (readOnly) return;
    setNodes((all) =>
      all.map((n) =>
        n.id === selected
          ? { ...n, data: { spec: { ...n.data.spec, ...changes } } }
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
  function add(kind: NodeKind) {
    const id = "n" + crypto.randomUUID().replaceAll("-", "");
    const position = screenToFlowPosition({
      x: window.innerWidth * 0.42,
      y: window.innerHeight * 0.76,
    });
    const spec: Spec = {
      id,
      kind,
      label: kinds[kind][0],
      field: "status",
      value: "new",
      ...position,
    };
    setNodes((old) => [...old, { id, type: "task", position, data: { spec } }]);
    select(id);
    open("Node");
  }
  return (
    <div className={`shell ${source === "blank" ? "blank-editor" : ""}`}>
      <header>
        <Button className="editor-back" onClick={onClose} aria-label="Back to workflows"><ArrowLeft size={16} /></Button>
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
        {source === "blank" && <nav className="editor-tabs" aria-label="Workflow views"><button className="active">Editor</button><button>Executions</button><button>Evaluations</button></nav>}
        <span className="editor-problems">2 problems</span>
        <div className="editor-header-actions">
          <Button onClick={() => open("Library")}>Versions</Button>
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
      <div className="gridarea">
        <aside className="node-palette">
          <div className="palette-search"><Search size={13} /><input aria-label="Find a node" placeholder="Find a node" /></div>
          <p className="palette-label">Trigger</p>
          <div className="palette-items">
            <button onClick={onOpenTriggers}><span><Cable size={14} /></span>Webhook</button>
            <button onClick={onOpenTriggers}><span><Clock size={14} /></span>Schedule</button>
            <button onClick={onOpenTriggers}><span><ListChecks size={14} /></span>Form submit</button>
          </div>
          <p className="palette-label">Logic</p>
          <div className="palette-items">
            <button onClick={() => add("if")} disabled={readOnly}><span><GitBranch size={14} /></span>If / branch</button>
            <button onClick={() => add("filter")} disabled={readOnly}><span><Filter size={14} /></span>Filter items</button>
            <button onClick={() => add("notify")} disabled={readOnly}><span><ShieldCheck size={14} /></span>Wait for approval</button>
          </div>
          <p className="palette-label">Apps · 148</p>
          <div className="palette-items">
            <button onClick={() => add("notify")} disabled={readOnly}><span><Mail size={14} /></span>Gmail</button>
            <button onClick={() => add("set")} disabled={readOnly}><span><Table size={14} /></span>Google Sheets</button>
            <button onClick={() => add("notify")} disabled={readOnly}><span><Slack size={14} /></span>Slack</button>
            <button onClick={() => add("notify")} disabled={readOnly}><span><Cable size={14} /></span>HubSpot</button>
          </div>
        </aside>
        <div className="canvas">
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
              open("Node");
            }}
            onConnect={(c) =>
              setEdges((es) =>
                addEdge(
                  {
                    ...c,
                    label: c.sourceHandle === "next" ? "" : c.sourceHandle,
                  },
                  es,
                ),
              )
            }
            fitView
            fitViewOptions={{ padding: 0.12 }}
            minZoom={0.2}
            defaultEdgeOptions={{
              type: "smoothstep",
              style: { stroke: "rgba(25, 179, 148, 0.55)", strokeWidth: 2 },
            }}
          >
            <Background color="var(--canvas-dots)" gap={20} />
            <Controls showInteractive={false} />
          </ReactFlow>
          {source === "blank" && nodes.length === 0 && (
            <>
              <button className="blank-add-step" onClick={() => setNodePicker(true)}><span><Plus size={46} strokeWidth={1.5} /></span><strong>Add first step...</strong></button>
              <div className="blank-assistant">
                <div><input aria-label="Tell the Assistant what to build" placeholder="Tell the Assistant what to build..." /><button aria-label="Create workflow with assistant"><ArrowRight size={18} /></button></div>
                <p>or connect <button>✣ &nbsp; Claude</button><button>◈ &nbsp; Other assistants</button></p>
              </div>
            </>
          )}
        </div>
        {source === "blank" && nodePicker && (
          <aside className="blank-node-picker">
            <div className="blank-node-picker-head">
              <div><small>ADD FIRST STEP</small><h2>What triggers this workflow?</h2></div>
              <button aria-label="Close node chooser" onClick={() => setNodePicker(false)}>×</button>
            </div>
            <div className="blank-node-search"><Search size={15} /><input autoFocus value={nodeSearch} onChange={(e) => setNodeSearch(e.target.value)} placeholder="Search triggers and actions" /></div>
            <p className="palette-label">Triggers</p>
            <div className="blank-node-options">
              {[
                ["When a webhook is called", "Receive an HTTP request", "webhook"],
                ["On a schedule", "Run at a specific time", "schedule"],
                ["When a form is submitted", "Start from a form response", "form"],
                ["Manual trigger", "Run this workflow manually", "manual"],
              ].filter(([title]) => title.toLowerCase().includes(nodeSearch.toLowerCase())).map(([title, detail, icon]) => (
                <button key={title} onClick={() => {
                  if (icon === "webhook" || icon === "schedule" || icon === "form" || icon === "manual") {
                    setNodePicker(false);
                    setNodeSearch("");
                    onOpenTriggers();
                    return;
                  }
                  add("manual");
                  setNodePicker(false);
                  setNodeSearch("");
                }}>
                  <span>{icon === "webhook" ? <Cable size={18} /> : icon === "schedule" ? <Clock size={18} /> : icon === "form" ? <ListChecks size={18} /> : <MousePointerClick size={18} />}</span>
                  <div><strong>{title}</strong><small>{detail}</small></div>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
            <p className="palette-label">Actions</p>
            <div className="blank-node-options">
              {[
                ["Edit fields", "Set or transform values", "set"],
                ["If / branch", "Route items conditionally", "if"],
                ["Filter items", "Keep matching items", "filter"],
                ["Send a notification", "Notify a person or app", "notify"],
              ].filter(([title]) => title.toLowerCase().includes(nodeSearch.toLowerCase())).map(([title, detail, kind]) => (
                <button key={title} onClick={() => { add(kind as NodeKind); setNodePicker(false); setNodeSearch(""); }}>
                  <span>{kind === "if" ? <GitBranch size={18} /> : kind === "filter" ? <Filter size={18} /> : kind === "notify" ? <Bell size={18} /> : <PenLine size={18} />}</span>
                  <div><strong>{title}</strong><small>{detail}</small></div>
                  <ArrowRight size={15} />
                </button>
              ))}
            </div>
          </aside>
        )}
        <aside className="node-inspector">
          <nav>
            {["Settings", "Input", "Output"].map((tab) => (
              <button
                className={(tab === "Settings" && panel === "Node") || panel === tab ? "active" : ""}
                onClick={() => open(tab === "Settings" ? "Node" : tab)}
                key={tab}
              >
                {tab}
              </button>
            ))}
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
                <small>Manual trigger · {user.runtime}</small>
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
            {panel === "Node" &&
              (node ? (
                <>
                  <small>{kinds[node.kind][0]}</small>
                  <h2>Step settings</h2>
                  <label>
                    Label
                    <input
                      value={node.label}
                      readOnly={readOnly}
                      onChange={(e) => patch({ label: e.target.value })}
                    />
                  </label>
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
                  {["set", "if", "notify"].includes(node.kind) && (
                    <label>
                      {node.kind === "if"
                        ? "Equals"
                        : node.kind === "notify"
                          ? "Test message"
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
                      Upper port = Yes. Lower port = No. Connect both before
                      saving.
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
