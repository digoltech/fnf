"use client";

import { useState } from "react";
import { ArrowRight, Check, FileJson, Send, Shield, Sparkles } from "lucide-react";
import { Button } from "../ui/button";

const defaultPrompt =
  "When a Typeform demo request comes in, score it, put gold leads in Slack, everyone else in a weekly sheet, and ask me before emailing anyone.";

const n8nNodes = [
  { label: "Webhook → Webhook trigger", sub: "Mapped directly", kind: "ok" },
  { label: "IF → If / branch", sub: "Mapped directly", kind: "ok" },
  { label: "Google Sheets → Google Sheets", sub: "Connection needed at first run", kind: "ok" },
  { label: "Split In Batches", sub: "Becomes a bounded loop — pick a maximum", kind: "warn", action: "Set" },
  { label: "Set → Mapping step", sub: "Two expressions use n8n syntax we could not parse", kind: "warn", action: "Review" },
  { label: "Execute Command", sub: "No equivalent. Arbitrary shell is not available in fnF.", kind: "err", action: "Skip" },
];

type ChatMessage = { role: "user" | "assistant"; text: string };

export function AiScreen({ onOpenSample }: { onOpenSample: () => void }) {
  const [followUp, setFollowUp] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isReplying, setIsReplying] = useState(false);
  const hasSentMessage = messages.length > 0;

  function sendMessage(rawMessage: string) {
    const message = rawMessage.trim();
    if (!message || isReplying) return;
    const isGreeting = /^(hi+|hello+|hey+|good morning|good afternoon|good evening)[!.?\s]*$/i.test(message);
    const reply = isGreeting
      ? "Hi! Tell me what workflow you’d like to build, and I’ll help you shape it."
      : "Got it. I’ve noted your request. Tell me the trigger and actions you need, and I’ll help shape the workflow draft.";
    setMessages((current) => [...current, { role: "user", text: message }]);
    setIsReplying(true);
    window.setTimeout(() => {
      setMessages((current) => [...current, { role: "assistant", text: reply }]);
      setIsReplying(false);
    }, 850);
  }

  function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!followUp.trim()) return;
    sendMessage(followUp);
    setFollowUp("");
  }

  return (
    <>
      <div className="section-heading">
        <div>
          <h1>Two ways in</h1>
          <p>
            Describe what you want, or bring a workflow you already have. Both land as a draft you
            review before anything is published.
          </p>
        </div>
      </div>

      <div className="split-2 ai-assistant-layout">
        <div className={`content-card ai-assistant-card ${hasSentMessage ? "has-chat-message" : ""}`}>
          <div className="card-heading">
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span className="brand-mark" style={{ width: 34, height: 34, fontSize: 15 }}>
                <Sparkles size={16} />
              </span>
              <div>
                <h2>AI assistant</h2>
                <p>Drafts from the nodes you already have</p>
              </div>
            </div>
          </div>

          <div className="panel-body">
            <div className="ai-chat-messages" aria-live="polite">
              {hasSentMessage ? messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={message.role === "user" ? "chat-user" : "chat-ai"}>
                  {message.role === "assistant" ? <p>{message.text}</p> : message.text}
                </div>
              )) : <>
                <div className="chat-user">{defaultPrompt}</div>
                <div className="chat-ai">
                <p>
                  Here is a five-step draft. It uses your existing Typeform, Slack and Sheets
                  connections. The email step is behind an approval gate, as you asked.
                </p>
                </div>
              </>}
              {isReplying && <div className="chat-ai typing-indicator" aria-label="AI is typing"><span /><span /><span /></div>}
            </div>

            {!hasSentMessage && <><div className="draft-steps">
              {[
                ["1", "Typeform submission", "Webhook trigger · connection found"],
                ["2", "Score the lead", "AI step · workspace default model"],
                ["3", "Score above 80?", "If / branch"],
                ["4", "Post to #sales-gold", "Slack · connection found"],
                ["5", "Append to weekly sheet", "Google Sheets · connection found"],
              ].map(([n, title, sub]) => (
                <div key={n} className="draft-step">
                  <span className="step-badge">{n}</span>
                  <div>
                    <strong>{title}</strong>
                    <small>{sub}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="button-group">
              <Button className="primary" onClick={onOpenSample}>
                Open as a draft <ArrowRight size={15} />
              </Button>
              <Button onClick={() => sendMessage("Change the scoring in this workflow.")}>Change the scoring</Button>
            </div>
            </>}

            <form className="chat-input-form" onSubmit={ask}>
              <input
                placeholder="Ask for a change"
                value={followUp}
                onChange={(e) => setFollowUp(e.target.value)}
              />
              <Button className="primary" type="submit" aria-label="Send" disabled={isReplying}>
                <Send size={15} />
              </Button>
            </form>
          </div>
        </div>

        <div style={{ display: "grid", gap: 18, alignContent: "start" }}>
          <div className="content-card">
            <div className="card-heading">
              <div>
                <h2>Import from n8n</h2>
                <p>lead-pipeline.json · 11 nodes read</p>
              </div>
              <span className="pill-warn">3 need attention</span>
            </div>

            <div className="panel-body ai-import-panel-body">
              <div className="import-stats">
                <div className="stat-box ok-box"><span>Mapped directly</span><strong>8</strong></div>
                <div className="stat-box warn-box"><span>Needs a choice</span><strong>2</strong></div>
                <div className="stat-box err-box"><span>No equivalent</span><strong>1</strong></div>
              </div>

              <div>
                {n8nNodes.map((node) => (
                  <div key={node.label} className={`workflow-row ${node.kind === "warn" ? "row-warn" : node.kind === "err" ? "row-danger" : ""}`}>
                    <span className="row-icon">
                      {node.kind === "ok" ? <Check size={15} /> : <FileJson size={15} />}
                    </span>
                    <span>
                      <strong>{node.label}</strong>
                      <small>{node.sub}</small>
                    </span>
                    {node.action && <Button size="sm">{node.action}</Button>}
                  </div>
                ))}
              </div>

              <div className="button-group">
                <Button className="primary" onClick={onOpenSample}>
                  Create the draft
                </Button>
                <Button>Download the report</Button>
              </div>
            </div>
          </div>

          <div className="callout-info">
            <Shield size={16} />
            <span>
              <strong>An import never runs on arrival.</strong> It becomes a draft with every external
              step disabled until you connect accounts and publish a version yourself.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
