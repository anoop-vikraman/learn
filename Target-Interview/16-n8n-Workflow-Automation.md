# 16 · n8n: Workflow Automation & AI Agents

## 1. The One-Minute Answer

> **n8n** (pronounced "n-eight-n", short for "nodemation") is a **workflow automation platform** with a **visual, node-based editor**. You connect **trigger** and **action** nodes to move data between apps and APIs (Slack, Gmail, Google Sheets, Postgres, any REST API), and you can drop into **JavaScript or Python** whenever no-code isn't enough. It's **source-available ("fair-code")**, can be **self-hosted** (Docker) or used as **n8n Cloud**, and has first-class **AI agent** nodes built on LangChain.

**Why it matters for a frontend developer:** you can build a backend-style automation (form submission → validate → save to DB → email → Slack alert) **without writing a server**, and call it from React via a **webhook**.

| | n8n | Zapier | Make (Integromat) |
|---|---|---|---|
| Hosting | **Self-host or cloud** | Cloud only | Cloud only |
| Code | **JS/Python Code node**, full expressions | Limited (Code by Zapier) | Limited |
| Pricing model | Per **workflow execution** (cloud); self-host free under licence | Per **task** (each step) | Per **operation** |
| Complex logic | Branching, loops, merges, sub-workflows, error workflows | Simpler, linear-ish | Strong visual branching |
| AI | Native **AI Agent**, LLM, memory, vector store, tools nodes | AI actions | AI modules |
| Data privacy | **Data stays on your servers** when self-hosted | Vendor cloud | Vendor cloud |
| Best for | Developers, technical teams, privacy-sensitive / high-volume work | Non-technical users, quick integrations | Visual power users |

> **Licence note:** n8n uses the **Sustainable Use License** ("fair-code"). You can self-host and use it freely for internal business purposes, but you can't resell it as a hosted service. It's not OSI "open source". Say "**source-available / fair-code**" in interviews.

---

## 2. Core Concepts

| Concept | Meaning |
|---|---|
| **Workflow** | A graph of connected nodes; saved as **JSON** (can be exported, version-controlled, imported) |
| **Node** | One step: a trigger, an app action, logic, or code |
| **Trigger node** | Starts the workflow: Webhook, Schedule (cron), app events (new Gmail email, new row in Sheets), Form, Chat, Manual |
| **Action / regular node** | Does something: HTTP Request, Slack → send message, Postgres → insert |
| **Connection** | The arrow passing **items** from one node to the next |
| **Items** | The data unit: an **array of objects**; each node runs **once per item** by default |
| **Credentials** | Encrypted, reusable auth (API keys, OAuth2, DB passwords), stored separately from workflows |
| **Expressions** | `{{ }}` JavaScript snippets in any field to use dynamic data |
| **Execution** | One run of a workflow; logged with each node's input/output for debugging |
| **Active / Published** | An activated workflow listens to its trigger in production |
| **Sub-workflow** | A workflow called from another (Execute Workflow node), reused like a function |
| **Error workflow** | A separate workflow (starting with the **Error Trigger**) that runs when another workflow fails |
| **Pinned data** | Freeze a node's output during development so you don't re-call APIs while testing |

### The n8n data structure (very important)
Every node receives and outputs an **array of items**:
```json
[
  { "json": { "name": "Asha", "email": "asha@x.com" }, "binary": {} },
  { "json": { "name": "Ravi", "email": "ravi@x.com" } }
]
```
- `json` → the regular data
- `binary` → files (images, PDFs, attachments) with metadata + data
- A node receiving 2 items usually **runs its operation twice** (e.g. sends 2 Slack messages). This **implicit looping** surprises people.

---

## 3. Expressions

Use `{{ }}` inside any parameter field. It's JavaScript with n8n helper variables:

```js
{{ $json.email }}                                  // field from the current item (previous node's output)
{{ $json.user.firstName + ' ' + $json.user.lastName }}
{{ $('Webhook').item.json.body.orderId }}           // data from a SPECIFIC earlier node (paired item)
{{ $('HTTP Request').all().length }}                // all items from a node
{{ $input.first().json.id }}                        // first input item
{{ $now.toFormat('yyyy-MM-dd') }}                   // Luxon date helpers
{{ $today.minus({ days: 7 }).toISO() }}
{{ $json.price > 1000 ? 'high' : 'normal' }}        // inline logic
{{ $json.tags.join(', ') }}
{{ $env.API_BASE_URL }}                             // environment variable (if allowed)
{{ $execution.id }}  {{ $workflow.name }}           // metadata
```
**Item linking ("paired items"):** n8n tracks which output item came from which input item, so `$('Node').item` gives you the matching item from an earlier node even after branching.

---

## 4. Key Nodes to Know

| Category | Nodes | Use |
|---|---|---|
| **Triggers** | Webhook, Schedule Trigger, Form Trigger, Chat Trigger, Manual, app triggers (Gmail, Slack, GitHub…), Error Trigger | Start workflows |
| **HTTP** | **HTTP Request** | Call **any** REST API (auth, pagination, retries); import a cURL command directly |
| **Data transformation** | **Edit Fields (Set)**, Filter, Sort, Limit, Remove Duplicates, Aggregate, Split Out, Summarize, Date & Time, Rename Keys | Reshape items without code |
| **Flow logic** | **IF**, **Switch**, **Merge**, **Loop Over Items (Split in Batches)**, Wait, No Op, Stop and Error | Branching, joining, batching, delays |
| **Code** | **Code** (JavaScript or Python) | Custom logic |
| **Respond** | **Respond to Webhook** | Return a custom HTTP response to the caller |
| **Workflow** | Execute Workflow / Execute Workflow Trigger | Sub-workflows |
| **Data stores** | Postgres, MySQL, MongoDB, Redis, Google Sheets, Airtable, Supabase, n8n Data Tables | Persist data |
| **Files** | Read/Write Files, Extract from File (CSV/PDF/XLSX), Convert to File, Compression | File handling |
| **AI (LangChain)** | **AI Agent**, Basic LLM Chain, chat models (OpenAI, Anthropic, Gemini, Ollama), Memory, Tools, Vector Stores, Embeddings, Document Loaders, Text Splitters, Output Parsers | LLM apps, RAG, agents |

### Code node example (JavaScript)
```js
// Mode: "Run Once for All Items"
const items = $input.all();

return items
  .filter(item => item.json.status === "active")
  .map(item => ({
    json: {
      id: item.json.id,
      fullName: `${item.json.firstName} ${item.json.lastName}`.trim(),
      email: item.json.email.toLowerCase(),
      isVip: item.json.totalSpent > 50000,
    },
  }));
// MUST return an array of { json: {...} } objects
```
```js
// Mode: "Run Once for Each Item"
$json.slug = $json.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
return $input.item;
```
> Prefer built-in nodes (Edit Fields, Filter, IF) for readability. Use the Code node for genuinely custom logic.

---

## 5. Webhooks: Connecting n8n to a React App ⭐

Each Webhook node has **two URLs**:
- **Test URL** (`/webhook-test/...`): works only while you click "Listen for test event" in the editor. Shows the data live.
- **Production URL** (`/webhook/...`): works only when the workflow is **activated**.

> Classic bug: the frontend calls the **test URL** in production, or the workflow isn't **activated**, and you get a 404.

### Example: Contact form → n8n → Google Sheets + Slack + email → response
```
[Webhook POST /contact]
   → [IF: email valid & message not empty]
        ├─ true  → [Google Sheets: append row] → [Slack: notify #sales] → [Gmail: send thank-you]
        │                                                           → [Respond to Webhook 200 {ok:true}]
        └─ false → [Respond to Webhook 400 {error:"Invalid input"}]
```

```tsx
// React
async function submitContact(form: { name: string; email: string; message: string }) {
  const res = await fetch(import.meta.env.VITE_N8N_CONTACT_WEBHOOK, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Webhook-Key": import.meta.env.VITE_N8N_PUBLIC_KEY },
    body: JSON.stringify(form),
  });
  if (!res.ok) throw new Error((await res.json()).error ?? "Submission failed");
  return res.json();
}
```

### Webhook settings to know
- **HTTP method** (GET/POST/PUT…), **path**, **authentication** (None, Basic Auth, Header Auth, JWT).
- **Respond:** *Immediately* (fire-and-forget, 200 at once), *When last node finishes*, or *Using 'Respond to Webhook' node* (full control of status, body and headers).
- **CORS:** set **Allowed Origins** in the Webhook node options when calling from a browser.
- Binary data: accept file uploads (`multipart/form-data`).

### Security for browser-called webhooks
⚠️ Anything in the React bundle (including a "secret" header) is **public**. So:
- For public forms: validate input in the workflow, add rate limiting/CAPTCHA (e.g. verify a Turnstile/reCAPTCHA token in the workflow), and restrict CORS origins.
- For sensitive actions: call n8n **from your backend** (or a Next.js route handler) with a real secret/JWT, **not directly from the browser**.
- Never return internal data or stack traces in responses.

---

## 6. Common Workflow Patterns

| Pattern | Example |
|---|---|
| **Sync data** | Every hour: fetch new CRM leads → upsert into Postgres → update Google Sheet |
| **Event-driven notifications** | GitHub PR opened → post to Slack with reviewers; failed deploy → page on-call |
| **Form/lead processing** | Webhook/Form Trigger → enrich via API → CRM → welcome email |
| **ETL / reporting** | Schedule → query DB → aggregate → generate CSV/PDF → email to managers |
| **Approval flow** | Request → Slack/email with Approve/Reject links → **Wait** node (resume on webhook) → continue |
| **Batch processing** | 10,000 rows → **Loop Over Items** in batches of 100 → API with rate-limit Wait |
| **Backend for prototypes** | React app → n8n webhooks as a quick API (MVPs, internal tools) |
| **AI pipelines** | Email received → LLM classifies intent → route to team / auto-draft reply |
| **RAG chatbot** | Docs → split → embed → vector store; chat → retrieve → answer |

---

## 7. AI Agents in n8n ⭐ (hot topic)

n8n integrates **LangChain** as nodes. The **AI Agent** node is the centre, with sub-nodes plugged in:

```
[Chat Trigger / Webhook]
        ↓
   ┌──────────── AI Agent ────────────┐
   │  Chat Model:  Anthropic / OpenAI / Gemini / Ollama (local)
   │  Memory:      Simple (window) / Postgres / Redis chat memory
   │  Tools:       HTTP Request tool, Code tool, Calculator,
   │               Call n8n Workflow tool, Vector Store tool,
   │               app tools (Gmail, Sheets, Slack…), MCP Client tool
   │  Output Parser: Structured (JSON schema)
   └──────────────────────────────────┘
        ↓
[Respond / Slack / save to DB]
```
- **Agent** = an LLM that decides **which tools to call** (in a loop) to accomplish the goal, versus a **Basic LLM Chain** = a single prompt → response with no tools.
- **System prompt** defines the role, rules and output format.
- **Memory** keeps conversation context, keyed by a session ID.
- **Tools** let the agent act (look up an order, create a ticket). A whole n8n sub-workflow can be a tool.
- **MCP:** n8n has an **MCP Client Tool** (use external MCP servers as tools) and an **MCP Server Trigger** (expose n8n workflows as tools to MCP clients like Claude).
- **Human-in-the-loop:** pause for approval before sensitive tool actions.

### RAG workflow
```
Ingestion:  [Google Drive trigger: new file] → [Extract from File] → [Text Splitter]
            → [Embeddings] → [Vector Store insert (Pinecone/Qdrant/PGVector/Supabase)]

Query:      [Chat Trigger] → [AI Agent + Vector Store Tool (retrieve top-k chunks)] → answer with sources
```

### Linking to your resume
> "I've built AI-agent workflows with Kiro sub-agents. n8n solves a related problem in a different way: visual orchestration of LLM calls, tools and memory, plus 400+ integrations, which makes it great for operational automations around an app. For example, the workbook-to-app outputs could trigger n8n workflows for notifications, approvals in the change-management flow, or scheduled reports."
(Only say what's true for you. If you haven't used n8n in production, say you've explored it or built demos.)

---

## 8. Error Handling & Reliability

| Mechanism | What it does |
|---|---|
| **Retry On Fail** (node setting) | Retries a node N times with a wait between (flaky APIs) |
| **On Error** (node setting) | *Stop workflow* (default), *Continue*, or *Continue (using error output)*: route failures to a separate branch |
| **Error Trigger + Error Workflow** | Global handler: on any failure, send Slack/email with workflow name, node, error message, execution URL |
| **Stop and Error** node | Deliberately fail with a custom message (validation) |
| **Execution log** | Inspect every node's input/output for each run; **retry** failed executions |
| **Timeouts** | Workflow timeout setting; HTTP Request timeout |
| **Idempotency** | Use upserts/unique keys so a retried run doesn't duplicate records |
| **Rate limits** | Loop Over Items + Wait, HTTP Request batching options |

---

## 9. Self-Hosting & Scaling

### Quick start with Docker
```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 \
  -e GENERIC_TIMEZONE="Asia/Kolkata" \
  -e N8N_ENCRYPTION_KEY="<long-random-string>" \
  -v n8n_data:/home/node/.n8n \
  docker.n8n.io/n8nio/n8n
# open http://localhost:5678
```

### Production setup
```
            ┌──────────── Load balancer / reverse proxy (HTTPS, Nginx/Caddy/Traefik) ────────────┐
            │                                                                                       │
   Main instance (editor UI, API, triggers)         Webhook processors (scale for incoming webhooks)
            │                                                                                       │
            └─────────── Redis (queue) ──────────── Worker 1 … Worker N (execute workflows) ────────┘
                                         │
                                   PostgreSQL (workflows, credentials, execution history)
```
- **Queue mode** (`EXECUTIONS_MODE=queue`): the main instance enqueues executions in **Redis**; **workers** process them in parallel → horizontal scaling.
- **PostgreSQL** instead of the default SQLite for production.
- Keep **`N8N_ENCRYPTION_KEY`** safe and constant: it encrypts credentials, and losing it means losing access to all saved credentials.
- Set `WEBHOOK_URL` to the public URL behind the proxy.
- **Prune execution data** (`EXECUTIONS_DATA_PRUNE`, max age) or the database grows quickly.
- Backups of the database + encryption key; workflows exported to Git (Enterprise has **source control/environments** with Git).
- Monitoring: health endpoint (`/healthz`), Prometheus metrics, log streaming.

### Security checklist
- HTTPS only; put the editor behind SSO/VPN/IP allow-list; enable user management and 2FA.
- Least-privilege credentials (scoped API keys, read-only DB users when possible).
- Authenticate webhooks (Header Auth/JWT); validate all inputs.
- Be careful with the Code node and the **Execute Command** node (it runs shell commands on the host; disable it if not needed).
- Don't log secrets; restrict `$env` access (`N8N_BLOCK_ENV_ACCESS_IN_NODE`).
- Keep n8n updated (security patches).

---

## 10. n8n vs Writing Code vs Other Tools

**When n8n is a good fit**
- Integrations between SaaS tools; internal automations; ops/marketing/sales workflows
- Prototyping backends and AI agents quickly
- Teams where non-developers need to see/edit flows
- Self-hosting required for data privacy/compliance

**When to write code instead**
- Core product logic with complex domain rules, heavy testing needs, strict latency
- Very high throughput / low-latency APIs
- Logic that needs proper unit testing, code review and type safety at scale

> Common hybrid: product backend in code; n8n for **integrations, notifications, scheduled jobs and AI side-workflows**, triggered by webhooks from the app.

| Alternative | Notes |
|---|---|
| Zapier / Make | Easier for non-devs, cloud-only, cost grows with volume |
| Node-RED | Open source, IoT/flow-based, less SaaS-integration focus |
| Temporal / AWS Step Functions | Code-first durable workflow orchestration for engineering teams |
| Apache Airflow | Data pipeline (DAG) scheduling, Python, batch/ETL |
| LangGraph / custom agents | Code-first agent orchestration with full control |

---

## 11. Best Practices
- **Name nodes clearly** ("Get Customer by Email", not "HTTP Request3"). Expressions reference node names.
- Add **Sticky Notes** to document sections.
- Break big flows into **sub-workflows** (reusable, testable).
- Use **pinned data** while building; **test URLs** before activating.
- Store config in **credentials/variables/env**, never hardcoded in nodes.
- Always set an **error workflow** for production workflows.
- Validate input at the start of webhook workflows.
- Make writes **idempotent** (upsert by unique key).
- Version control: export workflow JSON to Git (or use Enterprise source control).
- Keep execution data pruned; monitor failures.

---

## 🎤 Interview Questions & Short Answers

1. **What is n8n?** → A fair-code workflow automation platform with a visual node editor, 400+ integrations, code nodes and AI agents; self-hostable or cloud.
2. **n8n vs Zapier?** → Self-hosting, code flexibility, per-execution pricing, complex branching and AI agents vs Zapier's simplicity, cloud-only and per-task pricing.
3. **What's a trigger node?** → It starts a workflow: webhook, schedule, app event, form, chat, manual.
4. **How does data flow between nodes?** → As an array of items `{ json, binary }`; nodes run once per item by default.
5. **How do you reference data from an earlier node?** → An expression: `{{ $('Node Name').item.json.field }}`.
6. **What does the Code node have to return?** → An array of `{ json: {...} }` objects (Run Once for All Items mode).
7. **Test vs production webhook URL?** → The test URL works only while listening in the editor. The production URL works only when the workflow is active.
8. **How do you call n8n from a React app?** → POST to the production webhook URL. Set allowed origins (CORS) and auth, and return a response with the Respond to Webhook node. For sensitive operations, call it via your backend.
9. **How do you handle errors?** → Retry On Fail, On Error → error output branch, a global Error Trigger workflow for alerts, and the execution log to retry.
10. **How do you process 10,000 records?** → Loop Over Items in batches, Wait for rate limits, idempotent upserts, queue mode with workers.
11. **How do you scale n8n?** → Queue mode: Redis + multiple workers + webhook processors + Postgres.
12. **How are credentials secured?** → Encrypted in the database with `N8N_ENCRYPTION_KEY`, separate from the workflow JSON, and shareable by role.
13. **What is an AI Agent node?** → An LLM with memory and tools that decides which tools to call to reach a goal. Built on LangChain.
14. **Agent vs LLM Chain?** → A chain is one prompt and one response. An agent loops, calling tools.
15. **How would you build a RAG chatbot in n8n?** → An ingestion workflow (load → split → embed → vector store) and a chat workflow (Chat Trigger → AI Agent + vector store tool + memory).
16. **When wouldn't you use n8n?** → Core, latency-critical or heavily tested product logic. Use code there.
17. **Is n8n open source?** → Source-available under the Sustainable Use License (fair-code), not OSI open source.
18. **How do you version-control workflows?** → Export the JSON to Git, or use Enterprise Git-based environments.

## ⚠️ Traps
- Forgetting to **activate** the workflow, or calling the **test** webhook URL in production.
- Not realising nodes run **per item**: 50 items → 50 emails.
- A Code node returning a plain object instead of `[{ json: {...} }]`.
- Renaming a node breaks expressions referencing it by name (n8n tries to update them, but check).
- Putting secrets in the frontend to "protect" a webhook.
- Losing `N8N_ENCRYPTION_KEY` makes every saved credential unreadable.
- Running production on SQLite with unlimited execution history, so the disk fills up.
