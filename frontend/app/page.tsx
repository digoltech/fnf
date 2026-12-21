"use client";
import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { ReactFlowProvider } from "@xyflow/react";
import { Workflow, ArrowRight } from "lucide-react";
import { api } from "@/lib/studio";
import { Button } from "@/components/ui/button";
import Studio from "@/components/studio";
export type User = { username: string; runtime: string; ai: string };
function Workspace() {
  const user = useQuery({
    queryKey: ["me"],
    queryFn: () => api<User>("/me"),
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [signup, setSignup] = useState(true),
    [error, setError] = useState("");
  if (user.isPending) return <main>Opening workspace…</main>;
  if (user.data)
    return (
      <ReactFlowProvider>
        <Studio user={user.data} />
      </ReactFlowProvider>
    );
  return (
    <main className="gate">
      <section>
        <div className="brand">
          <Workflow /> fnF
        </div>
        <h1>Workflow studio</h1>
        <p>Build a flow. Run both branches. Inspect every step.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setError("");
            try {
              await api(
                "/auth/" + (signup ? "register" : "login"),
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              await user.refetch();
            } catch (err) {
              setError((err as Error).message);
            }
          }}
        >
          <h2>
            {signup
              ? "Create your local workspace"
              : "Sign in to your workspace"}
          </h2>
          <label>
            Username
            <input
              name="username"
              placeholder="e.g. rahil"
              pattern="[A-Za-z0-9_\-]{3,40}"
              minLength={3}
              required
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              name="password"
              autoComplete={signup ? "new-password" : "current-password"}
              minLength={10}
              maxLength={128}
              placeholder="At least 10 characters"
              required
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <Button className="primary w-full">
            {signup ? "Create workspace" : "Sign in"}
            <ArrowRight size={16} />
          </Button>
          <button
            type="button"
            className="text-sm text-teal-800"
            onClick={() => {
              setSignup(!signup);
              setError("");
            }}
          >
            {signup ? "Already registered? Sign in" : "Create an account"}
          </button>
        </form>
        <p className="mt-5 text-xs">
          Development environment · Use sample data only
        </p>
      </section>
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
