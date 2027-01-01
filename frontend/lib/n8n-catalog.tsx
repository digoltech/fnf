"use client";

import React from "react";
import type { NodeKind } from "./api";
import {
  ArrowDownUp,
  Bot,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  FileSearch,
  FileText,
  Filter,
  GitBranch,
  GitFork,
  Globe,
  HardDrive,
  Hash,
  Layers,
  Link2,
  ListChecks,
  Mail,
  MessageSquare,
  MessageSquareMore,
  MousePointerClick,
  Octagon,
  PauseCircle,
  Play,
  Repeat,
  ScrollText,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Split,
  Table,
  Tags,
  Terminal,
  Timer,
  TriangleAlert,
  UserCheck,
  Webhook,
  Workflow,
} from "lucide-react";

export type CatalogCategory =
  | "trigger"
  | "ai"
  | "app"
  | "data"
  | "flow"
  | "core"
  | "human"
  | "database";

export type SubPortRole = "chat_model" | "memory" | "tool";

export type TriggerGroup =
  | "A. Core Triggers"
  | "B. Application Triggers"
  | "C. Custom Triggers";

export type AiGroup =
  | "1. AI Agents"
  | "2. AI Chains"
  | "3. AI Information Processing"
  | "4. Language Models (LLMs)"
  | "5. Memory"
  | "6. Vector Stores"
  | "7. Embeddings"
  | "8. Document Loaders"
  | "9. Text Splitters"
  | "10. Retrievers"
  | "11. Output Parsers"
  | "12. AI Tools";

export type AppGroup =
  | "1. Google"
  | "2. Microsoft"
  | "3. Communication"
  | "4. Developer Tools"
  | "5. Project Management"
  | "6. CRM & Marketing"
  | "7. E-commerce"
  | "8. Database"
  | "9. Cloud & Storage"
  | "10. Other Applications";

export type DataGroup =
  | "1. Edit / Create Data"
  | "2. Filter / Select Data"
  | "3. Conditional Data Routing"
  | "4. Combine / Merge Data"
  | "5. Split / Iterate Data"
  | "6. Sort / Group"
  | "7. Date & Time"
  | "8. File Conversion"
  | "9. Text / Markup Processing"
  | "10. Structured Data Processing"
  | "11. Encoding / Compression / Security";

export type N8nCatalogItem = {
  id: string;
  name: string;
  subtitle: string;
  category: CatalogCategory;
  triggerGroup?: TriggerGroup;
  aiGroup?: AiGroup;
  appGroup?: AppGroup;
  dataGroup?: DataGroup;
  kind: NodeKind;
  color: string;
  actions?: string[];
  defaultAction?: string;
  isAiAgent?: boolean;
  isSwitch?: boolean;
  subRole?: SubPortRole;
};

export const CATALOG_CATEGORIES: { id: CatalogCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "trigger", label: "Trigger Nodes" },
  { id: "ai", label: "Advanced AI" },
  { id: "app", label: "Actions in an App" },
  { id: "data", label: "Data Transformation" },
  { id: "flow", label: "Flow" },
  { id: "core", label: "Core" },
  { id: "human", label: "Human in the Loop" },
  { id: "database", label: "Databases" },
];

export const N8N_CATALOG: N8nCatalogItem[] = [
  // 1. TRIGGER NODES
  // A. Core Triggers
  {
    id: "manual",
    name: "Manual Trigger",
    subtitle: "Runs the flow on clicking a button",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#4f46e5",
    actions: ["Execute manually"],
    defaultAction: "Execute manually",
  },
  {
    id: "schedule",
    name: "Schedule Trigger",
    subtitle: "Runs the flow every day, hour, or custom interval",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#0f9d58",
    actions: ["Every 5 minutes", "Every hour", "Daily at 09:00", "Weekly on Monday"],
    defaultAction: "Every hour",
  },
  {
    id: "webhook",
    name: "Webhook",
    subtitle: "Runs the flow on receiving an HTTP request",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#ff6d5a",
    actions: ["POST /hook/lead-triage", "GET /hook/status", "PUT /hook/update"],
    defaultAction: "POST /hook/lead-triage",
  },
  {
    id: "form_trigger",
    name: "Form Trigger",
    subtitle: "Generate webforms and pass submitted responses",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#ec4899",
    actions: ["On form submission"],
    defaultAction: "On form submission",
  },
  {
    id: "chat_trigger",
    name: "Chat Trigger",
    subtitle: "Start workflow on incoming chat message",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#8b5cf6",
    actions: ["On chat message received", "Embedded chat widget"],
    defaultAction: "On chat message received",
  },
  {
    id: "email_trigger",
    name: "Email Trigger (IMAP)",
    subtitle: "Trigger when a new email arrives via IMAP",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#ea4335",
    actions: ["On new email", "On unread email"],
    defaultAction: "On new email",
  },
  {
    id: "error_trigger",
    name: "Error Trigger",
    subtitle: "Triggers when another workflow fails",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#dc2626",
    actions: ["On workflow error"],
    defaultAction: "On workflow error",
  },
  {
    id: "subworkflow_trigger",
    name: "Execute Sub-workflow Trigger",
    subtitle: "Called by another workflow via Execute Sub-workflow",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#4f46e5",
    actions: ["When executed by another workflow"],
    defaultAction: "When executed by another workflow",
  },
  {
    id: "local_file_trigger",
    name: "Local File Trigger",
    subtitle: "Watch local folder for file add/change/delete",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#0ea5e9",
    actions: ["On file created", "On file modified", "On file deleted"],
    defaultAction: "On file created",
  },
  {
    id: "mqtt_trigger",
    name: "MQTT Trigger",
    subtitle: "Subscribe to MQTT broker topics",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#6366f1",
    actions: ["On MQTT message"],
    defaultAction: "On MQTT message",
  },
  {
    id: "webhook_trigger",
    name: "Webhook Trigger",
    subtitle: "Dedicated inbound webhook endpoint listener",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#f97316",
    actions: ["Listen on webhook URL"],
    defaultAction: "Listen on webhook URL",
  },
  {
    id: "n8n_trigger",
    name: "n8n Trigger",
    subtitle: "Triggers on n8n instance lifecycle events",
    category: "trigger",
    triggerGroup: "A. Core Triggers",
    kind: "manual",
    color: "#ff6d5a",
    actions: ["On workflow activated", "On instance started"],
    defaultAction: "On workflow activated",
  },

  // B. Application Triggers
  {
    id: "trigger_google_apps",
    name: "Google Apps",
    subtitle: "Gmail, Google Sheets, Drive & Calendar events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#4285f4",
    actions: ["On new Gmail message", "On Google Sheet row added", "On Drive file uploaded"],
    defaultAction: "On new Gmail message",
  },
  {
    id: "trigger_microsoft_apps",
    name: "Microsoft Apps",
    subtitle: "Outlook, Teams, OneDrive & SharePoint events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#0078d4",
    actions: ["On Outlook email", "On Teams message", "On OneDrive file"],
    defaultAction: "On Outlook email",
  },
  {
    id: "trigger_comm_apps",
    name: "Communication Apps",
    subtitle: "Slack, Discord, Telegram & WhatsApp events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#4a154b",
    actions: ["On Slack message", "On Telegram message", "On Discord message", "On WhatsApp message"],
    defaultAction: "On Slack message",
  },
  {
    id: "trigger_pm_apps",
    name: "Project Management Apps",
    subtitle: "Jira, Linear, Notion, Trello & Asana events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#0052cc",
    actions: ["On Jira issue created", "On Linear issue updated", "On Notion page added"],
    defaultAction: "On Jira issue created",
  },
  {
    id: "trigger_dev_tools",
    name: "Developer Tools",
    subtitle: "GitHub, GitLab, Bitbucket & Sentry events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#24292f",
    actions: ["On GitHub PR/Issue", "On GitLab pipeline", "On Sentry alert"],
    defaultAction: "On GitHub PR/Issue",
  },
  {
    id: "trigger_crm_apps",
    name: "CRM & Marketing Apps",
    subtitle: "HubSpot, Salesforce, Mailchimp & Pipedrive",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#ff7a59",
    actions: ["On HubSpot contact created", "On Salesforce lead", "On Mailchimp subscribe"],
    defaultAction: "On HubSpot contact created",
  },
  {
    id: "trigger_ecom_apps",
    name: "E-commerce Apps",
    subtitle: "Shopify, Stripe, WooCommerce & Razorpay",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#95bf47",
    actions: ["On Shopify order", "On Stripe payment succeeded", "On Razorpay capture"],
    defaultAction: "On Shopify order",
  },
  {
    id: "trigger_db_apps",
    name: "Database & Storage Apps",
    subtitle: "Postgres, Supabase, Airtable, MongoDB & S3",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#336791",
    actions: ["On Postgres row insert", "On Supabase event", "On Airtable record", "On S3 object created"],
    defaultAction: "On Postgres row insert",
  },
  {
    id: "trigger_other_saas",
    name: "Other SaaS Apps",
    subtitle: "Typeform, Calendly, Zendesk & Intercom events",
    category: "trigger",
    triggerGroup: "B. Application Triggers",
    kind: "manual",
    color: "#0d9488",
    actions: ["On Typeform submit", "On Calendly booking", "On Zendesk ticket"],
    defaultAction: "On Typeform submit",
  },

  // C. Custom Triggers
  {
    id: "custom_webhook",
    name: "Custom Webhook",
    subtitle: "Custom HTTP route, headers & HMAC verification",
    category: "trigger",
    triggerGroup: "C. Custom Triggers",
    kind: "manual",
    color: "#ff6d5a",
    actions: ["Custom POST endpoint", "Custom signed webhook"],
    defaultAction: "Custom POST endpoint",
  },
  {
    id: "polling_trigger",
    name: "Polling Trigger",
    subtitle: "Poll any external API endpoint at intervals",
    category: "trigger",
    triggerGroup: "C. Custom Triggers",
    kind: "manual",
    color: "#0284c7",
    actions: ["Poll every 1 min", "Poll every 5 min", "Poll with cursor"],
    defaultAction: "Poll every 5 min",
  },
  {
    id: "event_based_trigger",
    name: "Event-based Trigger",
    subtitle: "Listen to custom internal or pub/sub events",
    category: "trigger",
    triggerGroup: "C. Custom Triggers",
    kind: "manual",
    color: "#7c3aed",
    actions: ["On custom event"],
    defaultAction: "On custom event",
  },
  {
    id: "schedule_based_trigger",
    name: "Schedule-based Trigger",
    subtitle: "Advanced cron expression with timezone rules",
    category: "trigger",
    triggerGroup: "C. Custom Triggers",
    kind: "manual",
    color: "#059669",
    actions: ["Custom Cron (Asia/Kolkata)", "Business hours only"],
    defaultAction: "Custom Cron (Asia/Kolkata)",
  },
  {
    id: "custom_node_trigger",
    name: "Custom Node Trigger",
    subtitle: "User-defined custom SDK / plugin trigger node",
    category: "trigger",
    triggerGroup: "C. Custom Triggers",
    kind: "manual",
    color: "#64748b",
    actions: ["Run custom trigger"],
    defaultAction: "Run custom trigger",
  },

  // 2. ADVANCED AI
  // 1. AI Agents
  {
    id: "ai_agent",
    name: "AI Agent",
    subtitle: "Generates an action plan and executes tools",
    category: "ai",
    aiGroup: "1. AI Agents",
    kind: "notify",
    color: "#7c3aed",
    isAiAgent: true,
    actions: ["Tools Agent", "Conversational Agent", "ReAct Agent", "SQL Agent"],
    defaultAction: "Tools Agent",
  },
  // 2. AI Chains
  {
    id: "basic_llm_chain",
    name: "Basic LLM Chain",
    subtitle: "A simple chain to prompt a large language model",
    category: "ai",
    aiGroup: "2. AI Chains",
    kind: "notify",
    color: "#6366f1",
    actions: ["Prompt LLM", "Structured output"],
    defaultAction: "Prompt LLM",
  },
  {
    id: "summarization_chain",
    name: "Summarization Chain",
    subtitle: "Summarize long documents or text chunks",
    category: "ai",
    aiGroup: "2. AI Chains",
    kind: "notify",
    color: "#0ea5e9",
    actions: ["Map Reduce", "Stuff", "Refine"],
    defaultAction: "Map Reduce",
  },
  {
    id: "qa_chain",
    name: "Question and Answer Chain",
    subtitle: "Answer questions using retrieved documents",
    category: "ai",
    aiGroup: "2. AI Chains",
    kind: "notify",
    color: "#14b8a6",
    actions: ["Answer from Vector Store"],
    defaultAction: "Answer from Vector Store",
  },
  // 3. AI Information Processing
  {
    id: "info_extractor",
    name: "Information Extractor",
    subtitle: "Extract structured JSON fields from text",
    category: "ai",
    aiGroup: "3. AI Information Processing",
    kind: "set",
    color: "#0ea5e9",
    actions: ["Extract schema fields"],
    defaultAction: "Extract schema fields",
  },
  {
    id: "text_classifier",
    name: "Text Classifier",
    subtitle: "Classify text into custom categories",
    category: "ai",
    aiGroup: "3. AI Information Processing",
    kind: "if",
    color: "#8b5cf6",
    actions: ["Classify sentiment", "Classify intent", "Custom categories"],
    defaultAction: "Classify intent",
  },
  {
    id: "sentiment_analysis",
    name: "Sentiment Analysis",
    subtitle: "Detect positive, neutral, or negative sentiment",
    category: "ai",
    aiGroup: "3. AI Information Processing",
    kind: "if",
    color: "#f59e0b",
    actions: ["Analyze sentiment"],
    defaultAction: "Analyze sentiment",
  },
  // 4. Language Models (LLMs)
  {
    id: "openai",
    name: "OpenAI Chat Model",
    subtitle: "GPT-4o, o1, o3-mini & assistants",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#10a37f",
    subRole: "chat_model",
    actions: ["gpt-4o", "gpt-4o-mini", "o3-mini"],
    defaultAction: "gpt-4o",
  },
  {
    id: "anthropic",
    name: "Anthropic Chat Model",
    subtitle: "Claude 3.7 Sonnet & Haiku models",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#d97757",
    subRole: "chat_model",
    actions: ["claude-3.7-sonnet", "claude-3.5-haiku"],
    defaultAction: "claude-3.7-sonnet",
  },
  {
    id: "gemini",
    name: "Google Gemini Chat Model",
    subtitle: "Gemini 2.5 Pro & Flash multimodal",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#1a73e8",
    subRole: "chat_model",
    actions: ["gemini-2.5-pro", "gemini-2.5-flash"],
    defaultAction: "gemini-2.5-pro",
  },
  {
    id: "groq_llm",
    name: "Groq Chat Model",
    subtitle: "Ultra-fast LPU inference (Llama, Mixtral)",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#f97316",
    subRole: "chat_model",
    actions: ["llama-3.3-70b-versatile", "mixtral-8x7b"],
    defaultAction: "llama-3.3-70b-versatile",
  },
  {
    id: "ollama_llm",
    name: "Ollama Chat Model",
    subtitle: "Run local open-source LLMs",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#334155",
    subRole: "chat_model",
    actions: ["llama3.2", "deepseek-r1", "qwen2.5"],
    defaultAction: "llama3.2",
  },
  {
    id: "deepseek_llm",
    name: "DeepSeek Chat Model",
    subtitle: "DeepSeek-V3 & DeepSeek-R1 reasoning models",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#4f46e5",
    subRole: "chat_model",
    actions: ["deepseek-chat", "deepseek-reasoner"],
    defaultAction: "deepseek-chat",
  },
  {
    id: "mistral_llm",
    name: "Mistral Cloud Chat Model",
    subtitle: "Mistral Large, Nemo & Codestral models",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#f97316",
    subRole: "chat_model",
    actions: ["mistral-large-latest", "codestral-latest"],
    defaultAction: "mistral-large-latest",
  },
  {
    id: "azure_openai_llm",
    name: "Azure OpenAI Chat Model",
    subtitle: "Enterprise-hosted OpenAI models on Azure",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#0078d4",
    subRole: "chat_model",
    actions: ["gpt-4o (Azure)", "gpt-4-turbo (Azure)"],
    defaultAction: "gpt-4o (Azure)",
  },
  {
    id: "cohere_llm",
    name: "Cohere Chat Model",
    subtitle: "Command R+ enterprise RAG models",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#39594d",
    subRole: "chat_model",
    actions: ["command-r-plus", "command-r"],
    defaultAction: "command-r-plus",
  },
  {
    id: "huggingface_llm",
    name: "Hugging Face Model",
    subtitle: "Inference API for open-source models",
    category: "ai",
    aiGroup: "4. Language Models (LLMs)",
    kind: "notify",
    color: "#ffd21e",
    subRole: "chat_model",
    actions: ["Inference Endpoint"],
    defaultAction: "Inference Endpoint",
  },
  // 5. Memory
  {
    id: "memory",
    name: "Simple Memory",
    subtitle: "Window buffer memory for recent chat turns",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#6366f1",
    subRole: "memory",
    actions: ["Window Buffer (10 turns)", "Window Buffer (25 turns)"],
    defaultAction: "Window Buffer (10 turns)",
  },
  {
    id: "postgres_memory",
    name: "Postgres Chat Memory",
    subtitle: "Persist AI chat history in PostgreSQL",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#336791",
    subRole: "memory",
    actions: ["Load & save session history"],
    defaultAction: "Load & save session history",
  },
  {
    id: "redis_memory",
    name: "Redis Chat Memory",
    subtitle: "Fast TTL-backed chat memory in Redis",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#dc382d",
    subRole: "memory",
    actions: ["Store with 24h TTL"],
    defaultAction: "Store with 24h TTL",
  },
  {
    id: "mongo_memory",
    name: "MongoDB Chat Memory",
    subtitle: "Store conversation history in MongoDB",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#47a248",
    subRole: "memory",
    actions: ["Persist collection messages"],
    defaultAction: "Persist collection messages",
  },
  {
    id: "zep_memory",
    name: "Zep Chat Memory",
    subtitle: "Long-term memory & fact extraction for AI agents",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#6366f1",
    subRole: "memory",
    actions: ["Store & summarize session"],
    defaultAction: "Store & summarize session",
  },
  {
    id: "motorhead_memory",
    name: "Motorhead Memory",
    subtitle: "Incremental memory server for LLM chat",
    category: "ai",
    aiGroup: "5. Memory",
    kind: "set",
    color: "#0ea5e9",
    subRole: "memory",
    actions: ["Manage session memory"],
    defaultAction: "Manage session memory",
  },
  // 6. Vector Stores
  {
    id: "vector_store",
    name: "In-Memory Vector Store",
    subtitle: "Store and retrieve document embeddings (RAG)",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#0284c7",
    subRole: "tool",
    actions: ["Retrieve top 5 chunks", "Insert documents"],
    defaultAction: "Retrieve top 5 chunks",
  },
  {
    id: "pinecone_vs",
    name: "Pinecone Vector Store",
    subtitle: "Managed cloud vector database for RAG",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#111827",
    subRole: "tool",
    actions: ["Query vectors", "Upsert documents"],
    defaultAction: "Query vectors",
  },
  {
    id: "qdrant_vs",
    name: "Qdrant Vector Store",
    subtitle: "High-performance vector similarity search",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#dc2626",
    subRole: "tool",
    actions: ["Search collection", "Upsert points"],
    defaultAction: "Search collection",
  },
  {
    id: "pgvector_vs",
    name: "PGVector Store",
    subtitle: "PostgreSQL vector similarity search",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#336791",
    subRole: "tool",
    actions: ["Similarity search", "Insert embeddings"],
    defaultAction: "Similarity search",
  },
  {
    id: "supabase_vs",
    name: "Supabase Vector Store",
    subtitle: "Supabase pgvector RAG retrieval & upsert",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#3ecf8e",
    subRole: "tool",
    actions: ["Similarity search", "Insert documents"],
    defaultAction: "Similarity search",
  },
  {
    id: "weaviate_vs",
    name: "Weaviate Vector Store",
    subtitle: "Hybrid semantic & keyword vector search",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#00c853",
    subRole: "tool",
    actions: ["Query objects", "Insert objects"],
    defaultAction: "Query objects",
  },
  {
    id: "chroma_vs",
    name: "Chroma Vector Store",
    subtitle: "Open-source AI-native embedding database",
    category: "ai",
    aiGroup: "6. Vector Stores",
    kind: "filter",
    color: "#f59e0b",
    subRole: "tool",
    actions: ["Query collection", "Add documents"],
    defaultAction: "Query collection",
  },
  // 7. Embeddings
  {
    id: "embeddings",
    name: "OpenAI Embeddings",
    subtitle: "Convert text into vector embeddings",
    category: "ai",
    aiGroup: "7. Embeddings",
    kind: "set",
    color: "#10a37f",
    actions: ["text-embedding-3-small", "text-embedding-3-large"],
    defaultAction: "text-embedding-3-small",
  },
  {
    id: "gemini_embeddings",
    name: "Google Gemini Embeddings",
    subtitle: "Generate embeddings using Gemini",
    category: "ai",
    aiGroup: "7. Embeddings",
    kind: "set",
    color: "#1a73e8",
    actions: ["text-embedding-004"],
    defaultAction: "text-embedding-004",
  },
  {
    id: "cohere_embeddings",
    name: "Cohere Embeddings",
    subtitle: "Multilingual embed-v3 vector embeddings",
    category: "ai",
    aiGroup: "7. Embeddings",
    kind: "set",
    color: "#39594d",
    actions: ["embed-english-v3.0", "embed-multilingual-v3.0"],
    defaultAction: "embed-english-v3.0",
  },
  {
    id: "ollama_embeddings",
    name: "Ollama Embeddings",
    subtitle: "Local embeddings via nomic-embed-text",
    category: "ai",
    aiGroup: "7. Embeddings",
    kind: "set",
    color: "#334155",
    actions: ["nomic-embed-text"],
    defaultAction: "nomic-embed-text",
  },
  // 8. Document Loaders
  {
    id: "pdf_loader",
    name: "PDF / Default Data Loader",
    subtitle: "Load PDF, CSV, JSON & binary documents",
    category: "ai",
    aiGroup: "8. Document Loaders",
    kind: "set",
    color: "#ea580c",
    actions: ["Load PDF", "Load CSV", "Load JSON", "Load Text"],
    defaultAction: "Load PDF",
  },
  // 9. Text Splitters
  {
    id: "text_splitter",
    name: "Recursive Character Text Splitter",
    subtitle: "Split documents into chunks for RAG",
    category: "ai",
    aiGroup: "9. Text Splitters",
    kind: "set",
    color: "#0d9488",
    actions: ["Chunk size 1000 / Overlap 200"],
    defaultAction: "Chunk size 1000 / Overlap 200",
  },
  {
    id: "token_splitter",
    name: "Token / Markdown Text Splitter",
    subtitle: "Split text by LLM token count or Markdown headers",
    category: "ai",
    aiGroup: "9. Text Splitters",
    kind: "set",
    color: "#0284c7",
    actions: ["Token Splitter", "Markdown Text Splitter", "Character Splitter"],
    defaultAction: "Token Splitter",
  },
  // 10. Retrievers
  {
    id: "vector_retriever",
    name: "Vector Store Retriever",
    subtitle: "Retrieve relevant chunks from vector store",
    category: "ai",
    aiGroup: "10. Retrievers",
    kind: "filter",
    color: "#2563eb",
    actions: ["Vector Store Retriever", "MultiQuery Retriever"],
    defaultAction: "Vector Store Retriever",
  },
  // 11. Output Parsers
  {
    id: "output_parser",
    name: "Structured Output Parser",
    subtitle: "Enforce strict JSON schema on LLM output",
    category: "ai",
    aiGroup: "11. Output Parsers",
    kind: "set",
    color: "#7c3aed",
    actions: ["Structured JSON", "Auto-fixing", "Item List"],
    defaultAction: "Structured JSON",
  },
  // 12. AI Tools
  {
    id: "calculator_tool",
    name: "Calculator",
    subtitle: "Perform exact mathematical calculations",
    category: "ai",
    aiGroup: "12. AI Tools",
    kind: "set",
    color: "#059669",
    subRole: "tool",
    actions: ["Evaluate expression"],
    defaultAction: "Evaluate expression",
  },
  {
    id: "wikipedia_tool",
    name: "Wikipedia / SerpAPI Tool",
    subtitle: "Search web & knowledge bases for the agent",
    category: "ai",
    aiGroup: "12. AI Tools",
    kind: "notify",
    color: "#0284c7",
    subRole: "tool",
    actions: ["Search Wikipedia", "Search Google (SerpAPI)", "Tavily Search"],
    defaultAction: "Search Wikipedia",
  },
  {
    id: "mcp_client_tool",
    name: "MCP Client Tool",
    subtitle: "Connect external Model Context Protocol tools",
    category: "ai",
    aiGroup: "12. AI Tools",
    kind: "notify",
    color: "#7c3aed",
    subRole: "tool",
    actions: ["Call MCP tool"],
    defaultAction: "Call MCP tool",
  },

  // 3. ACTIONS IN AN APP
  // 1. Google
  {
    id: "gmail",
    name: "Gmail",
    subtitle: "Send, read, reply & label emails",
    category: "app",
    appGroup: "1. Google",
    kind: "notify",
    color: "#ea4335",
    subRole: "tool",
    actions: ["Send a message", "Get many messages", "Reply to thread", "Add label"],
    defaultAction: "Send a message",
  },
  {
    id: "google_sheets",
    name: "Google Sheets",
    subtitle: "Append, read & update spreadsheet rows",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#0f9d58",
    subRole: "tool",
    actions: ["Append row", "Get rows", "Update row", "Clear sheet"],
    defaultAction: "Append row",
  },
  {
    id: "google_drive",
    name: "Google Drive",
    subtitle: "Upload, share & search Drive files",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#4285f4",
    actions: ["Upload file", "Create folder", "Share file", "Search files"],
    defaultAction: "Upload file",
  },
  {
    id: "google_calendar",
    name: "Google Calendar",
    subtitle: "Create & manage calendar events",
    category: "app",
    appGroup: "1. Google",
    kind: "notify",
    color: "#1a73e8",
    actions: ["Create event", "Get availability", "Update event"],
    defaultAction: "Create event",
  },
  {
    id: "google_docs",
    name: "Google Docs",
    subtitle: "Create & update Google Docs documents",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#4285f4",
    actions: ["Create document", "Update document", "Get document"],
    defaultAction: "Create document",
  },
  {
    id: "google_slides",
    name: "Google Slides",
    subtitle: "Create & edit presentations",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#f4b400",
    actions: ["Create presentation", "Replace text"],
    defaultAction: "Create presentation",
  },
  {
    id: "google_tasks",
    name: "Google Tasks",
    subtitle: "Create & complete Google Tasks",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#4285f4",
    actions: ["Create task", "Get tasks", "Update task"],
    defaultAction: "Create task",
  },
  {
    id: "google_contacts",
    name: "Google Contacts",
    subtitle: "Create, update & search contacts",
    category: "app",
    appGroup: "1. Google",
    kind: "set",
    color: "#4285f4",
    actions: ["Create contact", "Get contacts", "Update contact"],
    defaultAction: "Create contact",
  },
  {
    id: "google_analytics",
    name: "Google Analytics",
    subtitle: "Run GA4 reports & fetch metrics",
    category: "app",
    appGroup: "1. Google",
    kind: "filter",
    color: "#e37400",
    actions: ["Get report"],
    defaultAction: "Get report",
  },
  // 2. Microsoft
  {
    id: "ms_outlook",
    name: "Microsoft Outlook",
    subtitle: "Send, read & manage Outlook emails",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "notify",
    color: "#0078d4",
    actions: ["Send email", "Get messages", "Create draft"],
    defaultAction: "Send email",
  },
  {
    id: "ms_teams",
    name: "Microsoft Teams",
    subtitle: "Post messages to Teams channels & chats",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "notify",
    color: "#6264a7",
    actions: ["Post to channel", "Create chat message"],
    defaultAction: "Post to channel",
  },
  {
    id: "ms_excel",
    name: "Microsoft Excel",
    subtitle: "Add rows & read Excel workbooks",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "set",
    color: "#217346",
    actions: ["Append row", "Get rows", "Update table"],
    defaultAction: "Append row",
  },
  {
    id: "ms_onedrive",
    name: "Microsoft OneDrive",
    subtitle: "Upload, download & share OneDrive files",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "set",
    color: "#0078d4",
    actions: ["Upload file", "Download file", "Search files"],
    defaultAction: "Upload file",
  },
  {
    id: "ms_sharepoint",
    name: "Microsoft SharePoint",
    subtitle: "Manage SharePoint lists & documents",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "set",
    color: "#036c70",
    actions: ["Create item", "Upload file"],
    defaultAction: "Create item",
  },
  {
    id: "ms_todo",
    name: "Microsoft To Do",
    subtitle: "Create & manage To Do tasks",
    category: "app",
    appGroup: "2. Microsoft",
    kind: "set",
    color: "#2564cf",
    actions: ["Create task", "Get tasks"],
    defaultAction: "Create task",
  },
  // 3. Communication
  {
    id: "telegram",
    name: "Telegram",
    subtitle: "Send bot messages, photos & keyboards",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#26a5e4",
    actions: ["Send text message", "Send photo", "Answer callback"],
    defaultAction: "Send text message",
  },
  {
    id: "slack",
    name: "Slack",
    subtitle: "Post messages, DMs & manage channels",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#4a154b",
    subRole: "tool",
    actions: ["Send a message", "Send DM", "Create channel", "Upload file"],
    defaultAction: "Send a message",
  },
  {
    id: "discord",
    name: "Discord",
    subtitle: "Send channel messages & embeds",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#5865f2",
    actions: ["Send message", "Send embed", "Add role"],
    defaultAction: "Send message",
  },
  {
    id: "whatsapp",
    name: "WhatsApp Business Cloud",
    subtitle: "Send template & session messages",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#25d366",
    actions: ["Send message", "Send template"],
    defaultAction: "Send message",
  },
  {
    id: "twilio",
    name: "Twilio",
    subtitle: "Send SMS & programmable voice calls",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#f22f46",
    actions: ["Send SMS", "Make call"],
    defaultAction: "Send SMS",
  },
  {
    id: "signal",
    name: "Signal",
    subtitle: "Send encrypted Signal messages",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#3a76f0",
    actions: ["Send message"],
    defaultAction: "Send message",
  },
  {
    id: "mattermost",
    name: "Mattermost",
    subtitle: "Post messages to Mattermost channels",
    category: "app",
    appGroup: "3. Communication",
    kind: "notify",
    color: "#0058cc",
    actions: ["Post message", "Create channel"],
    defaultAction: "Post message",
  },
  // 4. Developer Tools
  {
    id: "github",
    name: "GitHub",
    subtitle: "Issues, pull requests & workflows",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#24292f",
    subRole: "tool",
    actions: ["Create issue", "Comment on PR", "Trigger workflow", "Get repository"],
    defaultAction: "Create issue",
  },
  {
    id: "gitlab",
    name: "GitLab",
    subtitle: "Manage issues, MRs & pipelines",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#fc6d26",
    actions: ["Create issue", "Trigger pipeline"],
    defaultAction: "Create issue",
  },
  {
    id: "jira",
    name: "Jira",
    subtitle: "Create & transition Jira issues",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#0052cc",
    actions: ["Create issue", "Update status", "Add comment"],
    defaultAction: "Create issue",
  },
  {
    id: "linear",
    name: "Linear",
    subtitle: "Create & update engineering issues",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#5e6ad2",
    actions: ["Create issue", "Update issue"],
    defaultAction: "Create issue",
  },
  {
    id: "bitbucket",
    name: "Bitbucket",
    subtitle: "Repositories, pull requests & pipelines",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#0052cc",
    actions: ["Create PR", "Get repository"],
    defaultAction: "Create PR",
  },
  {
    id: "sentry",
    name: "Sentry",
    subtitle: "Inspect issues, events & releases",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "filter",
    color: "#362d59",
    actions: ["Get issue", "Resolve issue"],
    defaultAction: "Get issue",
  },
  {
    id: "jenkins",
    name: "Jenkins",
    subtitle: "Trigger & monitor Jenkins CI builds",
    category: "app",
    appGroup: "4. Developer Tools",
    kind: "notify",
    color: "#d24939",
    actions: ["Trigger job", "Get build status"],
    defaultAction: "Trigger job",
  },
  // 5. Project Management
  {
    id: "notion",
    name: "Notion",
    subtitle: "Create pages & query Notion databases",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#111827",
    subRole: "tool",
    actions: ["Create database page", "Update page", "Query database"],
    defaultAction: "Create database page",
  },
  {
    id: "trello",
    name: "Trello",
    subtitle: "Create & move Trello cards and lists",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#0079bf",
    actions: ["Create card", "Move card", "Get lists"],
    defaultAction: "Create card",
  },
  {
    id: "clickup",
    name: "ClickUp",
    subtitle: "Create tasks, lists & comments",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#7b68ee",
    actions: ["Create task", "Update task"],
    defaultAction: "Create task",
  },
  {
    id: "airtable",
    name: "Airtable",
    subtitle: "Create, update & search base records",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#18bfff",
    actions: ["Create record", "Update record", "Search records"],
    defaultAction: "Create record",
  },
  {
    id: "asana",
    name: "Asana",
    subtitle: "Create & update Asana tasks & projects",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#f06a6a",
    actions: ["Create task", "Update task"],
    defaultAction: "Create task",
  },
  {
    id: "monday",
    name: "Monday.com",
    subtitle: "Manage boards, items & columns",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#ff3d57",
    actions: ["Create item", "Change column value"],
    defaultAction: "Create item",
  },
  {
    id: "todoist",
    name: "Todoist",
    subtitle: "Create, complete & list Todoist tasks",
    category: "app",
    appGroup: "5. Project Management",
    kind: "set",
    color: "#e44332",
    actions: ["Create task", "Close task"],
    defaultAction: "Create task",
  },
  // 6. CRM & Marketing
  {
    id: "hubspot",
    name: "HubSpot",
    subtitle: "Contacts, deals & CRM pipelines",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#ff7a59",
    actions: ["Create or update contact", "Create deal", "Log engagement"],
    defaultAction: "Create or update contact",
  },
  {
    id: "salesforce",
    name: "Salesforce",
    subtitle: "Leads, accounts & opportunities",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#00a1e0",
    actions: ["Create lead", "Update opportunity", "SOQL query"],
    defaultAction: "Create lead",
  },
  {
    id: "mailchimp",
    name: "Mailchimp",
    subtitle: "Manage subscribers & email campaigns",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#ffe01b",
    actions: ["Add subscriber", "Send campaign"],
    defaultAction: "Add subscriber",
  },
  {
    id: "pipedrive",
    name: "Pipedrive",
    subtitle: "Manage deals, persons & activities",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#1b1b1b",
    actions: ["Create deal", "Create person"],
    defaultAction: "Create deal",
  },
  {
    id: "zoho_crm",
    name: "Zoho CRM",
    subtitle: "Leads, contacts & deals in Zoho CRM",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#e42527",
    actions: ["Create lead", "Update record"],
    defaultAction: "Create lead",
  },
  {
    id: "activecampaign",
    name: "ActiveCampaign",
    subtitle: "Contacts, tags & email automations",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#356ae6",
    actions: ["Create contact", "Add tag"],
    defaultAction: "Create contact",
  },
  {
    id: "brevo",
    name: "Brevo",
    subtitle: "Send transactional emails & SMS",
    category: "app",
    appGroup: "6. CRM & Marketing",
    kind: "notify",
    color: "#0b996e",
    actions: ["Send email", "Create contact"],
    defaultAction: "Send email",
  },
  // 7. E-commerce
  {
    id: "shopify",
    name: "Shopify",
    subtitle: "Orders, products & inventory sync",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "set",
    color: "#95bf47",
    actions: ["Get order", "Update product", "Fulfill order"],
    defaultAction: "Get order",
  },
  {
    id: "woocommerce",
    name: "WooCommerce",
    subtitle: "Manage WooCommerce orders & products",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "set",
    color: "#96588a",
    actions: ["Get order", "Create product", "Update order"],
    defaultAction: "Get order",
  },
  {
    id: "stripe",
    name: "Stripe",
    subtitle: "Customers, invoices & payment intents",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "notify",
    color: "#635bff",
    actions: ["Create customer", "Create invoice", "Refund charge"],
    defaultAction: "Create invoice",
  },
  {
    id: "magento",
    name: "Magento",
    subtitle: "Orders, customers & catalog products",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "set",
    color: "#ee672f",
    actions: ["Get order", "Update product"],
    defaultAction: "Get order",
  },
  {
    id: "paypal",
    name: "PayPal",
    subtitle: "Create payouts & inspect transactions",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "notify",
    color: "#003087",
    actions: ["Create payout", "Get payment"],
    defaultAction: "Create payout",
  },
  {
    id: "square",
    name: "Square",
    subtitle: "Payments, orders & POS catalog",
    category: "app",
    appGroup: "7. E-commerce",
    kind: "notify",
    color: "#111827",
    actions: ["Create payment", "Get order"],
    defaultAction: "Create payment",
  },
  // 9. Cloud & Storage
  {
    id: "aws_s3",
    name: "AWS S3",
    subtitle: "Upload, download & list S3 objects",
    category: "app",
    appGroup: "9. Cloud & Storage",
    kind: "set",
    color: "#ff9900",
    actions: ["Upload object", "Get object", "List bucket"],
    defaultAction: "Upload object",
  },
  {
    id: "dropbox",
    name: "Dropbox",
    subtitle: "Upload, download & share Dropbox files",
    category: "app",
    appGroup: "9. Cloud & Storage",
    kind: "set",
    color: "#0061ff",
    actions: ["Upload file", "Download file", "List folder"],
    defaultAction: "Upload file",
  },
  {
    id: "box",
    name: "Box",
    subtitle: "Upload & manage files in Box",
    category: "app",
    appGroup: "9. Cloud & Storage",
    kind: "set",
    color: "#0061d5",
    actions: ["Upload file", "Download file"],
    defaultAction: "Upload file",
  },
  {
    id: "gcs",
    name: "Google Cloud Storage",
    subtitle: "Manage GCS buckets and objects",
    category: "app",
    appGroup: "9. Cloud & Storage",
    kind: "set",
    color: "#4285f4",
    actions: ["Upload object", "Get object"],
    defaultAction: "Upload object",
  },
  {
    id: "ftp",
    name: "FTP / SFTP",
    subtitle: "Transfer files over FTP or SFTP",
    category: "app",
    appGroup: "9. Cloud & Storage",
    kind: "set",
    color: "#475569",
    actions: ["Upload", "Download", "List directory"],
    defaultAction: "Upload",
  },
  // 10. Other Applications
  {
    id: "wordpress",
    name: "WordPress",
    subtitle: "Create & update WordPress posts/pages",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "set",
    color: "#21759b",
    actions: ["Create post", "Update post"],
    defaultAction: "Create post",
  },
  {
    id: "youtube",
    name: "YouTube",
    subtitle: "Upload videos, manage playlists & comments",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "notify",
    color: "#ff0000",
    actions: ["Get video", "Upload video", "List playlist items"],
    defaultAction: "Get video",
  },
  {
    id: "spotify",
    name: "Spotify",
    subtitle: "Manage playlists, tracks & playback",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "notify",
    color: "#1db954",
    actions: ["Add track to playlist", "Search tracks"],
    defaultAction: "Search tracks",
  },
  {
    id: "calendly",
    name: "Calendly",
    subtitle: "Manage scheduling links & events",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "notify",
    color: "#006bff",
    actions: ["Get event", "List invitees"],
    defaultAction: "Get event",
  },
  {
    id: "figma",
    name: "Figma",
    subtitle: "Read Figma files, comments & components",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "set",
    color: "#a259ff",
    actions: ["Get file", "Post comment"],
    defaultAction: "Get file",
  },
  {
    id: "canva",
    name: "Canva",
    subtitle: "Create & export Canva designs",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "set",
    color: "#00c4cc",
    actions: ["Create design", "Export design"],
    defaultAction: "Create design",
  },
  {
    id: "openweathermap",
    name: "OpenWeatherMap",
    subtitle: "Fetch current weather & 5-day forecast",
    category: "app",
    appGroup: "10. Other Applications",
    kind: "filter",
    color: "#eb6e4b",
    actions: ["Current weather", "5-day forecast"],
    defaultAction: "Current weather",
  },

  // 4. DATA TRANSFORMATION
  // 1. Edit / Create Data
  {
    id: "set",
    name: "Edit Fields (Set)",
    subtitle: "Add, update, rename, remove or map JSON fields",
    category: "data",
    dataGroup: "1. Edit / Create Data",
    kind: "set",
    color: "#059669",
    actions: ["Manual Mapping", "JSON Output"],
    defaultAction: "Manual Mapping",
  },
  {
    id: "code",
    name: "Code",
    subtitle: "Run custom JavaScript or Python transformation",
    category: "data",
    dataGroup: "1. Edit / Create Data",
    kind: "set",
    color: "#f59e0b",
    subRole: "tool",
    actions: ["Run JavaScript", "Run Python"],
    defaultAction: "Run JavaScript",
  },
  {
    id: "summarize",
    name: "Summarize",
    subtitle: "Group by fields & compute Count, Sum, Avg, Min, Max",
    category: "data",
    dataGroup: "1. Edit / Create Data",
    kind: "set",
    color: "#0ea5e9",
    actions: ["Count", "Sum", "Average", "Minimum", "Maximum"],
    defaultAction: "Count",
  },
  // 2. Filter / Select Data
  {
    id: "filter",
    name: "Filter",
    subtitle: "Keep items matching String, Number, Date or Boolean rules",
    category: "data",
    dataGroup: "2. Filter / Select Data",
    kind: "filter",
    color: "#0284c7",
    actions: ["Keep matching items", "AND condition group", "OR condition group"],
    defaultAction: "Keep matching items",
  },
  {
    id: "remove_duplicates",
    name: "Remove Duplicates",
    subtitle: "Delete items with identical field values",
    category: "data",
    dataGroup: "2. Filter / Select Data",
    kind: "filter",
    color: "#0891b2",
    actions: ["Compare all fields", "Compare selected fields"],
    defaultAction: "Compare selected fields",
  },
  {
    id: "limit",
    name: "Limit",
    subtitle: "Restrict the number of items (first N / last N)",
    category: "data",
    dataGroup: "2. Filter / Select Data",
    kind: "filter",
    color: "#64748b",
    actions: ["Keep first N items", "Keep last N items"],
    defaultAction: "Keep first N items",
  },
  {
    id: "compare_datasets",
    name: "Compare Datasets",
    subtitle: "Compare two inputs for only-in-A, only-in-B, or diffs",
    category: "data",
    dataGroup: "2. Filter / Select Data",
    kind: "if",
    color: "#6366f1",
    actions: ["Compare by key field"],
    defaultAction: "Compare by key field",
  },
  // 5. Split / Iterate Data
  {
    id: "split_out",
    name: "Split Out",
    subtitle: "Turn a list inside an item into separate items",
    category: "data",
    dataGroup: "5. Split / Iterate Data",
    kind: "set",
    color: "#7c3aed",
    actions: ["Split array field"],
    defaultAction: "Split array field",
  },
  // 6. Sort / Group
  {
    id: "sort",
    name: "Sort",
    subtitle: "Change item order (Ascending, Descending, Random)",
    category: "data",
    dataGroup: "6. Sort / Group",
    kind: "set",
    color: "#6366f1",
    actions: ["Ascending", "Descending", "Random"],
    defaultAction: "Ascending",
  },
  {
    id: "aggregate",
    name: "Aggregate",
    subtitle: "Group individual fields or all item data into arrays",
    category: "data",
    dataGroup: "6. Sort / Group",
    kind: "set",
    color: "#0d9488",
    actions: ["Aggregate individual fields", "All item data"],
    defaultAction: "Aggregate individual fields",
  },
  // 7. Date & Time
  {
    id: "date_time",
    name: "Date & Time",
    subtitle: "Parse, format, add/subtract, compare & convert timezone",
    category: "data",
    dataGroup: "7. Date & Time",
    kind: "set",
    color: "#10b981",
    actions: ["Format date", "Add / subtract time", "Parse date", "Compare dates", "Convert timezone"],
    defaultAction: "Format date",
  },
  // 8. File Conversion
  {
    id: "convert_to_file",
    name: "Convert to File",
    subtitle: "Convert JSON items to CSV, XLSX, JSON, HTML or Text",
    category: "data",
    dataGroup: "8. File Conversion",
    kind: "set",
    color: "#2563eb",
    actions: ["Convert to CSV", "Convert to JSON", "Convert to XLSX", "Convert to Text"],
    defaultAction: "Convert to CSV",
  },
  {
    id: "extract_from_file",
    name: "Extract from File",
    subtitle: "Extract data from PDF, CSV, JSON, XLSX or Text files",
    category: "data",
    dataGroup: "8. File Conversion",
    kind: "set",
    color: "#ea580c",
    actions: ["Extract from PDF", "Extract from CSV", "Extract from JSON", "Extract from XLSX"],
    defaultAction: "Extract from PDF",
  },
  // 9. Text / Markup Processing
  {
    id: "html_node",
    name: "HTML",
    subtitle: "Extract HTML content with CSS selectors or generate HTML",
    category: "data",
    dataGroup: "9. Text / Markup Processing",
    kind: "set",
    color: "#e34f26",
    actions: ["Extract HTML content", "Generate HTML template"],
    defaultAction: "Extract HTML content",
  },
  {
    id: "xml_node",
    name: "XML",
    subtitle: "Convert between XML and JSON",
    category: "data",
    dataGroup: "9. Text / Markup Processing",
    kind: "set",
    color: "#f97316",
    actions: ["XML to JSON", "JSON to XML"],
    defaultAction: "XML to JSON",
  },
  {
    id: "markdown_node",
    name: "Markdown",
    subtitle: "Convert Markdown to HTML or HTML to Markdown",
    category: "data",
    dataGroup: "9. Text / Markup Processing",
    kind: "set",
    color: "#334155",
    actions: ["Markdown to HTML", "HTML to Markdown"],
    defaultAction: "Markdown to HTML",
  },
  // 10. Structured Data Processing
  {
    id: "data_validation",
    name: "Data Validation & Cleaning",
    subtitle: "Trim, normalize, validate schema & handle missing fields",
    category: "data",
    dataGroup: "10. Structured Data Processing",
    kind: "filter",
    color: "#0f766e",
    actions: ["Validate JSON schema", "Clean & normalize strings"],
    defaultAction: "Validate JSON schema",
  },
  // 11. Encoding / Compression / Security
  {
    id: "crypto_node",
    name: "Crypto & Encoding",
    subtitle: "Base64, URL encode/decode, SHA256/MD5 hash, HMAC",
    category: "data",
    dataGroup: "11. Encoding / Compression / Security",
    kind: "set",
    color: "#4f46e5",
    actions: ["Hash (SHA256)", "HMAC", "Base64 encode", "Base64 decode"],
    defaultAction: "Hash (SHA256)",
  },
  {
    id: "compression_node",
    name: "Compression",
    subtitle: "Compress or decompress Zip & Gzip binary files",
    category: "data",
    dataGroup: "11. Encoding / Compression / Security",
    kind: "set",
    color: "#64748b",
    actions: ["Compress (Zip)", "Decompress"],
    defaultAction: "Compress (Zip)",
  },

  // 5. FLOW
  {
    id: "if",
    name: "IF",
    subtitle: "Route items to True or False branch",
    category: "flow",
    kind: "if",
    color: "#d97706",
    actions: ["Condition (True / False)"],
    defaultAction: "Condition (True / False)",
  },
  {
    id: "switch",
    name: "Switch",
    subtitle: "Route items depending on defined rules",
    category: "flow",
    kind: "if",
    color: "#b45309",
    isSwitch: true,
    actions: ["Rules mode", "Expression mode"],
    defaultAction: "Rules mode",
  },
  {
    id: "merge",
    name: "Merge",
    subtitle: "Merge data of multiple streams",
    category: "flow",
    kind: "set",
    color: "#0d9488",
    actions: ["Append", "Combine by matching fields", "Choose branch"],
    defaultAction: "Combine by matching fields",
  },
  {
    id: "loop",
    name: "Loop Over Items",
    subtitle: "Split in batches and iterate over items",
    category: "flow",
    kind: "set",
    color: "#7c3aed",
    actions: ["Batch size: 10", "Batch size: 1"],
    defaultAction: "Batch size: 10",
  },
  {
    id: "wait",
    name: "Wait",
    subtitle: "Wait before continuing with execution",
    category: "flow",
    kind: "stop",
    color: "#64748b",
    actions: ["After time interval", "At specified time", "On webhook call"],
    defaultAction: "After time interval",
  },
  {
    id: "stop_error",
    name: "Stop And Error",
    subtitle: "Throw an error in the workflow",
    category: "flow",
    kind: "error",
    color: "#dc2626",
    actions: ["Error message", "Error object"],
    defaultAction: "Error message",
  },
  {
    id: "execute_subworkflow",
    name: "Execute Sub-workflow",
    subtitle: "Execute another workflow from this workflow",
    category: "flow",
    kind: "notify",
    color: "#4f46e5",
    actions: ["Run workflow by ID"],
    defaultAction: "Run workflow by ID",
  },

  // 6. CORE
  {
    id: "http_request",
    name: "HTTP Request",
    subtitle: "Makes an HTTP request and returns the response",
    category: "core",
    kind: "notify",
    color: "#2563eb",
    subRole: "tool",
    actions: ["GET", "POST", "PUT", "DELETE"],
    defaultAction: "GET",
  },
  {
    id: "core_webhook",
    name: "Webhook",
    subtitle: "Listen for HTTP webhook calls",
    category: "core",
    kind: "manual",
    color: "#ff6d5a",
    actions: ["POST /hook", "GET /hook"],
    defaultAction: "POST /hook",
  },
  {
    id: "respond_webhook",
    name: "Respond to Webhook",
    subtitle: "Returns data for a Webhook trigger",
    category: "core",
    kind: "notify",
    color: "#059669",
    actions: ["Respond with JSON", "Respond with Text", "Redirect"],
    defaultAction: "Respond with JSON",
  },
  {
    id: "no_op",
    name: "No Operation",
    subtitle: "No Operation, do nothing (pass through)",
    category: "core",
    kind: "set",
    color: "#94a3b8",
    actions: ["Pass through"],
    defaultAction: "Pass through",
  },
  {
    id: "execute_command",
    name: "Execute Command",
    subtitle: "Execute a command on the host machine",
    category: "core",
    kind: "set",
    color: "#334155",
    actions: ["Run shell command"],
    defaultAction: "Run shell command",
  },
  {
    id: "execution_data",
    name: "Execution Data",
    subtitle: "Save custom key-value data for execution search & logs",
    category: "core",
    kind: "set",
    color: "#0f766e",
    actions: ["Save execution data"],
    defaultAction: "Save execution data",
  },

  // 7. HUMAN IN THE LOOP
  {
    id: "human_approval",
    name: "Approval Gate",
    subtitle: "Pause workflow and ask a human to Approve, Reject, or Cancel",
    category: "human",
    kind: "if",
    color: "#d97706",
    actions: ["In-app review screen", "Email approval link", "Slack interaction", "Microsoft Teams", "Telegram"],
    defaultAction: "In-app review screen",
  },
  {
    id: "ai_tool_approval",
    name: "AI Tool Approval",
    subtitle: "Require human approval before AI Agent executes a tool call",
    category: "human",
    kind: "notify",
    color: "#7c3aed",
    subRole: "tool",
    actions: ["Approve tool arguments", "Edit & approve tool call"],
    defaultAction: "Approve tool arguments",
  },
  {
    id: "review_ai_output",
    name: "Review AI Output",
    subtitle: "Review, edit, or request revision on AI-generated text/JSON",
    category: "human",
    kind: "if",
    color: "#0ea5e9",
    actions: ["Accept / Reject / Revise", "Edit JSON before approval"],
    defaultAction: "Accept / Reject / Revise",
  },
  {
    id: "wait_human_response",
    name: "Wait for Human Response",
    subtitle: "Persist checkpoint and wait for human decision or form reply",
    category: "human",
    kind: "stop",
    color: "#b45309",
    actions: ["Wait for approval decision", "Wait for form reply", "Wait for email reply"],
    defaultAction: "Wait for approval decision",
  },

  // 8. DATABASES & LOGS
  {
    id: "postgres",
    name: "PostgreSQL",
    subtitle: "Execute SQL queries & manage rows",
    category: "database",
    kind: "set",
    color: "#336791",
    subRole: "tool",
    actions: ["Execute SQL query", "Insert rows", "Update rows", "Select rows"],
    defaultAction: "Execute SQL query",
  },
  {
    id: "mysql",
    name: "MySQL",
    subtitle: "Query and update MySQL tables",
    category: "database",
    kind: "set",
    color: "#00758f",
    actions: ["Select rows", "Insert rows", "Execute query"],
    defaultAction: "Select rows",
  },
  {
    id: "mongodb",
    name: "MongoDB",
    subtitle: "Find, insert & aggregate documents",
    category: "database",
    kind: "set",
    color: "#47a248",
    actions: ["Find documents", "Insert document", "Aggregate"],
    defaultAction: "Find documents",
  },
  {
    id: "supabase",
    name: "Supabase",
    subtitle: "Postgres rows, auth & vector storage",
    category: "database",
    kind: "set",
    color: "#3ecf8e",
    actions: ["Insert row", "Get many rows", "Update row", "RPC call"],
    defaultAction: "Insert row",
  },
  {
    id: "redis",
    name: "Redis",
    subtitle: "Get, set & publish in-memory keys",
    category: "database",
    kind: "set",
    color: "#dc382d",
    actions: ["Set key", "Get key", "Publish message"],
    defaultAction: "Set key",
  },
  {
    id: "mssql",
    name: "Microsoft SQL Server",
    subtitle: "Execute T-SQL queries & manage rows",
    category: "database",
    kind: "set",
    color: "#cc2927",
    actions: ["Execute query", "Insert rows", "Update rows"],
    defaultAction: "Execute query",
  },
  {
    id: "sqlite",
    name: "SQLite",
    subtitle: "Query & update local SQLite databases",
    category: "database",
    kind: "set",
    color: "#003b57",
    actions: ["Execute query", "Insert rows"],
    defaultAction: "Execute query",
  },
  {
    id: "db_logs",
    name: "Database & Audit Logs",
    subtitle: "Write structured execution logs to DB",
    category: "database",
    kind: "notify",
    color: "#0f766e",
    actions: ["Log execution event", "Log error & payload", "Write audit trail"],
    defaultAction: "Log execution event",
  },
];

export function findCatalogItem(id?: string): N8nCatalogItem | undefined {
  if (!id) return undefined;
  return N8N_CATALOG.find((item) => item.id === id);
}

export function AppLogo({ id, size = 18 }: { id: string; size?: number }) {
  const s = size;
  switch (id) {
    case "gmail":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M3 6.5V18a1.5 1.5 0 0 0 1.5 1.5H6V10l6 4.5L18 10v9.5h1.5A1.5 1.5 0 0 0 21 18V6.5a1.5 1.5 0 0 0-2.4-1.2L12 10.25 5.4 5.3A1.5 1.5 0 0 0 3 6.5Z" fill="#EA4335" />
        </svg>
      );
    case "google_sheets":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="3" width="16" height="18" rx="2" fill="#0F9D58" />
          <path d="M7 9h10M7 13h10M7 17h10M11 9v8" stroke="#fff" strokeWidth="1.5" />
        </svg>
      );
    case "google_drive":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M8.5 4h7l5 8.5-3.5 6h-10L3.5 12.5 8.5 4Z" stroke="#4285F4" strokeWidth="2" fill="#4285F4" fillOpacity="0.18" />
          <path d="M8.5 4l7 14.5M3.5 12.5h17" stroke="#0F9D58" strokeWidth="1.6" />
        </svg>
      );
    case "slack":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 15a2 2 0 1 1-2-2h2v2Zm1 0a2 2 0 1 1 4 0v5a2 2 0 1 1-4 0v-5Z" fill="#E01E5A" />
          <path d="M9 6a2 2 0 1 1 2-2v2H9Zm0 1a2 2 0 1 1 0 4H4a2 2 0 1 1 0-4h5Z" fill="#36C5F0" />
          <path d="M18 9a2 2 0 1 1 2 2h-2V9Zm-1 0a2 2 0 1 1-4 0V4a2 2 0 1 1 4 0v5Z" fill="#2EB67D" />
          <path d="M15 18a2 2 0 1 1-2 2v-2h2Zm0-1a2 2 0 1 1 0-4h5a2 2 0 1 1 0 4h-5Z" fill="#ECB22E" />
        </svg>
      );
    case "discord":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="5" fill="#5865F2" />
          <circle cx="9.2" cy="12" r="1.6" fill="#fff" />
          <circle cx="14.8" cy="12" r="1.6" fill="#fff" />
        </svg>
      );
    case "telegram":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#26A5E4" />
          <path d="M16.8 7.5 6.8 11.4l3.2 1.1 1.2 3.7 1.9-1.9 2.7 2 1-8.8Z" fill="#fff" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#25D366" />
          <path d="M9.5 8.5c.3-.5.7-.5 1 0l.8 1.5c.2.3.1.7-.2 1l-.5.5c.6 1.1 1.5 2 2.6 2.6l.5-.5c.3-.3.7-.4 1-.2l1.5.8c.5.3.5.7 0 1-.8.8-2.1 1-3.3.5-2.3-1-4.1-2.8-5.1-5.1-.5-1.2-.3-2.5.5-3.3Z" fill="#fff" />
        </svg>
      );
    case "github":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor">
          <path fillRule="evenodd" clipRule="evenodd" d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.47.09.64-.2.64-.45v-1.6c-2.62.57-3.17-1.26-3.17-1.26-.43-1.08-1.04-1.37-1.04-1.37-.85-.58.06-.57.06-.57.94.07 1.44.97 1.44.97.84 1.44 2.2 1.02 2.74.78.08-.6.33-1.02.6-1.25-2.09-.24-4.29-1.05-4.29-4.66 0-1.03.37-1.87.97-2.53-.1-.24-.42-1.2.09-2.5 0 0 .8-.25 2.61.97a9 9 0 0 1 4.76 0c1.81-1.22 2.6-.97 2.6-.97.52 1.3.2 2.26.1 2.5.6.66.97 1.5.97 2.53 0 3.62-2.2 4.42-4.3 4.65.34.29.64.87.64 1.75v2.6c0 .25.17.55.65.45A9.5 9.5 0 0 0 12 2.5Z" />
        </svg>
      );
    case "notion":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="3.5" width="16" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 16.5V7.8l7 8.4V7.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "openai":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#10A37F" />
          <path d="M12 6.5a3.5 3.5 0 0 1 3.2 2.1 3.5 3.5 0 0 1 1.7 4.7 3.5 3.5 0 0 1-2.5 4.2 3.5 3.5 0 0 1-4.8 0 3.5 3.5 0 0 1-2.5-4.2 3.5 3.5 0 0 1 1.7-4.7A3.5 3.5 0 0 1 12 6.5Z" stroke="#fff" strokeWidth="1.5" />
        </svg>
      );
    case "anthropic":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#D97757" />
          <path d="M9.5 17 12 7l2.5 10M8.5 14h7" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "gemini":
      return <Sparkles size={s} color="#1a73e8" />;
    case "stripe":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#635BFF" />
          <path d="M14.5 9.2c0-.9-.8-1.4-2.1-1.4-1.5 0-2.6.5-2.6 1.5 0 2 5 1.3 5 3.8 0 1.4-1.2 2.2-3 2.2-1.3 0-2.5-.4-3.1-.9" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case "hubspot":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="4" stroke="#FF7A59" strokeWidth="2" />
          <circle cx="17.5" cy="7" r="1.8" fill="#FF7A59" />
          <circle cx="6.5" cy="16.5" r="1.8" fill="#FF7A59" />
          <path d="M14.8 9.2 16.5 7.8M9.2 14.8 7.5 15.8" stroke="#FF7A59" strokeWidth="1.8" />
        </svg>
      );
    case "supabase":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12L13 3Z" fill="#3ECF8E" />
        </svg>
      );
    case "db_logs":
      return <ScrollText size={s} />;
    case "ai_agent":
      return <Bot size={s} />;
    case "basic_llm_chain":
      return <Link2 size={s} />;
    case "summarization_chain":
    case "summarize":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M4 6h16M4 11h12M4 16h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 14l4 3-4 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "text_classifier":
      return <Tags size={s} />;
    case "sentiment_analysis":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="9" cy="10" r="1.2" fill="currentColor" />
          <circle cx="15" cy="10" r="1.2" fill="currentColor" />
          <path d="M8.5 14.5c1 1.5 2.2 2 3.5 2s2.5-.5 3.5-2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "info_extractor":
      return <FileSearch size={s} />;
    case "pdf_loader":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 3h8l5 5v13H6V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 3v5h5" stroke="currentColor" strokeWidth="1.8" />
          <text x="12" y="16.5" textAnchor="middle" fontSize="6.5" fontWeight="800" fill="currentColor">PDF</text>
        </svg>
      );
    case "qa_chain":
      return <MessageSquareMore size={s} />;
    case "memory":
      return <Brain size={s} />;
    case "postgres_memory":
    case "redis_memory":
    case "mongo_memory":
    case "zep_memory":
    case "motorhead_memory":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="5" width="16" height="14" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 10h8M8 14h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="16.5" cy="14" r="1.5" fill="currentColor" />
        </svg>
      );
    case "vector_store":
    case "vector_retriever":
      return <Layers size={s} />;
    case "embeddings":
    case "gemini_embeddings":
    case "cohere_embeddings":
    case "ollama_embeddings":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="6" cy="7" r="2.2" fill="currentColor" />
          <circle cx="18" cy="7" r="2.2" fill="currentColor" />
          <circle cx="12" cy="17" r="2.2" fill="currentColor" />
          <path d="M8 7h8M7 9l4 6M17 9l-4 6" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "text_splitter":
    case "token_splitter":
      return <Split size={s} />;
    case "output_parser":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M7 5c-1.5 0-2 1-2 2.5V10c0 1-.8 2-2 2 1.2 0 2 1 2 2v2.5c0 1.5.5 2.5 2 2.5M17 5c1.5 0 2 1 2 2.5V10c0 1 .8 2 2 2-1.2 0-2 1-2 2v2.5c0 1.5-.5 2.5-2 2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "calculator_tool":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="5" y="3" width="14" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
          <rect x="8" y="6" width="8" height="3.5" rx="1" fill="currentColor" fillOpacity="0.25" />
          <path d="M8.5 13h2M13.5 13h2M8.5 16.5h2M13.5 16.5h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "mcp_client_tool":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 4v5M12 15v5M4 12h5M15 12h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "webhook":
    case "core_webhook":
    case "webhook_trigger":
    case "custom_webhook":
      return <Webhook size={s} />;
    case "respond_webhook":
      return <Send size={s} />;
    case "schedule":
    case "schedule_based_trigger":
      return <Timer size={s} />;
    case "polling_trigger":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M20 12a8 8 0 1 1-2.34-5.66L20 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 4v4.5h-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "manual":
      return <MousePointerClick size={s} />;
    case "chat_trigger":
      return <MessageSquare size={s} />;
    case "form_trigger":
      return <ListChecks size={s} />;
    case "email_trigger":
      return <Mail size={s} />;
    case "error_trigger":
      return <TriangleAlert size={s} />;
    case "subworkflow_trigger":
    case "execute_subworkflow":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="7" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="14" y="14" width="7" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10 7h4a2 2 0 0 1 2 2v5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "n8n_trigger":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="18" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="18" cy="17" r="2.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8.5 12h3l4-5M11.5 12l4 5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "local_file_trigger":
      return <HardDrive size={s} />;
    case "mqtt_trigger":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M5 19a14 14 0 0 1 14-14M5 14a9 9 0 0 1 9-9M5 9a4 4 0 0 1 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="6" cy="18" r="1.5" fill="currentColor" />
        </svg>
      );
    case "app_event_trigger":
    case "event_based_trigger":
      return <Sparkles size={s} />;
    case "if":
      return <GitBranch size={s} />;
    case "switch":
      return <GitFork size={s} />;
    case "filter":
      return <Filter size={s} />;
    case "merge":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M4 6h5l4 6-4 6H4M13 12h7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "loop":
      return <Repeat size={s} />;
    case "wait":
      return <Octagon size={s} />;
    case "stop_error":
      return <TriangleAlert size={s} />;
    case "set":
      return <Settings2 size={s} />;
    case "code":
      return <Code2 size={s} />;
    case "aggregate":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="4" y="14" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <rect x="14" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10 7l4 5M10 17l4-5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "sort":
      return <ArrowDownUp size={s} />;
    case "limit":
      return <Hash size={s} />;
    case "remove_duplicates":
      return <CheckCircle2 size={s} />;
    case "split_out":
      return <Split size={s} />;
    case "compare_datasets":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="9.5" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="14.5" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      );
    case "date_time":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 7.5v4.5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "convert_to_file":
    case "extract_from_file":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 3h8l5 5v13H6V3Z" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 10v6M9.5 13.5 12 16l2.5-2.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "html_node":
    case "xml_node":
    case "markdown_node":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M8 7 3 12l5 5M16 7l5 5-5 5M13.5 5l-3 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "data_validation":
    case "human_approval":
      return <ShieldCheck size={s} />;
    case "ai_tool_approval":
    case "review_ai_output":
      return <UserCheck size={s} />;
    case "wait_human_response":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 19c0-3 3-5 7-5s7 2 7 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "crypto_node":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="5" y="11" width="14" height="9" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      );
    case "compression_node":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="5" y="4" width="14" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M12 4v16M9.5 8h5M9.5 12h5M9.5 16h5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case "http_request":
      return <Globe size={s} />;
    case "no_op":
      return <PauseCircle size={s} />;
    case "execute_command":
      return <Terminal size={s} />;
    case "execution_data":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 14v-3M12 14V8M16 14v-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "google_calendar":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="4" width="18" height="17" rx="3" fill="#1A73E8" />
          <rect x="6" y="8" width="12" height="10" rx="1.5" fill="#fff" />
          <text x="12" y="15.5" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#1A73E8">31</text>
        </svg>
      );
    case "google_docs":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="3" width="16" height="18" rx="2.5" fill="#4285F4" />
          <path d="M8 9h8M8 12.5h8M8 16h5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "google_analytics":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="15" y="4" width="4" height="16" rx="2" fill="#E37400" />
          <rect x="10" y="10" width="4" height="10" rx="2" fill="#F9AB00" />
          <circle cx="6.5" cy="18" r="2.2" fill="#F9AB00" />
        </svg>
      );
    case "ms_outlook":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="2.5" fill="#0078D4" />
          <path d="M3 7l9 6 9-6" stroke="#fff" strokeWidth="1.7" />
        </svg>
      );
    case "ms_teams":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="6" width="12" height="12" rx="2.5" fill="#6264A7" />
          <path d="M6.5 9.5h5M9 9.5v5.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="17.5" cy="9" r="2.5" fill="#7B83EB" />
          <path d="M15 17.5v-3a2.5 2.5 0 0 1 5 0v3h-5Z" fill="#7B83EB" />
        </svg>
      );
    case "ms_excel":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="3" width="16" height="18" rx="2.5" fill="#217346" />
          <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case "trello":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="3" fill="#0079BF" />
          <rect x="6" y="6" width="5" height="11" rx="1.2" fill="#fff" />
          <rect x="13" y="6" width="5" height="7" rx="1.2" fill="#fff" />
        </svg>
      );
    case "jira":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 3l7 7-7 7-7-7 7-7Z" fill="#0052CC" />
          <path d="M12 8l3.5 3.5L12 15l-3.5-3.5L12 8Z" fill="#2684FF" />
        </svg>
      );
    case "linear":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" fill="#5E6AD2" />
          <path d="M6.5 14.5 14.5 6.5M8.5 17 17 8.5" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case "gitlab":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M12 20 3.5 12.5 6 4.5l3 5.5h6l3-5.5 2.5 8L12 20Z" fill="#FC6D26" />
        </svg>
      );
    case "shopify":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M6 7h12l1.5 13h-15L6 7Z" fill="#95BF47" />
          <path d="M9 7V5.5a3 3 0 0 1 6 0V7" stroke="#5E8E3E" strokeWidth="1.8" />
        </svg>
      );
    case "woocommerce":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="13" rx="3" fill="#96588A" />
          <text x="12" y="14" textAnchor="middle" fontSize="7" fontWeight="800" fill="#fff">WOO</text>
        </svg>
      );
    case "paypal":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#003087" />
          <text x="12" y="15.5" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">P</text>
        </svg>
      );
    case "razorpay":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#072654" />
          <path d="M13 5 8 19h3l5-14h-3Z" fill="#3395FF" />
        </svg>
      );
    case "youtube":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" fill="#FF0000" />
          <path d="M10 9.5v5l5-2.5-5-2.5Z" fill="#fff" />
        </svg>
      );
    case "spotify":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#1DB954" />
          <path d="M7.5 10c3-.8 6.5-.5 9 .7M8 13c2.5-.6 5.5-.4 7.5.6M8.8 15.8c2-.4 4.2-.2 5.8.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "wordpress":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9.5" fill="#21759B" />
          <text x="12" y="15.5" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">W</text>
        </svg>
      );
    case "figma":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="7" y="3" width="5" height="6" rx="2.5" fill="#F24E1E" />
          <rect x="12" y="3" width="5" height="6" rx="2.5" fill="#FF7262" />
          <rect x="7" y="9" width="5" height="6" rx="2.5" fill="#A259FF" />
          <circle cx="14.5" cy="12" r="2.5" fill="#1ABCFE" />
          <rect x="7" y="15" width="5" height="6" rx="2.5" fill="#0ACF83" />
        </svg>
      );
    case "dropbox":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <path d="M7 4.5 3 7.5l4 3 5-3-5-3Zm10 0-5 3 5 3 4-3-4-3ZM3 13.5l4 3 5-3-5-3-4 3Zm14-3-5 3 5 3 4-3-4-3Zm-5 4.5-4 2.5L12 20l4-2.5-4-2.5Z" fill="#0061FF" />
        </svg>
      );
    case "aws_s3":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="3" width="18" height="18" rx="4" fill="#FF9900" />
          <text x="12" y="15" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#fff">S3</text>
        </svg>
      );
    default: {
      const slugMap: Record<string, string> = {
        groq_llm: "groq",
        ollama_llm: "ollama",
        deepseek_llm: "deepseek",
        mistral_llm: "mistral",
        azure_openai_llm: "microsoftazure",
        cohere_llm: "cohere",
        huggingface_llm: "huggingface",
        pinecone_vs: "pinecone",
        qdrant_vs: "qdrant",
        pgvector_vs: "postgresql",
        supabase_vs: "supabase",
        weaviate_vs: "weaviate",
        chroma_vs: "chroma",
        wikipedia_tool: "wikipedia",
        trigger_google_apps: "google",
        trigger_microsoft_apps: "microsoft",
        trigger_comm_apps: "slack",
        trigger_pm_apps: "jira",
        trigger_dev_tools: "github",
        trigger_crm_apps: "hubspot",
        trigger_ecom_apps: "shopify",
        trigger_db_apps: "postgresql",
        trigger_other_saas: "zapier",
        postgresql: "postgresql",
        postgres: "postgresql",
        mysql: "mysql",
        mongodb: "mongodb",
        redis: "redis",
        sqlite: "sqlite",
        supabase: "supabase",
        snowflake: "snowflake",
        elasticsearch: "elasticsearch",
        opensearch: "opensearch",
        clickhouse: "clickhouse",
        neo4j: "neo4j",
        cassandra: "apachecassandra",
        cockroachdb: "cockroachlabs",
        ms_onedrive: "microsoftonedrive",
        ms_sharepoint: "microsoftsharepoint",
        ms_todo: "microsofttodo",
        microsoft_sql_server: "microsoftsqlserver",
        microsoft_azure: "microsoftazure",
        google_slides: "googleslides",
        google_tasks: "googletasks",
        google_contacts: "googlecontacts",
        google_forms: "googleforms",
        google_ads: "googleads",
        google_cloud_storage: "googlecloud",
        google_bigquery: "googlebigquery",
        google_firebase: "firebase",
        firebase: "firebase",
        google_cloud_firestore: "firebase",
        whatsapp: "whatsapp",
        whatsapp_business_cloud: "whatsapp",
        x_twitter: "x",
        facebook: "facebook",
        instagram: "instagram",
        linkedin: "linkedin",
        reddit: "reddit",
        pinterest: "pinterest",
        mastodon: "mastodon",
        tiktok: "tiktok",
        medium: "medium",
        ghost: "ghost",
        tumblr: "tumblr",
        discourse: "discourse",
        twilio: "twilio",
        mattermost: "mattermost",
        rocket_chat: "rocketchat",
        matrix: "matrix",
        zulip: "zulip",
        intercom: "intercom",
        zendesk: "zendesk",
        freshdesk: "freshworks",
        hubspot: "hubspot",
        salesforce: "salesforce",
        pipedrive: "pipedrive",
        zoho_crm: "zoho",
        mailchimp: "mailchimp",
        brevo: "brevo",
        sendgrid: "sendgrid",
        mailgun: "mailgun",
        postmark: "postmark",
        resend: "resend",
        bitbucket: "bitbucket",
        gitea: "gitea",
        jenkins: "jenkins",
        circleci: "circleci",
        travis_ci: "travisci",
        sentry: "sentry",
        sonarqube: "sonarqube",
        docker_hub: "docker",
        kubernetes: "kubernetes",
        npm: "npm",
        pypi: "pypi",
        launchdarkly: "launchdarkly",
        asana: "asana",
        clickup: "clickup",
        monday_com: "mondaydotcom",
        todoist: "todoist",
        basecamp: "basecamp",
        redmine: "redmine",
        magento_adobe_commerce: "magento",
        bigcommerce: "bigcommerce",
        prestashop: "prestashop",
        etsy: "etsy",
        ebay: "ebay",
        gumroad: "gumroad",
        wix: "wix",
        square: "square",
        wise: "wise",
        quickbooks: "quickbooks",
        xero: "xero",
        coinbase: "coinbase",
        coingecko: "coingecko",
        aws_lambda: "awslambda",
        aws_dynamodb: "amazondynamodb",
        aws_ec2: "amazonec2",
        box: "box",
        nextcloud: "nextcloud",
        backblaze_b2: "backblaze",
        minio: "minio",
        cloudflare_r2: "cloudflare",
        cloudflare: "cloudflare",
        metabase: "metabase",
        grafana: "grafana",
        looker: "looker",
        mixpanel: "mixpanel",
        posthog: "posthog",
        matomo: "matomo",
        hotjar: "hotjar",
        datadog: "datadog",
        new_relic: "newrelic",
        typeform: "typeform",
        jotform: "jotform",
        surveymonkey: "surveymonkey",
        docusign: "docusign",
        calendly: "calendly",
        cal_com: "caldotcom",
        canva: "canva",
        vimeo: "vimeo",
        soundcloud: "soundcloud",
        cloudinary: "cloudinary",
        elevenlabs: "elevenlabs",
        zapier: "zapier",
        make: "make",
        ifttt: "ifttt",
        okta: "okta",
        auth0: "auth0",
        "1password": "1password",
        bitwarden: "bitwarden",
        virustotal: "virustotal",
        splunk: "splunk",
        evernote: "evernote",
        obsidian: "obsidian",
        coda: "coda",
        google_maps: "googlemaps",
        mapbox: "mapbox",
        openstreetmap: "openstreetmap",
        graphql: "graphql",
        openapi: "openapiinitiative",
      };
      const slug = slugMap[id] ?? id.replace(/[^a-z0-9]/g, "");
      const label = (id || "N")
        .replace(/^(ms_|google_|trigger_)/, "")
        .slice(0, 2)
        .toUpperCase();
      return (
        <span style={{ position: "relative", display: "inline-grid", placeItems: "center", width: s, height: s }}>
          <img
            src={`https://cdn.simpleicons.org/${slug}`}
            alt=""
            width={s}
            height={s}
            style={{ width: s, height: s, objectFit: "contain" }}
            onError={(e) => {
              e.currentTarget.style.display = "none";
              const next = e.currentTarget.nextElementSibling as HTMLElement | null;
              if (next) next.style.display = "inline-grid";
            }}
          />
          <span
            style={{
              display: "none",
              placeItems: "center",
              width: s,
              height: s,
              borderRadius: 5,
              fontSize: Math.max(8, Math.floor(s * 0.48)),
              fontWeight: 700,
              background: "currentColor",
              color: "#fff",
            }}
          >
            {label}
          </span>
        </span>
      );
    }
  }
}

export function DefaultLogoForKind({ kind, size = 16 }: { kind: NodeKind; size?: number }) {
  switch (kind) {
    case "manual":
      return <MousePointerClick size={size} />;
    case "if":
      return <GitBranch size={size} />;
    case "filter":
      return <Filter size={size} />;
    case "notify":
      return <FileText size={size} />;
    case "stop":
      return <Octagon size={size} />;
    case "error":
      return <TriangleAlert size={size} />;
    default:
      return <Settings2 size={size} />;
  }
}
