"use client";
import { useState } from "react";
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
    nodes: [{ id: "start", kind: "manual", label: "Manual trigger", x: 100, y: 100 }],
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
  const [selected, select] = useState(""),
    [busy, setBusy] = useState(false),
    [message, msg] = useState(""),
    [error, setError] = useState("");
  const [prompt, setPrompt] = useState("Alert sales when priority=high"),
    [input, setInput] = useState('{"priority":"high","name":"Demo Lead"}');
  const [run, show] = useState<Run>();
  const [simulation, setSimulation] = useState<Run["result"]>();
  const { panel, open } = usePanel(),
    { fitView, screenToFlowPosition } = useReactFlow();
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
    <div className="shell">
      <header>
        <Button onClick={onClose}><ArrowLeft size={16} /> Workflows</Button>
        <span className="workspace">Editor</span>
        <input
          aria-label="Workflow name"
          className="name"
          value={name}
          readOnly={readOnly}
          onChange={(e) => setName(e.target.value)}
        />
        <Button
          disabled={busy || readOnly}
          onClick={() =>
            attempt(async () => {
              await save();
            })
          }
        >
          <Save size={15} />
          Save
        </Button>
        <Button disabled={busy} onClick={() => attempt(async () => {
          await request("/validate", graph);
          msg("Workflow is valid");
        })}><ShieldCheck size={15} /> Validate</Button>
        <Button disabled={busy} onClick={() => attempt(simulate)}><TestTube2 size={15} /> Simulate</Button>
        <Button
          className="primary"
          disabled={busy || readOnly}
          onClick={() => attempt(test)}
        >
          <Play size={15} />
          {busy ? "Working…" : "Publish & run"}
        </Button>
      </header>
      <div className="bar">
        <Button disabled={readOnly} onClick={() => load(sample)}>
          <Plus size={16} />
          New from sample
        </Button>
        <span>Add step</span>
        {(["set", "if", "notify", "stop"] as NodeKind[]).map((k) => {
          const [label, Icon] = kinds[k];
          return (
            <Button disabled={readOnly} key={k} onClick={() => add(k)}>
              <Icon size={15} />
              {label}
            </Button>
          );
        })}
        <Button disabled={readOnly} className="ml-auto" onClick={() => open("Draft")}>
          <Sparkles size={15} />
          Draft assistant
        </Button>
      </div>
      <div className="gridarea">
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
              style: { stroke: "#71978e", strokeWidth: 2 },
            }}
          >
            <Background color="#bccbc8" gap={20} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>
        <aside>
          <nav>
            {["Test", "Node", "Library", "Runs"].map((tab) => (
              <button
                className={panel === tab ? "active" : ""}
                onClick={() => open(tab)}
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
            {panel === "Test" && (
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
                {result && (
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
