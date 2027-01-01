"use client";
import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { ArrowRight, Check, Lock, ShieldCheck } from "lucide-react";
import { api } from "@/lib/studio";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import WorkspaceApp from "@/components/workspace-app";
export type User = { username: string; runtime: string; ai: string };
function Workspace() {
  const user = useQuery({
    queryKey: ["me"],
    queryFn: () => api<User>("/me"),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [signup, setSignup] = useState(false),
    [keepSignedIn, setKeepSignedIn] = useState(true),
    [notice, setNotice] = useState(""),
    [error, setError] = useState(""),
    [onboarding, setOnboarding] = useState(false),
    [organisation, setOrganisation] = useState("Acme Ops"),
    [workspaceName, setWorkspaceName] = useState("Growth"),
    [region, setRegion] = useState("Asia Pacific (Mumbai)"),
    [projectName, setProjectName] = useState("Lead operations"),
    [onboardingStep, setOnboardingStep] = useState<2 | 3>(2);
  if (user.isPending) return <main>Opening workspace…</main>;
  if (user.data)
    return <WorkspaceApp user={user.data} />;
  if (onboarding)
    return (
      <main className="onboarding">
        <div className="onboarding-progress">
          <div className="product-brand"><img className="brand-mark brand-image" src="/fnf-workflow-mark.png" alt="" /><span>fnF</span></div>
          <div className="onboarding-step complete"><span><Check size={13} /></span>Account</div>
          <i />
          <div className={`onboarding-step ${onboardingStep === 2 ? "active" : "complete"}`}><span>{onboardingStep === 2 ? "2" : <Check size={13} />}</span>Organisation</div>
          <i />
          <div className={`onboarding-step ${onboardingStep === 3 ? "active" : ""}`}><span>3</span>First project</div>
          <i />
          <div className="onboarding-step"><span>4</span>Invite the team</div>
          <span className="onboarding-count">Step {onboardingStep} of 4</span>
        </div>
        <div className="onboarding-layout">
          <section className="onboarding-main">
            <h1>{onboardingStep === 2 ? "Name your organisation" : "Create your first project"}</h1>
            <p>{onboardingStep === 2
              ? "An organisation holds your workspaces. Each workspace is a hard boundary — members, connections and run history never cross between them."
              : "A project keeps related workflows, connections and deployments together inside your workspace."}</p>
            {onboardingStep === 2 ? <div className="onboarding-card">
              <label>Organisation name<input value={organisation} onChange={(e) => setOrganisation(e.target.value)} /></label>
              <label>Workspace<input value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} /></label>
              <p className="field-hint">You can add more workspaces later. Most teams start with one.</p>
              <label>Data region<select value={region} onChange={(e) => setRegion(e.target.value)}><option>Asia Pacific (Mumbai)</option><option>Europe (Frankfurt)</option><option>US East (Virginia)</option></select></label>
              <p className="onboarding-warning">This cannot be changed after the first run is recorded.</p>
              <div className="onboarding-actions">
                <Button className="primary" onClick={async () => {
                  try {
                    const workspaces = await api<Array<{ id: string }>>("/v1/workspaces");
                    if (workspaces[0]) await api(`/v1/workspaces/${workspaces[0].id}`, { name: workspaceName }, "PATCH");
                    setOnboardingStep(3);
                  } catch (err) { setError((err as Error).message); }
                }}>Continue</Button>
                <Button onClick={() => setOnboarding(false)}>Back</Button>
              </div>
              {error && <p role="alert">{error}</p>}
            </div> : <div className="onboarding-card">
              <label>Project name<input value={projectName} onChange={(e) => setProjectName(e.target.value)} maxLength={100} /></label>
              <p className="field-hint">You can add more projects to this workspace at any time.</p>
              <div className="onboarding-actions">
                <Button className="primary" disabled={!projectName.trim()} onClick={async () => {
                  try {
                    const workspaces = await api<Array<{ id: string; projects?: Array<{ id: string; name: string }> }>>("/v1/workspaces");
                    if (!workspaces[0]) throw new Error("No workspace is available for this project.");
                    const firstProject = workspaces[0].projects?.[0];
                    if (firstProject) {
                      await api(`/v1/workspaces/${workspaces[0].id}/projects/${firstProject.id}`, { name: projectName.trim() }, "PATCH");
                    } else {
                      await api(`/v1/workspaces/${workspaces[0].id}/projects`, { name: projectName.trim() });
                    }
                    await user.refetch();
                    setOnboarding(false);
                  } catch (err) { setError((err as Error).message); }
                }}>Create project</Button>
                <Button onClick={() => { setError(""); setOnboardingStep(2); }}>Back</Button>
              </div>
              {error && <p role="alert">{error}</p>}
            </div>}
            <div className="onboarding-next">
              <p className="onboarding-label">What happens next</p>
              {(onboardingStep === 2 ? [
                ["Create your first project", "A project scopes workflows, connections and deployments."],
                ["Invite the people who will build", "Owner, admin, editor, operator and viewer roles."],
                ["Build your first automation", "From a template, the assistant, or an n8n import."],
              ] : [
                ["Invite the people who will build", "Choose the right roles for your teammates."],
                ["Connect your apps", "Add the services your workflows need."],
                ["Build your first automation", "Start from a template, the assistant, or an import."],
              ]).map(([title, detail], index) => <div className="onboarding-next-row" key={title}><span>{index + 1}</span><div><strong>{title}</strong><p>{detail}</p></div></div>)}
            </div>
          </section>
          <aside className="onboarding-aside">
            <p className="onboarding-label">How it will look</p>
            <div className="onboarding-preview">
              <div><span>ORGANISATION</span><strong>{organisation || "Acme Ops"}</strong></div>
              <div><span>WORKSPACE</span><strong>{workspaceName || "Growth"}</strong></div>
              <div><span>PROJECT</span><em>{onboardingStep === 3 ? projectName || "Lead operations" : "next step"}</em></div>
            </div>
            <div className="onboarding-isolated"><ShieldCheck size={18} /><div><strong>Workspaces are isolated</strong><p>A member of one workspace cannot read another's workflows, use its connections, or see its run history.</p></div></div>
            <p className="onboarding-label">Need help?</p>
            <p>Start from a sector bundle instead and we will create the project, the sample workflow and the connection placeholders for you.</p>
            <Button className="w-full">Browse sector bundles</Button>
          </aside>
        </div>
      </main>
    );
  return (
    <main className="gate">
      <div className="gate-topbar">
        <ThemeToggle />
      </div>
      <div className="gate-grid">
        <div className="gate-pitch">
          <div className="product-brand" style={{ margin: "0 0 32px" }}>
            <span className="brand-mark">f</span>
            <span>
              fnF
              <span className="brand-subtitle">Workflow automation</span>
            </span>
          </div>
          <h1>Automations that keep running when you close the tab.</h1>
          <p>
            Build once, publish an immutable version, and let durable workers
            handle the retries, the waits and the recovery.
          </p>
          <div className="gate-features">
            <div className="gate-feature">
              <span className="gate-check">
                <Check size={14} strokeWidth={2.5} />
              </span>
              <div>
                <strong>A run finishes on the version it started on</strong>
                <span>
                  Publishing v8 never disturbs a v7 run already waiting.
                </span>
              </div>
            </div>
            <div className="gate-feature">
              <span className="gate-check">
                <Check size={14} strokeWidth={2.5} />
              </span>
              <div>
                <strong>A retry never sends the message twice</strong>
                <span>
                  Uncertain writes reconcile before anything is repeated.
                </span>
              </div>
            </div>
            <div className="gate-feature">
              <span className="gate-check">
                <Check size={14} strokeWidth={2.5} />
              </span>
              <div>
                <strong>Test with fixtures before anything is live</strong>
                <span>Simulated runs block every external effect by default.</span>
              </div>
            </div>
          </div>
          <p className="gate-footnote">Private beta · synthetic data only</p>
        </div>

        <section className="gate-card">
          <div className="seg-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!signup}
              className={!signup ? "active-tab" : ""}
              onClick={() => {
                setSignup(false);
                setError("");
                setNotice("");
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={signup}
              className={signup ? "active-tab" : ""}
              onClick={() => {
                setSignup(true);
                setError("");
                setNotice("");
              }}
            >
              Create account
            </button>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setNotice("");
              try {
                const account = Object.fromEntries(new FormData(e.currentTarget));
                await api(
                  "/auth/" + (signup ? "register" : "login"),
                  account,
                );
                if (signup) setOnboarding(true);
                else await user.refetch();
              } catch (err) {
                setError((err as Error).message);
              }
            }}
          >
            <h2>{signup ? "Create your local workspace" : "Welcome back"}</h2>
            <p className="gate-sub">
              {signup
                ? "Create your workspace and start building branching flows."
                : "Sign in to Acme Ops and pick up where you left off."}
            </p>
            <label>
              Username
              <input
                name="username"
                placeholder="rahil.vahora"
                pattern="[A-Za-z0-9_\-.]{3,40}"
                minLength={3}
                required
                autoComplete="username"
              />
            </label>
            {signup && <label>
              Email
              <input type="email" name="email" placeholder="you@company.com" required autoComplete="email" />
            </label>}
            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={10}
                maxLength={128}
                placeholder="••••••••••"
                required
              />
              <span className="field-hint">At least 10 characters.</span>
            </label>
            <div className="gate-row">
              <label className="gate-check-inline">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                />
                <span>Keep me signed in</span>
              </label>
              <button
                type="button"
                className="gate-link"
                onClick={() =>
                  setNotice(
                    "Password recovery is handled by your workspace administrator in local mode.",
                  )
                }
              >
                Forgot password?
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            {notice && (
              <p className="ok" role="status">
                {notice}
              </p>
            )}
            <Button className="primary w-full">
              {signup ? "Create workspace" : "Sign in"}
              <ArrowRight size={16} />
            </Button>

            <div className="gate-divider">
              <span>OR</span>
            </div>

            <Button
              type="button"
              className="w-full"
              onClick={() =>
                setNotice(
                  "Google SSO requires an OAuth client configured on the backend; use username & password above for local workspace sign-in.",
                )
              }
            >
              <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="gate-note">
              <Lock size={15} />
              <span>
                Sign-in, two-factor and recovery are handled by your identity
                provider. fnF issues a revocable session and never stores your
                password.
              </span>
            </div>

            <p className="gate-switch">
              {signup ? "Already have an account?" : "New here?"}{" "}
              <button
                type="button"
                className="gate-link"
                onClick={() => {
                  setSignup(!signup);
                  setError("");
                  setNotice("");
                }}
              >
                {signup ? "Sign in" : "Create a workspace"}
              </button>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
export default function Page() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Workspace />
    </QueryClientProvider>
  );
}
