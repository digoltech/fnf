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
  Workflow,
  Save,
  Plus,
  LogOut,
  Play,
  Sparkles,
  GitBranch,
  PenLine,
  Bell,
  Octagon,
  MousePointerClick,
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
const kinds = {
  manual: ["Trigger", MousePointerClick],
  set: ["Edit field", PenLine],
  if: ["Condition", GitBranch],
  notify: ["Notify", Bell],
  stop: ["Stop", Octagon],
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
export default function Studio({ user }: { user: User }) {
  const library = useQuery({
    queryKey: ["flows"],
    queryFn: () => api<Saved[]>("/flows"),
  });
  const sample = useQuery({
    queryKey: ["sample"],
    queryFn: () => api<Graph>("/sample"),
  });
  const runs = useQuery({
    queryKey: ["runs"],
    queryFn: () => api<Run[]>("/runs"),
  });
  if (sample.isError || library.isError || runs.isError)
    return <main>Could not load workspace. Refresh to sign in again.</main>;
  if (!sample.data || !library.data || !runs.data)
    return <main>Loading editor…</main>;
  return (
    <Editor
      user={user}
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
  sample,
  library,
  runs,
  refresh,
}: {
  user: User;
  sample: Graph;
  library: Saved[];
  runs: Run[];
  refresh: () => void;
}) {
  const first = library[0];
  const initial = first?.graph || sample;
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
  const { panel, open } = usePanel(),
    { fitView, screenToFlowPosition } = useReactFlow();
  const node = nodes.find((n) => n.id === selected)?.data.spec;
  const graph = pack(name, nodes, edges);
  function load(g: Graph, record?: Saved) {
    const next = unpack(g);
    setNodes(next.nodes);
    setEdges(next.edges);
    setName(g.name);
    setSaved(record);
    show(undefined);
    select("");
    open("Test");
    msg("");
    setError("");
    setTimeout(() => void fitView({ padding: 0.12 }), 90);
  }
  function patch(changes: Partial<Spec>) {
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
    const record = await (saved
      ? api<Saved>(
          "/flows/" + saved.id,
          { graph, revision: saved.revision },
          "PUT",
        )
      : api<Saved>("/flows", graph));
    setSaved(record);
    refresh();
    msg("Saved revision " + record.revision);
    return record;
  }
  async function test() {
    const parsed = inputs.safeParse(JSON.parse(input));
    if (!parsed.success) throw Error("Use a JSON object with simple values.");
    const record = await save();
    const v = await api<{ version: string }>(
      "/flows/" + record.id + "/publish?revision=" + record.revision,
      {},
    );
    const r = await api<Run>("/versions/" + v.version + "/run", parsed.data);
    show(r);
    msg("Run complete · revision " + record.revision);
    open("Test");
    refresh();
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
        <div className="brand">
          <Workflow /> fnF
        </div>
        <span className="workspace">{user.username} / Studio</span>
        <input
          aria-label="Workflow name"
          className="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button
          disabled={busy}
          onClick={() =>
            attempt(async () => {
              await save();
            })
          }
        >
          <Save size={15} />
          Save
        </Button>
        <Button
          className="primary"
          disabled={busy}
          onClick={() => attempt(test)}
        >
          <Play size={15} />
          {busy ? "Working…" : "Publish & run"}
        </Button>
        <button
          title="Sign out"
          onClick={async () => {
            await api("/logout", {});
            location.reload();
          }}
        >
          <LogOut size={17} />
        </button>
      </header>
      <div className="bar">
        <Button onClick={() => load(sample)}>
          <Plus size={16} />
          New from sample
        </Button>
        <span>Add step</span>
        {(["set", "if", "notify", "stop"] as NodeKind[]).map((k) => {
          const [label, Icon] = kinds[k];
          return (
            <Button key={k} onClick={() => add(k)}>
              <Icon size={15} />
              {label}
            </Button>
          );
        })}
        <Button className="ml-auto" onClick={() => open("Draft")}>
          <Sparkles size={15} />
          Draft assistant
        </Button>
      </div>
      <div className="gridarea">
        <div className="canvas">
          <ReactFlow
            nodes={nodes}
            edges={edges}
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
                {run && (
                  <>
                    <h2>Run snapshot</h2>
                    {run.result.steps.map((s) => (
                      <div className="step" key={s.id}>
                        <b>{s.label}</b>
                        <p>{s.message}</p>
                      </div>
                    ))}
                    <pre>{JSON.stringify(run.result.output, null, 2)}</pre>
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
                      onChange={(e) => patch({ label: e.target.value })}
                    />
                  </label>
                  {["set", "if"].includes(node.kind) && (
                    <label>
                      Field
                      <input
                        value={node.field || ""}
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
                  {node.kind !== "manual" && (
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
                      load(await api<Graph>("/draft", { prompt })),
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
