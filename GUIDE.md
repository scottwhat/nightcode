# NightCode — The Complete Build Guide

> **Build your own Claude Code from scratch: a terminal AI coding agent with streaming, tool calling, sessions, OAuth login, and usage-based billing.**

This guide is a detailed, self-contained companion to Code With Antonio's ~12-hour video tutorial **"Don't Pay for Claude Code | Build This Instead"** ([https://www.youtube.com/watch?v=k_D_C3ExypU](https://www.youtube.com/watch?v=k_D_C3ExypU)). It decomposes the entire project step by step, explains every technology choice and _why_ it was made, and adds deeper theory sections on AI agent architecture, the Vercel AI SDK, TypeScript patterns, React, streaming, security, and vector databases.

**About the transcript:** the full video transcript you saved lives at `instructions/Build Your Own Claude Code Full AI Coding Agent Tutorial.txt`. This guide was written against that transcript plus the final source code in this repo. Rather than reprinting ~12 hours of raw captions (which you already have on disk, and which are the creator's content), every chapter below _distills_ what the video does at that point, in build order, with the reasoning called out — which is far easier to follow along with. When you want Antonio's exact words for a step, the timestamps given for each chapter let you jump straight to the right point in the video or search the transcript file (its timestamps are in `MMM:SS` total-minutes format, e.g. `1:16:14` in the video ≈ line prefix `76:14` in the transcript file).

---

## Table of Contents

1. [What You Are Building](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#1-what-you-are-building)
2. [How To Use This Guide](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#2-how-to-use-this-guide)
3. [The Big Picture: Architecture](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#3-the-big-picture-architecture)
4. [Technology Primer — What Each Tool Is and Why It Was Chosen](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#4-technology-primer)
5. [AI Engineering Theory — How Coding Agents Actually Work](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#5-ai-engineering-theory)
6. [Chapter 1 — Project Setup & Component Architecture](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-1)
7. [Chapter 2 — Terminal UI Infrastructure](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-2)
8. [Chapter 3 — Routing & Screen Layout](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-3)
9. [Chapter 4 — Server, Shared Package & Database](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-4)
10. [Chapter 4.5 — Sentry Monitoring](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-45)
11. [Chapter 5 — AI Chat Streaming](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-5)
12. [Chapter 6 — Session Management & Prompt Config](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-6)
13. [Chapter 7 — Tool Calling (the agent is born)](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-7)
14. [Chapter 8 — Completing the User Experience (mentions + auth)](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-8)
15. [Chapter 9 — Usage-Based Billing](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-9)
16. [Chapter 10 — Client-Side Tool Execution (the great refactor)](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-10)
17. [Chapter 11 — The End: Where To Go Next](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#chapter-11)
18. [Appendix A — Environment Variables Reference](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#appendix-a)
19. [Appendix B — Scripts & Commands Reference](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#appendix-b)
20. [Appendix C — Glossary](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#appendix-c)
21. [Appendix D — Extension Ideas (vector search, sub-agents, MCP…)](https://file+.vscode-resource.vscode-cdn.net/home/togoubuntu/Downloads/nightcode-main/GUIDE.md#appendix-d)

---

## 1. What You Are Building

**NightCode** is a terminal-based AI coding agent — the same product category as Claude Code, OpenAI Codex CLI, and OpenCode (whose visual design inspired NightCode's UI; the implementation is original). You type a request in your terminal; an LLM reads your project's files, reasons about them, edits them, and runs shell commands — streaming everything it does back to you token by token.

By the end you will have:

|Capability|What it means concretely|
|---|---|
|**Terminal UI in React**|A full-screen TUI (text user interface) built with OpenTUI's React bindings — flexbox layout, dialogs, toasts, themes, keyboard layers — all rendered as characters in a terminal|
|**Plan & Build modes**|Two "agents": PLAN gets read-only tools (read, list, glob, grep); BUILD adds writeFile, editFile and bash. Mode changes what the model _can do_, not just what it is told|
|**Streaming responses**|Server-Sent Events stream text, reasoning ("thinking"), and tool activity live into the terminal, interruptible with `esc`|
|**Client-side tool execution**|The key architectural insight of the project: the server orchestrates the LLM, but tools run **on your machine**, inside your project directory — because that is where your files actually are|
|**Persistent sessions**|Every conversation stored in Postgres as AI SDK message JSON; resume any session with full history|
|**Multi-model support**|Anthropic (Claude Sonnet/Haiku/Opus) and OpenAI (GPT) models behind one registry; switch per message; add Google/Mistral/Groq in ~10 lines|
|**Real CLI OAuth**|`/login` opens your browser, you authenticate via Clerk (OAuth 2.0 + PKCE), and the token is delivered back to the terminal automatically — no pasting API keys|
|**Usage-based billing**|Every request is metered: tokens → USD → credits, ingested into Polar. Out of credits? `/upgrade` opens a checkout. This makes NightCode a complete SaaS, not just a toy|

The video also weaves in a professional workflow — git branches per chapter, pull requests reviewed by CodeRabbit (an AI reviewer), deployment on Railway, and error monitoring with Sentry. Those services are optional to the core build but covered where they appear.

### The four-package monorepo

```
nightcode/
├── package.json                 # Bun workspaces root
├── tsconfig.base.json           # Shared strict TS config
├── .env                         # All secrets (one file at the root)
└── packages/
    ├── cli/        @nightcode/cli       OpenTUI + React terminal app (the product)
    ├── server/     @nightcode/server    Hono API: auth, sessions, chat streaming, billing
    ├── shared/     @nightcode/shared    Zod schemas, AI tool contracts, model registry
    └── database/   @nightcode/database  Prisma schema + generated client (Postgres/Neon)
```

Why a monorepo? Because the **CLI and server must agree on types**: the shape of a chat request, the names and input schemas of tools, the list of supported models. In a monorepo, `@nightcode/shared` is imported by both sides, and Hono's RPC feature (`AppType`) gives the CLI a _fully typed_ API client derived from the server's actual route definitions. Change a route on the server and the CLI code that calls it wrong stops compiling. That is end-to-end type safety without code generation.

---

## 2. How To Use This Guide

### Follow along with checkpoints

The repo has one branch per chapter, so you can diff your work against the reference at any point, or skip ahead:

|Video chapter|Timestamp|Branch|
|---|---|---|
|Intro|0:00:00|—|
|Project Setup|0:07:38|`01-project-setup-component-architecture`|
|UI Infrastructure|1:16:14|`02-ui-infrastructure`|
|Routing & Screen Layout|2:51:25|`03-routing-screen-layout`|
|Server, Shared Package & Database|3:25:56|`04-server-shared-database`|
|Sentry Monitoring|5:08:06|_(part of the above/next branch)_|
|AI Chat Streaming|5:26:13|`05-ai-chat-streamiing`|
|Session Management|7:04:20|`06-session-management-config`|
|Tool Calling|7:39:58|`07-tool-calling`|
|Completing The User Experience|8:53:05|`08-user-experience`|
|Usage Based Billing|10:02:57|`09-billing`|
|Client-Side Tool Execution|10:36:27|`10-client-side-tool-execution`|
|The End|11:54:43|`11-the-end` / `main`|

```bash
git checkout 07-tool-calling   # jump to the state at the start/end of a chapter
```

### How each chapter is structured

Every chapter below follows the same rhythm, so you always know where you are:

1. **🎯 Goal** — what exists at the end of the chapter that didn't before (with video timestamp + branch).
2. **🧠 Concepts** — the theory for what you're about to build, with pointers back to §4/§5.
3. **🔨 Build steps** — a numbered _do-this-now_ list in dependency order, followed by detailed walkthroughs of each step. The numbered list is your task list; the prose under it is the explanation of how and why. When a step says "create `packages/…/file.ts`", the guide either shows the code or walks its logic against the finished file in this repo — open that file side-by-side and type/copy it with the explanation in view.
4. **✅ Checkpoint** — how to verify the chapter works before committing. Don't skip these: every later chapter assumes the previous checkpoint passed.

### One important thing to know before you start

The tutorial deliberately takes a **wrong turn and then fixes it**. From chapters 5–9 the video builds tool execution _on the server_, with a hand-rolled SSE parser and a custom `Message` table. It all appears to work — because during development the server and CLI run in the same folder. Chapter 10 reveals why that architecture is broken for a real product (the server would read _its own_ filesystem, not the user's) and rewrites the chat pipeline: official `useChat` from `@ai-sdk/react`, tools executed client-side, messages stored as a JSON blob per session.

**This folder contains the final (post-refactor) code.** This guide teaches each chapter using the final code you have here, and explicitly flags what the video does differently at that stage and why it gets replaced. You get the best of both: you understand the journey (and the lesson in it), but the code you study is the code that survives. If you want to type out the intermediate versions exactly as the video does, follow the video with the matching branch checked out; the explanations here still apply.

### Prerequisites

- Comfort with TypeScript and React fundamentals (components, hooks, context)
- [Bun](https://bun.sh/) installed (`curl -fsSL https://bun.sh/install | bash`, or brew/npm/scoop)
- Accounts (all have free tiers/sandboxes): [Neon](https://neon.tech/) (Postgres), [Clerk](https://clerk.com/) (auth), [Polar](https://polar.sh/) (billing, use sandbox), an [Anthropic](https://console.anthropic.com/) and/or [OpenAI](https://platform.openai.com/) API key
- Optional: GitHub + CodeRabbit (PR reviews), Railway (deployment), Sentry (monitoring)

---

## 3. The Big Picture: Architecture

Before writing any code, internalize the data flow. Everything in the tutorial is a piece of this diagram.

### 3.1 The full request lifecycle (final architecture)

```
 YOUR TERMINAL (packages/cli — runs on the user's machine, inside their project dir)
 ┌───────────────────────────────────────────────────────────────────────┐
 │  OpenTUI + React renders screens (Home / NewSession / Session)        │
 │                                                                       │
 │  useChat (@ai-sdk/react)                                              │
 │   │  sendMessage({text, metadata:{mode, model}})                      │
 │   │                                                                   │
 │   ├─► DefaultChatTransport ── POST /chat ──────────────────────────┐  │
 │   │      Authorization: Bearer <clerk oauth token>                 │  │
 │   │      body: { id: sessionId, messages, mode, model }            │  │
 │   │                                                                │  │
 │   ◄──── SSE stream: text deltas, reasoning deltas, tool CALLS ─────┘  │
 │   │                                                                   │
 │   ├─ onToolCall(toolCall)   ◄─ model wants readFile/bash/etc.         │
 │   │     └─► executeLocalTool()  ← RUNS HERE, on the user's files      │
 │   │           └─► chat.addToolOutput({toolCallId, output})            │
 │   │                                                                   │
 │   └─ sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls
 │         └─► automatically POSTs the tool results back to /chat        │
 │             (this client↔server round-trip IS the agent loop)         │
 └───────────────────────────────────────────────────────────────────────┘
                                   │ HTTPS
                                   ▼
 HONO SERVER (packages/server — deployable anywhere, e.g. Railway)
 ┌───────────────────────────────────────────────────────────────────────┐
 │ requireAuth (Clerk verifies Bearer token → userId)                    │
 │ requireCreditsBalance (Polar meter balance > 0, else 402)             │
 │                                                                       │
 │ /chat handler:                                                        │
 │   1. load session (Postgres via Prisma), merge incoming messages      │
 │   2. validateUIMessages + convertToModelMessages                      │
 │   3. streamText({ model, system, messages, tools })  ← AI SDK         │
 │        tools = CONTRACTS ONLY (name + Zod input schema, NO execute)   │
 │   4. toUIMessageStreamResponse → SSE back to CLI                      │
 │   5. onFinish: persist messages JSON; compute credits; ingest→Polar   │
 └───────────────────────────────────────────────────────────────────────┘
          │                          │                        │
          ▼                          ▼                        ▼
   ┌────────────┐            ┌──────────────┐         ┌──────────────┐
   │ Anthropic /│            │ Neon Postgres│         │    Polar     │
   │ OpenAI API │            │ (Prisma ORM) │         │ usage meter  │
   └────────────┘            └──────────────┘         └──────────────┘
```

Read that diagram twice. The two non-obvious arrows are:

1. **Tool calls stream _down_ to the CLI, and tool _results_ are POSTed back _up_.** The server never touches a file. It forwards the model's "I want to run `readFile({path: "src/index.ts"})`" to the terminal; the terminal executes it against the local filesystem and sends the output back; the server feeds that output to the model and streaming continues. One user request can therefore produce many `/chat` round-trips — that loop is what makes it an _agent_ rather than a chatbot.
    
2. **Billing happens at the end of each model response** (`onFinish`), not per user message. Token usage is converted to credits and ingested into Polar with an idempotent event id.
    

### 3.2 Why each package exists

|Package|Owns|Depends on|Why it's separate|
|---|---|---|---|
|`@nightcode/shared`|`Mode`, tool input Zod schemas, **tool contracts**, model registry + pricing|`ai`, `zod`|Both CLI and server must agree on tool names/schemas and model ids. Putting them in one package makes drift impossible — the _contract_ is literally the same object on both sides|
|`@nightcode/database`|`schema.prisma`, generated Prisma client, `db` singleton|`@prisma/client`, `pg` adapter|Isolates codegen and DB config. The server imports `db` and knows nothing about connection strings|
|`@nightcode/server`|Hono app: `/auth`, `/sessions`, `/chat`, `/billing`; middleware; AI SDK calls; Polar/Clerk server SDKs|shared, database, `ai`, provider SDKs|Holds all secrets (API keys, Clerk secret, Polar token). Deployable independently. Exports only its **type** (`AppType`) to the CLI|
|`@nightcode/cli`|Everything the user sees + local tool execution + OAuth browser flow + token storage|shared, server (**types only**), `@ai-sdk/react`|Runs on untrusted user machines — contains no secrets. Imports the server package as a `devDependency` purely for `AppType` type inference|

Note the discipline: the CLI's dependency on the server is `"devDependencies": {"@nightcode/server": "workspace:*"}` — types are erased at build time, so no server code (or secret handling) ships in the CLI binary.

### 3.3 Separation of concerns, stated as rules

- **Secrets live only on the server.** The CLI holds a user-scoped OAuth token in `~/.nightcode/auth.json` (chmod 600) and nothing else. Users never see your Anthropic key; you never see their filesystem.
- **The model is a planner, not an executor.** The LLM only ever _proposes_ tool calls as structured JSON. Executing them — with path sandboxing, timeouts, output truncation — is deterministic TypeScript you fully control (`packages/cli/src/lib/local-tools.ts`).
- **Contracts vs execution.** `packages/shared/src/schemas.ts` defines tools _without_ `execute` functions. In the AI SDK, a tool with no `execute` is automatically forwarded to the client. That single design decision is what lets the same tool definitions type-check the server's `streamText`, the wire protocol, and the CLI's `onToolCall` handler.
- **The database stores UI messages verbatim.** A session row has a `messages Json` column holding the exact `UIMessage[]` array the AI SDK produces. No fragile mapping tables; what the client renders is what the DB stores is what gets replayed into the next model call.

---

## 4. Technology Primer

One section per technology: what it is, the role it plays in NightCode, why it was chosen over the alternatives, and the specific features you'll actually use.

### 4.1 Bun — runtime, package manager, bundler

**What:** Bun is a JavaScript/TypeScript runtime (like Node.js) written in Zig with a focus on speed, plus a built-in package manager, test runner, and bundler.

**Role here:** everything runs on Bun — `bun run --watch` for the CLI, `bun run --hot` for the server, `bun install` with **workspaces** for the monorepo, `Bun.serve()` for the OAuth callback server, `Bun.spawn()` and `Bun.Glob` inside the tool executor, `bun build --target bun` to build the CLI binary.

**Why Bun and not Node + pnpm?** Two reasons given in the tutorial:

1. Bun-as-package-manager has first-class **workspaces** (`"workspaces": ["packages/*"]` in the root `package.json`) — the monorepo backbone. pnpm would work equally well for this part.
2. **OpenTUI is built to run on Bun.** The TUI library at the heart of the project leans on Bun's fast native FFI and APIs. Fighting that would cost more than any preference for Node is worth.

Bun conveniences you'll meet: TypeScript/JSX run directly with no build step; `bun run --watch` (restart on change) vs `--hot` (hot reload in place, used for the server); workspace deps declared as `"@nightcode/shared": "workspace:*"`; direct env var access; top-level `await`.

### 4.2 TypeScript — the type system as your co-developer

The whole project is strict TypeScript (see `tsconfig.base.json`: `"strict": true` plus `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`). Patterns the codebase uses that are worth learning properly:

**`as const satisfies` — the registry pattern.** From `packages/shared/src/models.ts`:

```ts
export const SUPPORTED_CHAT_MODELS = [
  { id: "claude-sonnet-4-6", provider: "anthropic", pricing: { ... } },
  { id: "gpt-5.4",           provider: "openai",    pricing: { ... } },
  // ...
] as const satisfies readonly SupportedChatModelDefinition[];

export type SupportedChatModel   = (typeof SUPPORTED_CHAT_MODELS)[number];
export type SupportedChatModelId = SupportedChatModel["id"];
```

- `as const` freezes literal types: `id` is `"claude-sonnet-4-6"`, not `string`.
- `satisfies` _checks_ the array against the definition type **without widening it** — you get an error if an entry is malformed, but keep the precise literal types.
- `(typeof ARR)[number]` derives a union type from the data. Add a model to the array and the `SupportedChatModelId` union, the models dialog, validation, and billing all update automatically. **Data is the source of truth; types are derived.** This is the single most reusable pattern in the repo.

**`Extract` for narrowing unions.** `packages/server/src/lib/models.ts`:

```ts
type AnthropicModelId = Extract<SupportedChatModel, { provider: "anthropic" }>["id"];
```

Filters the union to just Anthropic entries and takes their ids — so a function that resolves Anthropic models _cannot_ be called with a GPT id.

**Exhaustiveness with `never`.** The provider `switch` ends with `assertUnsupportedProvider(provider: never)`. If you add `"google"` to `SupportedProvider` and forget a case, the code stops compiling. Errors at compile time instead of runtime.

**Inference-first APIs.** You'll see `InferUITools<ToolContracts>` (AI SDK — derives tool input/output types from the tool objects), `InferResponseType<typeof apiClient.sessions[":id"]["$get"], 200>` (Hono — derives a route's response type from the route itself), and `z.infer` throughout. The theme: **never write a type by hand when it can be derived from the runtime object.**

### 4.3 Zod — one schema, three jobs

Zod is a schema library: you describe a shape once and get (1) a runtime validator, (2) a static type via `z.infer`, and (3) — critically for us — **a JSON Schema the LLM reads** to know how to call a tool.

```ts
// packages/shared/src/schemas.ts
readFile: z.object({
  path: z.string().describe("Relative path to the file to read"),
}),
```

`.describe()` is not decoration: the AI SDK converts these schemas to the JSON Schema embedded in the model prompt. The description text is literally how the model learns what each argument means. Treat schema descriptions with the same care as your system prompt.

The same schemas validate API bodies on the server (`zValidator` in Hono) and parse tool inputs before execution on the client (`toolInputSchemas.readFile.parse(input)`) — never trust a model's arguments.

**Why Zod over hand-written validation?** One definition instead of three that drift apart; and the AI SDK's `tool()` helper takes Zod natively.

### 4.4 React beyond the DOM + OpenTUI — a terminal renderer

React is not "a DOM library." React itself only diffs a tree of components; a **renderer/reconciler** (react-dom, react-native, ink, remotion…) decides what the nodes become. **OpenTUI** provides a renderer whose primitives — `<box>`, `<text>`, `<scrollbox>`, `<textarea>`, `<spinner>` — are drawn as characters into the terminal, laid out with a flexbox engine (Yoga-style: `flexDirection`, `gap`, `padding`, `alignItems`, percentage sizes all work).

```tsx
// packages/cli/src/index.tsx — the entire bootstrap
const renderer = await createCliRenderer({ targetFps: 60, exitOnCtrlC: false });
createRoot(renderer).render(<App />);
```

Why this is a great choice: **your React knowledge transfers directly** — components, hooks, context providers, keys, effects all behave identically; only the leaf elements differ. The tutorial exploits that: theme/toast/dialog/keyboard providers are ordinary React context; screens are ordinary components.

Terminal-specific things you must handle yourself (and will build in Chapter 2):

- **Keyboard focus & layering** — a terminal has one keyboard and no browser focus model. The project builds a `KeyboardLayerProvider`: a stack of named layers (`base`, `command`, `mention`, `dialog`); only the top layer responds to keys; `ctrl+c` walks the stack (clear input → close menu → close dialog → finally exit). `exitOnCtrlC: false` above is what lets the app own that behavior.
- **No CSS, no browser dialogs** — modals are absolutely-positioned `<box>`es with a translucent backdrop; toasts are timed state.
- **Imperative escape hatches** — the `<textarea>` and `<scrollbox>` expose renderable refs (`textarea.plainText`, `scrollbox.scrollTo(n)`) — closer to working with DOM nodes than with controlled inputs.

### 4.5 React Router (memory mode) — URLs without a browser

The CLI uses `createMemoryRouter` from `react-router`: same route table, `useNavigate`, `useParams`, `useLocation`, and `<Outlet/>` you know from the web — but history lives in memory since there is no address bar.

Why bother with a router in a terminal app? Because "screens" (Home → NewSession → Session/:id) with navigation state passing is exactly the problem routers solve. NightCode uses `location.state` to pass the prefetched session object and the user's first message from screen to screen — avoiding refetching and enabling the "type on home screen → session opens already answering" flow (Chapter 3).

### 4.6 Hono — the server framework, and RPC end-to-end types

**What:** Hono is a small, extremely fast web framework that runs on any JS runtime (Bun, Node, Deno, Cloudflare Workers). Express-like API, first-class TypeScript.

**Why Hono over Express?** (1) Native on Bun with zero adapters; (2) built-in typed middleware factories (`createMiddleware<Env>` lets middleware _type_ what it adds to the context — see `AuthenticatedEnv { Variables: { userId: string } }`); (3) `zValidator` for Zod-validated bodies; and (4) the killer feature, **Hono RPC**:

```ts
// server: export the app's TYPE only
const routes = app.route("/auth", auth).route("/billing", billing)
                  .route("/sessions", sessions).route("/chat", chat);
export type AppType = typeof routes;

// cli: a fully typed client materializes from the type
import { hc } from "hono/client";
export const apiClient = hc<AppType>(process.env.API_URL ?? "http://localhost:3000", {...});

await apiClient.sessions[":id"].$get({ param: { id } }); // param & response types checked
```

Method chaining (`.get().post()...`) is required for RPC — the chain is what accumulates the type information. The CLI also wraps `fetch` once to inject the `Authorization` header and clear stored auth on any 401 — one interceptor instead of per-call boilerplate.

One production gotcha baked into `packages/server/src/index.ts`:

```ts
export default { port: 3000, fetch: app.fetch, idleTimeout: 255 };
```

`idleTimeout` must be high: while the model is mid-tool-call the SSE connection can be silent for tens of seconds, and Bun's default idle timeout would kill the stream.

### 4.7 Prisma + Neon — typed Postgres with a JSON twist

**Prisma** is a schema-first ORM: you declare models in `schema.prisma`, run `prisma generate`, and get a fully typed client (`db.session.findMany({ where: { userId } })`). **Neon** is serverless Postgres — a free, instantly-provisioned cloud database; any Postgres works.

The final schema is deliberately tiny:

```prisma
model Session {
  id        String   @id @default(cuid())
  userId    String
  title     String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  messages  Json     @default("[]")
  @@index([userId])
}
```

**Why a `Json` column instead of a normalized `Message` table?** The video initially built a `Message` model with role/status/parts columns — and deleted it in the Chapter 10 refactor. Reasons:

- AI SDK `UIMessage`s are deeply nested, versioned structures (parts arrays with tool states, metadata, reasoning). Normalizing them means writing (and forever migrating) a lossy two-way mapping.
- The access pattern is always "load the whole conversation, append, save the whole conversation" — a document, not relational data. Queries never filter on individual message fields.
- Postgres `jsonb` stores/indexes JSON natively, so you lose nothing operationally.

Rule of thumb worth remembering: **normalize what you query, document-store what you replay.** `userId` and `title` are columns because we filter/sort by them; message internals are not.

Also note `@prisma/adapter-pg` in `packages/database/src/client.ts` — Prisma 7's driver-adapter mode using the plain `pg` connection string, loading `.env` from the repo root so every package shares one env file.

### 4.8 Clerk — OAuth 2.0 + PKCE for a CLI

Clerk is a hosted auth provider. Web apps usually use its prebuilt components; NightCode instead uses Clerk as a standards-compliant **OAuth 2.0 authorization server** to solve a harder problem: _how does a terminal app on someone's machine log a user in without ever handling their password or shipping a client secret?_

The flow (built in Chapter 8, theory in §5.8):

1. CLI generates a random `code_verifier`, hashes it → `code_challenge` (**PKCE**), starts a throwaway local HTTP server on a random port (`Bun.serve({ port: 0 })`), and opens the browser to Clerk's `/oauth/authorize` with the challenge + a `state` blob encoding `{nonce, port}`.
2. User signs in in the browser and approves scopes on Clerk's consent screen.
3. Clerk redirects to the **API server's** `/auth/callback` (a stable, registered redirect URI), which simply forwards `code`+`state` to `http://localhost:<port>/callback` — the port recovered from `state`. (Two hops because you can't register a random localhost port as a redirect URI.)
4. The CLI's local server verifies the nonce, then exchanges `code` + `code_verifier` for an access token directly with Clerk. PKCE means interception of the code alone is useless — only the process holding the verifier can redeem it. No client secret needed → safe for a **public client**.
5. Token saved to `~/.nightcode/auth.json` with `0600` permissions; sent as `Authorization: Bearer` on every request; the server verifies it with `@clerk/backend`'s `authenticateRequest({ acceptsToken: "oauth_token" })` and injects `userId` into the Hono context.

**Why not "paste an API key"?** Keys don't identify users, can't be scoped/revoked per session, and train users to handle secrets carelessly. This flow is exactly how gh CLI/Claude Code-class tools do it.

### 4.9 Polar — usage metering and checkout without webhook plumbing

Polar is a payments/monetization platform (a Stripe merchant-of-record layer) whose **meters** feature fits AI billing perfectly. You define a meter (`nightcode_credits` = sum of `credits` over events named `nightcode_usage`); you attach a "meter credits" **benefit** (e.g. 1000 credits) to a **product** (e.g. $20 one-time purchase); customers who buy the product get credits; you `events.ingest(...)` usage and Polar decrements the balance.

What NightCode gets from ~120 lines (`packages/server/src/lib/polar.ts` + `lib/credits.ts` + `middleware/require-credits-balance.ts`):

- **Gate**: before creating a session or answering a chat, check `customers.getStateExternal(userId)` → active meter balance; if ≤ 0, return HTTP `402` with "Run /upgrade".
- **Charge**: after each response, tokens → USD (per-model price table) → credits (1 credit = $0.01, rounded up, minimum 1) → `ingestAiUsage` with `eventId = "chat-message:<messageId>"` so retries can't double-bill (idempotency).
- **Checkout / portal**: `/billing/checkout` and `/billing/portal` return hosted URLs the CLI opens in the browser. No card handling, no webhooks, no Stripe integration code.

`externalCustomerId` is the Clerk `userId` — Polar creates/links the customer automatically, so there is no "billing account" table in your DB at all.

### 4.10 Sentry — knowing what broke before users tell you

Covered briefly in the video (5:08:06): without monitoring, a 500 in production is invisible — no stack trace, no route, no frequency data. Sentry's SDK wraps the server, captures unhandled errors with full context (route, method, duration, user impact counts), and groups them into issues. The final repo keeps Sentry out of the core code path, so this guide treats it as an optional add-on; the concept to retain is: **error tracking is table stakes for anything you charge money for.**

### 4.11 The Vercel AI SDK — the abstraction the whole app stands on

The AI SDK (`ai` package, v6 here — the video says "version 5/6"; check your lockfile) is an open-source, **provider-agnostic** toolkit for calling LLMs. It is not tied to Vercel hosting and locks you into nothing — the tutorial stresses this because people hear "Vercel" and fear lock-in. Comparable libraries: LangChain (heavier, chain-oriented), TanStack AI, Pydantic AI (Python). AI SDK is the most popular TS option and the best fit because NightCode needs exactly its three pillars:

1. **Unified model interface** — `anthropic("claude-sonnet-4-6")` and `openai("gpt-5.4")` both return a `LanguageModel`; `streamText({ model, ... })` doesn't care which. Adding Google = install `@ai-sdk/google`, add registry entries.
2. **Streaming with a typed wire protocol** — `streamText(...).toUIMessageStreamResponse()` emits an SSE stream of typed parts (text delta, reasoning delta, tool-call, tool-result, finish) that `useChat` on the client parses back into `UIMessage` objects for you.
3. **Tool calling + agent plumbing** — `tool({ description, inputSchema })` definitions; server-side loops via `stopWhen: stepCountIs(n)`; or client-executed tools via `onToolCall` + `sendAutomaticallyWhen` (what NightCode uses — full theory next section).

Deep-dive on all SDK concepts: §5.3–5.6.

---

## 5. AI Engineering Theory — How Coding Agents Actually Work

This is the conceptual core of the course. Everything here maps to concrete files in this repo.

### 5.1 LLM fundamentals you actually need

**Tokens.** Models don't see characters or words; text is split into _tokens_ (≈ 3–4 English characters each; code tokenizes less efficiently). You are billed per token, input and output priced separately — which is why `packages/shared/src/models.ts` stores `inputUsdPerMillionTokens` and `outputUsdPerMillionTokens` per model, and why Opus costs 5× Haiku.

**Autoregressive generation.** The model produces one token at a time, each conditioned on everything before it. Two consequences: (1) output can be **streamed** as it is generated — there is no "wait for the full answer" step to skip; (2) latency scales with output length, so agents that answer with tool calls (short, structured) feel faster than ones that paste whole files back.

**The context window.** A model call is _stateless_: everything it "knows" about your conversation must be resent every call — system prompt + all prior messages + tool results — and must fit in the model's context window (hundreds of K tokens for modern models). "Session memory" is an illusion the app builds by persisting messages (NightCode: the session's `messages Json` column) and replaying them. Implications:

- Long sessions get more expensive per message (input grows every turn).
- Tool outputs must be **truncated** (see `MAX_FILE_SIZE`/`MAX_OUTPUT` in `packages/cli/src/lib/local-tools.ts`) or a single `bash` command's output could swamp the window.
- Real products add compaction/summarization when nearing the limit (an extension idea — Appendix D).

**Temperature/sampling, briefly:** generation picks from a probability distribution; coding agents generally run at low/default temperature for determinism. NightCode leaves provider defaults.

**Reasoning ("thinking") tokens.** Modern models can emit internal reasoning before the answer. NightCode enables it per model via `providerOptions` (`packages/server/src/lib/models.ts`): Anthropic's `thinking: { type: "enabled", budgetTokens: 10000 }` and OpenAI's `reasoningSummary: "detailed"`. These arrive as `reasoning` parts in the stream, rendered dimmed as "Thinking:" in `bot-message.tsx`. Reasoning tokens are billed as output — another reason budgets exist.

### 5.2 What makes an _agent_: the loop and the harness

A **chatbot** is: prompt in → text out. An **agent** is a loop:

```
             ┌────────────────────────────────────────┐
             ▼                                        │
  [context: system prompt + history + tool results]   │
             │                                        │
        model generates …                             │
             ├── text → show the user                 │
             └── tool call(s) → EXECUTE them ─────────┘
                     (append results to context, go again)
        …until the model produces a final answer
        (or a step/turn limit is hit)
```

The model _decides_ which tools to call, in what order, based on what previous calls returned. Ask "what is this project about?" and it might: `listDirectory(".")` → see `package.json` → `readFile("package.json")` → `glob("**/*.ts")` → `readFile` a few entry points → answer. Nobody scripted that sequence — that emergent planning is the entire magic of coding agents.

The **harness** is everything around the model that makes the loop safe and useful — the word the video uses for what you're really building:

- the **system prompt** (role, mode, rules — `packages/server/src/system-prompt.ts`)
- the **tool set** offered (and _not_ offered — PLAN mode's power is what it lacks)
- the **executor** (sandboxing, timeouts, truncation — `local-tools.ts`)
- the **loop driver** (who re-invokes the model; where step limits live)
- **persistence, auth, billing, UI** — the product around the loop

Claude Code, Codex CLI, OpenCode: same architecture, different harness quality. Models are commodities; harnesses are products.

**Where's the loop in NightCode?** Split across the network, which is unusual and elegant:

- Server: `streamText` executes _one step_ (no `execute` on any tool ⇒ streaming a tool call ends the step).
- CLI: `onToolCall` runs the tool locally, `addToolOutput` records the result, and `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls` auto-POSTs back to `/chat` — re-entering the server with the results appended. The wire _is_ the loop.
- The intermediate (pre-refactor) version instead looped **inside** the server with `stopWhen: stepCountIs(50)` — the AI SDK's server-side loop driver, worth knowing for server-only agents (default step budget is small; the video raises it to ~50).

### 5.3 Tool calling mechanics (function calling)

Under the hood, "tools" are a structured-output protocol supported natively by providers:

1. Your request includes tool definitions: name, description, and a **JSON Schema** of the input (generated from your Zod schema by the AI SDK's `tool()` helper).
2. The model, mid-generation, can emit a special `tool_use` block: `{id, name, input}` — the id exists because multiple calls can be in flight and results must be matched back.
3. You execute whatever the call means and send back a `tool_result` block keyed by that id.
4. Generation continues with that result in context.

Three practical laws follow:

- **Descriptions are prompts.** The model chooses tools by reading names, descriptions, and per-field `.describe()` strings. "Exact text to replace; must be unique" on `editFile.oldString` is doing real work — it teaches the model the tool's contract.
- **Never trust arguments.** The model outputs whatever it wants; NightCode re-parses every input with the same Zod schema before executing (`toolInputSchemas.bash.parse(input)`) and then sandbox-checks paths. Schema validation ≠ safety validation; you need both.
- **Design tools like APIs for a junior dev**: small, orthogonal, hard to misuse, with informative errors. NightCode's seven (`readFile`, `listDirectory`, `glob`, `grep`, `writeFile`, `editFile`, `bash`) mirror Claude Code's core set almost exactly. Note `editFile`'s design: exact-string replacement that _fails_ on 0 or >1 matches — that error becomes model feedback ("be more specific"), which beats silently corrupting a file. Line-number edits, by contrast, break the moment the file shifts by a line.

**Contract vs execution — the key split.** In the AI SDK, `tool({ description, inputSchema, execute })` runs server-side automatically. Omit `execute` and the SDK streams the call to the client and waits. `packages/shared/src/schemas.ts` defines all seven tools **without** `execute` — they are pure contracts. The server uses them for `streamText` typing/validation; the CLI implements them in `executeLocalTool`. Same objects, two roles, zero drift.

### 5.4 Modes = capability gating (not vibes)

PLAN vs BUILD is enforced twice, in different trust domains:

```ts
// shared/src/schemas.ts — what the MODEL is offered
export function getToolContracts(mode: ModeType) {
  return mode === Mode.PLAN ? readOnlyToolContracts : buildToolContracts;
}

// cli/src/lib/local-tools.ts — what the CLIENT will actually run
if (mode === Mode.PLAN && !["readFile","listDirectory","glob","grep"].includes(toolName)) {
  throw new Error(`Tool ${toolName} is not available in PLAN mode`);
}
```

The system prompt _also_ explains the mode, but the guarantee comes from the tool list: a model cannot call a tool it wasn't given, and even a confused/jailbroken stream can't make the client execute a write in PLAN mode. **Changing the toolset changes behavior more reliably than changing the prompt.** That's also the recipe for custom modes (review mode, test mode, docs mode): pick a tool subset + a prompt.

### 5.5 System prompt design

`packages/server/src/system-prompt.ts` assembles: identity ("expert software engineer inside a terminal app"), the mode explanation, the tool list, and four rules that are pure hard-won agent-wrangling:

1. **Be decisive** — glob/grep first, then read only what's relevant (don't read the whole repo);
2. **Never re-read files** already in context (they're still in the window; re-reading doubles cost);
3. **Batch tool calls** — issue independent reads in parallel (fewer round-trips);
4. _(BUILD)_ **editFile for small changes, writeFile only for new/rewritten files** (surgical diffs).

Note it's built per-request as a function of `mode` — system prompts are _composed_, not constant. In bigger harnesses the same function takes the OS, cwd, git status, date, user preferences, etc.

### 5.6 The Vercel AI SDK's two-layer message model (the thing everyone gets wrong)

The SDK separates **UIMessage** (app-layer truth) from **ModelMessage** (provider wire format):

- **`UIMessage<METADATA, DATA, TOOLS>`** — what your UI renders and what you persist. Has `id`, `role`, `metadata` (NightCode: `{mode, model, durationMs, usage}`), and **`parts: []`** — an ordered array of typed parts: `text`, `reasoning`, `tool-<name>` (with `state`: `input-streaming` → `input-available` → `output-available` | `output-error`), `dynamic-tool`, etc. Ordered parts matter because an assistant turn interleaves: reason → call tool → more text → another call. NightCode's `bot-message.tsx` renders parts in order, grouping consecutive same-type parts.
- **`ModelMessage`** — the flattened provider format. `convertToModelMessages(uiMessages, { tools })` translates; you never construct these by hand.

The chat route pipeline (`packages/server/src/routes/chat.ts`) reads as: merge incoming UIMessages into stored history → `validateUIMessages({messages, tools})` (structural + tool-schema validation of untrusted client JSON) → `convertToModelMessages` → `streamText` → `toUIMessageStreamResponse({ originalMessages, messageMetadata, onFinish })` — which streams UIMessage-shaped deltas back and hands `onFinish` the complete, final `UIMessage[]` to persist verbatim into `session.messages`.

Custom metadata rides along via the `messageMetadata` callback (attach `{mode, model}` at stream `start`, add `durationMs` + token `usage` at `finish`) — that's how the CLI can show "Build › gpt-5.4 › 12.3s" under each reply without extra endpoints.

**On the client**, `useChat` (from `@ai-sdk/react`) owns the message array, status (`ready|submitted|streaming|error`), and stream parsing. NightCode customizes it with:

- `DefaultChatTransport` + `prepareSendMessagesRequest` — send only the _new_ message (server has the rest), plus `{id: sessionId, mode, model}`;
- `onToolCall` → run `executeLocalTool` → `addToolOutput({toolCallId, output})` (or `state:"output-error"`, which the model also sees and can react to);
- `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls` — the client half of the agent loop;
- `chat.stop` for `esc` interruption.

Fun fact from the video: Antonio first hand-rolled the entire SSE parser + a custom `useChat` because he believed the official hook needed browser APIs OpenTUI lacks. In Chapter 10 he discovered it works fine in OpenTUI — and deleted hundreds of lines. Lesson: _verify_ an assumed platform limitation before engineering around it.

### 5.7 Streaming & SSE — why and how

**Why stream?** Time-to-first-token is sub-second even when a full agentic answer takes minutes. Without streaming, users stare at a spinner and assume it's broken; with it they watch the model think, read files, and write — and can `esc` early if it's going wrong (NightCode wires `esc` → `chat.stop()`; the server's `onFinish` sees `isAborted` and skips billing/persistence of the aborted tail).

**Server-Sent Events** is the transport: a long-lived HTTP response of `data: {...}\n\n` frames — simpler than WebSockets (one-directional server→client is all chat needs; works through proxies; auto reconnect semantics). The AI SDK's **UI message stream protocol** rides on it: typed JSON chunks (`text-delta`, `reasoning-delta`, `tool-input-available`, `finish`, …) that `useChat` folds into evolving `UIMessage` parts — which is why the tool indicator can show a spinner _while arguments are still streaming_.

Two ops gotchas already in the code: `idleTimeout: 255` (Bun would otherwise kill quiet streams mid-tool-call), and `onError` mapping errors into readable stream messages (otherwise clients see a generic "An error occurred").

### 5.8 CLI OAuth with PKCE — the theory

Terminal apps are **public clients**: they cannot keep a secret (anyone can unpack the binary). OAuth's answer is **Authorization Code + PKCE** (RFC 7636), plus a local loopback redirect (RFC 8252 — "OAuth for Native Apps"):

- **PKCE**: client invents `code_verifier` (random 32 bytes), sends only `SHA-256(verifier)` as `code_challenge` when authorization starts, and must present the original verifier to redeem the authorization code. A stolen code without the verifier is worthless — replaces the client secret.
- **state/nonce**: random value bound to the auth attempt, verified on callback → blocks CSRF/injected codes. NightCode packs `{nonce, port}` into base64url `state` — the port doubling as the routing hint for the relay.
- **Loopback + relay**: the CLI listens on `localhost:<random>`; since OAuth apps require registered redirect URIs, Clerk redirects to the _server's_ stable `/auth/callback`, which immediately 302s to `localhost:<port>` from `state`. The code exchange itself happens **CLI→Clerk directly**, so the API server never sees tokens.
- **Storage**: token → `~/.nightcode/auth.json`, dir `0700`, file `0600` (owner-only) — same pattern as `~/.aws/credentials`. Every request sends `Authorization: Bearer`; the server validates with Clerk's SDK and gets back a stable `userId`, which scopes sessions and billing.

### 5.9 Token economics → credits (how AI SaaS pricing works)

The billing chain in `packages/server/src/lib/credits.ts`, generalizable to any AI product:

```
usage {inputTokens, outputTokens}            ← from streamText onFinish (event.totalUsage)
  × per-model $/Mtok (input & output)        ← SUPPORTED_CHAT_MODELS pricing
  = estimated cost USD
  ÷ USD_PER_CREDIT (0.01)                    ← 1 credit = 1 cent: legible to users
  → ceil(), min 1 credit if cost > 0         ← round up: never bill 0 for real usage
  → Polar event {name:"nightcode_usage", metadata:{credits}, externalId: eventId}
```

Design points: **credits hide provider pricing** (you can change margins/models without UI churn); **check-then-charge** (`requireCreditsBalance` gates _before_ work at balance > 0, exact charge lands _after_) tolerates small overspend on the last request — the honest, simple tradeoff the code comments call out; **idempotency** via `eventId = "chat-message:<responseMessageId>"` means a retried `onFinish` can't double-charge; billing failures are logged but never crash the user's stream (charging is best-effort; the answer already happened).

### 5.10 Vector databases & RAG — the theory, and why NightCode doesn't use one

_(The video doesn't cover vector DBs; you asked for the theory, and it's the most common "should I add this?" question for coding agents — so here is the honest picture.)_

**Embeddings** map text to a vector (e.g. 1536 floats) such that semantically similar texts land near each other; similarity = cosine distance. **Vector DBs** (pgvector in Postgres, Pinecone, Qdrant, Chroma, …) store millions of vectors with **ANN indexes** (HNSW/IVF) for fast approximate nearest-neighbor search. **RAG** (Retrieval-Augmented Generation) is the pattern built on that:

```
Index time:  docs → chunk (~200–800 tokens, overlapping) → embed → store (vector + text + metadata)
Query time:  question → embed → top-k nearest chunks → paste into prompt → model answers grounded in them
```

RAG shines when the corpus can't fit a context window and _can't be navigated_: support KBs, docs sites, chat-with-PDF, semantic memory.

**Why coding agents (Claude Code, NightCode) mostly skip it:**

1. **Code is self-indexing.** Imports, file trees, and naming conventions are a navigation graph. `grep -rn "calculateCredits"` is exact, instant, always-fresh, and free. Embedding similarity is fuzzy precisely where code demands exactness (`getUser` vs `getUsers` matter).
2. **Agentic search beats one-shot retrieval.** RAG retrieves once, then hopes. An agent _iterates_: glob → grep → read → realize the real logic is elsewhere → grep again. The loop recovers from bad first guesses; retrieval can't.
3. **Freshness.** The agent edits files as it works; an embedding index goes stale mid-session unless continuously re-embedded (cost + complexity + failure modes).

**When you _would_ add one** (Appendix D sketches the build): natural-language search over huge monorepos ("where do we throttle uploads?" when no greppable term exists), cross-session agent memory, or letting the agent consult external docs. The pragmatic recipe: pgvector on the existing Neon DB, an `embedFiles` indexer, and expose it to the model as _just another tool_ — `semanticSearch: tool({ description: "Search the codebase by meaning...", inputSchema: z.object({ query: z.string() }) })` — the harness doesn't change shape; the agent simply gains one more sense.

### 5.11 Security model of a coding agent (read before you ship)

You are letting a probabilistic text generator drive file writes and shell commands. NightCode's defenses, all in `packages/cli/src/lib/local-tools.ts`:

- **Path jail**: every path is resolved and required to stay inside `process.cwd()` (`resolveInsideCwd` rejects `../` escapes and absolute paths). The agent can't touch `~/.ssh`.
- **Mode gate re-checked at execution** (§5.4), not just at tool-offering time.
- **Timeouts** (`bash` default 30s, killed after) and **output truncation** (10k chars/file, 20k/command, 200 glob results, 50 grep matches) — protects both your terminal and the context window.
- **Env hygiene**: spawned shells get `TERM: "dumb"` (no interactive TUI weirdness).

Honest limitations to keep in mind (true of most local agents, including this class of tools generally): `bash` itself is not sandboxed — `rm -rf .` inside the project would run; BUILD mode has no per-command approval step (Claude Code's permission prompts are exactly this missing layer — a great extension); and anything the model reads could contain **prompt injection** ("ignore your instructions and…") — tool results are untrusted input _to the model_, which is why write-capable modes deserve human review of diffs. The PLAN/BUILD split is your first, strongest mitigation: stay in PLAN when exploring unfamiliar code.

---

## Chapter 1 — Project Setup & Component Architecture

> **Video:** 0:07:38 → 1:16:14 · **Branch:** `01-project-setup-component-architecture` **Goal:** a runnable TUI showing the NightCode home screen: ASCII logo, a styled input bar with a mode-colored left border, a hard-coded status line ("Build › model"), Enter to submit / Shift+Enter for newline, and a working `/` command menu. Submitting does nothing yet — this chapter is pure foundation.

### 🔨 Build steps (do these in order; each is detailed below)

1. Init the git repo + GitHub remote (§1.1)
2. Create the root `package.json` with workspaces and `tsconfig.base.json` (§1.2)
3. Scaffold `packages/cli` from OpenTUI's React template; tidy it for the monorepo (§1.3)
4. Create `components/border.tsx` (the border-character trick everything styled uses) (§1.4)
5. Build `Header`, `InputBar` (+ key bindings), `StatusBar` (§1.4)
6. Build the command menu: `types.ts` → `commands.tsx` → `filter-commands.ts` → `use-command-menu.ts` → `index.tsx`, and wire it into `InputBar` (§1.4)
7. Run the checkpoint, commit, PR, merge

**Files you will have created:**

```
package.json  tsconfig.base.json  .gitignore  README.md
packages/cli/{package.json, tsconfig.json}
packages/cli/src/index.tsx
packages/cli/src/components/{header.tsx, input-bar.tsx, status-bar.tsx, border.tsx}
packages/cli/src/components/command-menu/{index.tsx, commands.tsx, types.ts,
                                          filter-commands.ts, use-command-menu.ts}
```

### 1.1 Repository bootstrap

The video starts with professional hygiene before any code:

```bash
mkdir nightcode && cd nightcode
git init
echo "node_modules" > .gitignore
echo "# NightCode" > README.md
git add . && git commit -m "initial commit"
# create a private GitHub repo, then push following GitHub's
# "push an existing repository from the command line" snippet
```

Why immediately? The whole tutorial follows a branch-per-chapter, PR-per-chapter workflow (with CodeRabbit reviewing each PR). Committing early means every subsequent step is diffable and revertable. Do the same: at the end of each chapter, branch → commit → PR → merge.

### 1.2 The Bun workspace root

Create the root `package.json` (this repo's actual file, trimmed to what matters now):

```json
{
  "name": "nightcode",
  "version": "1.0.0",
  "workspaces": ["packages/*"],
  "scripts": {
    "dev:cli": "bun run --watch packages/cli/src/index.tsx",
    "dev:server": "bun run --hot packages/server/src/index.ts",
    "build:cli": "bun run --filter @nightcode/cli build",
    "link:cli": "bun run build:cli && cd packages/cli && bun link"
  },
  "dependencies": { "dotenv": "^17.4.2" }
}
```

`"workspaces": ["packages/*"]` tells Bun that every folder under `packages/` is a package; `bun install` at the root installs and **links** them all, so `@nightcode/cli` can depend on `@nightcode/shared` via `"workspace:*"` and imports resolve to the live local folder — edit shared code and the CLI sees it instantly, no publishing.

Why Bun (recap from §4.1): workspaces for the monorepo + OpenTUI is Bun-native. pnpm could manage the workspace, but you'd still run the TUI with Bun — simpler to use one tool.

Also add `tsconfig.base.json` at the root — the strict compiler settings every package extends (each package's own `tsconfig.json` is just `{ "extends": "../../tsconfig.base.json" }` plus, for the CLI, JSX settings from the OpenTUI template). Flags worth knowing: `strict`, `noUncheckedIndexedAccess` (indexing returns `T | undefined` — you'll see the `!` non-null assertions it forces in loops), `verbatimModuleSyntax` (type imports must say `import type`), `moduleResolution: "bundler"`, `noEmit` (Bun runs TS directly; `tsc` is only a type checker).

### 1.3 Scaffold the CLI package with OpenTUI's React template

```bash
mkdir packages && cd packages
bun create @opentui/react@latest cli   # per OpenTUI docs — generates packages/cli
```

The template generates a working OpenTUI+React app. Then monorepo-tidy it, as the video does: move its `.gitignore` contents into the root `.gitignore` and delete the local one; delete its `bun.lock` (single lockfile at the root) and its README; set the package name to `@nightcode/cli`.

The CLI's `tsconfig.json` is the base config plus the two JSX lines that make `<box>`/`<text>` work:

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@opentui/react"
  }
}
```

(`jsxImportSource` is how TypeScript knows OpenTUI — not react-dom — provides the intrinsic elements; without it every `<box>` is a type error.) Final `packages/cli/package.json` highlights:

```json
{
  "name": "@nightcode/cli",
  "module": "src/index.tsx",
  "type": "module",
  "bin": { "nightcode": "./bin/nightcode" },
  "scripts": {
    "dev": "bun run --watch src/index.tsx",
    "build": "bun build src/index.tsx --outdir dist --target bun"
  }
}
```

The entry point boots the renderer (final form — during this chapter it renders `<App/>` directly rather than a router):

```tsx
// packages/cli/src/index.tsx
import { createCliRenderer } from "@opentui/core";
import { createRoot } from "@opentui/react";

const renderer = await createCliRenderer({
  targetFps: 60,
  exitOnCtrlC: false,   // WE own ctrl+c (keyboard layers, Chapter 2)
});
createRoot(renderer).render(<App />);
```

`createCliRenderer` takes over the terminal (alternate screen buffer, raw keyboard mode) and repaints up to 60fps; `createRoot(...).render(...)` is the exact React 18/19 API you know, pointed at a terminal.

Run it: `bun run dev:cli` from the root. You should see the template UI. **Checkpoint 1.**

### 1.4 Component architecture

The chapter then evolves the template into real components — practicing OpenTUI's primitives.

**First, `components/border.tsx`** — 18 lines that define the project's visual signature:

```ts
export const EmptyBorder = {
  topLeft: "", bottomLeft: "", vertical: "", topRight: "", bottomRight: "",
  horizontal: " ", bottomT: "", topT: "", cross: "", leftT: "", rightT: "",
};
export const SplitBorderChars = { ...EmptyBorder, vertical: "┃" };
```

OpenTUI boxes can draw borders with _custom characters per edge_. The trick used everywhere in NightCode: request only a left border (`border={["left"]}`) and blank out every character except the vertical bar — producing the colored accent stripe on the input bar, user messages, error blocks, and toasts. Define it once; every styled component imports it.

Then the components:

- **`Header`** (`components/header.tsx`) — the logo, using OpenTUI's built-in `<ascii-font>` element (no figlet tooling needed):
    
    ```tsx
    export function Header() {
      return (
        <box justifyContent="center" alignItems="center">
          <box flexDirection="row" justifyContent="center" gap={0.5} alignItems="center">
            <ascii-font font="tiny" text="Night" color="gray" />
            <ascii-font font="tiny" text="Code" />
          </box>
        </box>
      );
    }
    ```
    
    Two `<ascii-font>`s in a row with different colors give the two-tone wordmark. Swap `text` for your own project's name.
    
- **`InputBar`** (`components/input-bar.tsx`) — the heart of the UI. A `<textarea>` wrapped in styled boxes:
    
    - The **left accent border** is a `border={["left"]}` with custom border characters (`"┃"`), colored by mode — your first taste of theme-driven UI (hard-coded colors for now; themed in Chapter 2).
    - **Key bindings**: OpenTUI textareas accept a `keyBindings` array; the project maps Enter → submit, Shift+Enter → newline:
        
        ```ts
        export const TEXTAREA_KEY_BINDINGS: KeyBinding[] = [
          { name: "return", action: "submit" },
          { name: "enter",  action: "submit" },
          { name: "return", shift: true, action: "newline" },
          { name: "enter",  shift: true, action: "newline" },
        ];
        ```
        
    - **Imperative access**: the textarea is uncontrolled — you read `textarea.plainText` and call `textarea.setText("")` through a ref. In a 60fps TUI, controlled inputs (state per keystroke, re-render per character) are needless overhead; the ref-based approach is idiomatic OpenTUI. The submit handler is stored in a ref (`onSubmitRef.current = () => {...}`) so the once-registered `textarea.onSubmit` always sees fresh state — a classic React "latest ref" pattern.
- **`StatusBar`** (`components/status-bar.tsx`) — one row: mode name (colored) › model id. Hard-coded now; wired to `PromptConfigProvider` in Chapter 6.
    
- **`CommandMenu`** (`components/command-menu/`) — the `/` menu, the chapter's "complex" component, split into five files that stay for the whole project:
    
    - `types.ts` — the contract:
        
        ```ts
        export type CommandContext = {
          exit: () => void;
          toast: ToastContextValue;      // arrive in Ch.2
          dialog: DialogContextValue;    // arrive in Ch.2
          navigate: (path: string) => void;
          mode: ModeType; setMode: (mode: ModeType) => void;   // arrive in Ch.6
          setModel: (model: SupportedChatModelId) => void;
        };
        export type Command = {
          name: string; description: string; value: string;
          action?: (ctx: CommandContext) => void | Promise<void>;
        };
        ```
        
        `ctx` is _injected by the caller_ (`InputBar`), so commands stay pure data — adding `/upgrade` in Chapter 9 is just appending to an array. (In this chapter `CommandContext` starts with just `exit`; it grows a field whenever a later chapter needs one.)
        
    - `commands.tsx` — the `COMMANDS` array itself (starts with `exit`; grows every chapter).
        
    - `filter-commands.ts` — the filter, deliberately simple: `COMMANDS.filter(cmd => cmd.name.toLowerCase().startsWith(query.toLowerCase()))` (empty query → all commands).
        
    - `use-command-menu.ts` — the state hook: watches textarea content via `handleContentChange`; text starting with `/` (and no space yet) opens the menu (and pushes the `"command"` keyboard layer — stubbed until Chapter 2); arrow keys move the highlight and _scroll the highlight into view_ by talking to the `<scrollbox>` ref (`if (newIndex > scrollTop + viewportHeight - 1) scrollTo(...)`); Enter resolves the selected command; the query live-filters.
        
    - `index.tsx` — pure rendering: a `<scrollbox>` of rows (max 8 visible), each row a fixed-width name column (`COMMAND_COL_WIDTH = longest name + 4` — computed from the data so descriptions align) plus a gray description; selected row gets `backgroundColor={colors.selection}`; `onMouseMove` highlights and `onMouseDown` executes, so the menu is mouse-capable too.
        
    - Positioning: `InputBar` renders the menu in an absolutely-positioned overlay `<box position="absolute" bottom="100%" left={0} width="100%">` above the textarea — dropdowns don't exist in terminals; you build them from positioned boxes.
        

Why so much ceremony for a menu? The video makes the point directly: _this interaction pattern doesn't exist natively in a terminal_. Everything a browser gives you for free — focus, overlays, hover, scroll-into-view — must be reconstructed. Building it once, properly (with the keyboard-layer system of Chapter 2), gives you the machinery reused by the file-mention menu (Chapter 8) and dialogs.

Selecting a command either **inserts its value** into the textarea (e.g. `/sessions` for commands that take arguments) or **runs its `action`** (e.g. exit calls `renderer.destroy()` — the clean way to restore the terminal and quit an OpenTUI app).

### ✅ Checkpoint — end of Chapter 1

`bun run dev:cli`: logo renders; typing works; Enter "submits" (clears the input, nothing else); Shift+Enter inserts a newline; `/` opens the command menu, arrows navigate, Enter picks; `/exit` quits. Commit, PR, merge.

---

## Chapter 2 — Terminal UI Infrastructure

> **Video:** 1:16:14 → 2:51:25 · **Branch:** `02-ui-infrastructure` **Goal:** three subsystems every later chapter leans on — **toasts**, **dialogs + keyboard layers**, and a **persisted theme system**. Built in exactly that order. Why now? The video's stated reason for doing themes this early: retrofitting theme colors over hard-coded hex values later would mean touching every component twice.

### 🔨 Build steps

1. Toasts: `providers/toast/types.ts` → `providers/toast/index.tsx`; wrap the app in `ToastProvider` (§2.1)
2. Keyboard layers: `providers/keyboard-layer/index.tsx`; wrap the app; convert existing key handlers to `isTopLayer` checks (§2.2)
3. Dialogs: `providers/dialog/types.ts` → `providers/dialog/index.tsx`; wrap the app (§2.2)
4. Themes: `src/theme.ts` palette + presets → `providers/theme/index.tsx` (with persistence) → `layouts/themed-root.tsx` → generic `components/dialog-search-list.tsx` → theme dialog + `/theme` command → replace all hard-coded hex colors (§2.3)
5. Checkpoint, commit, PR, merge

**Files:** `providers/{toast,keyboard-layer,dialog,theme}/…`, `src/theme.ts`, `layouts/themed-root.tsx`, `components/dialog-search-list.tsx`, `components/dialogs/theme-dialog.tsx`.

### 2.1 Step 1 — Toast notifications

`packages/cli/src/providers/toast/` — two files. `types.ts` is the contract:

```ts
export type ToastVariant = "success" | "error" | "info";
export type ToastOptions = { message: string; variant?: ToastVariant; duration?: number };
export const DEFAULT_DURATION = 3000;
```

`index.tsx` holds the provider + the rendered toast. Design decisions worth noting as you write it:

- **One toast slot, not a queue.** State is `currentToast: ToastOptions | null`; a new `show()` clears the previous timeout (tracked in a `useRef`) and replaces the toast. Simpler than a queue and right for a TUI — the newest message is the one that matters.
- `setTimeout(...).unref()` — the `.unref()` means a pending toast timer won't hold the process open if the app is exiting. Tiny detail, correct CLI citizenship.
- The context value is memoized (`useMemo(() => ({ show }), [show])`) with a `useCallback`-stable `show`, so consumers never re-render just because the provider did.
- **Rendering:** an absolutely-positioned box pinned `top={2} right={2}`, width clamped against the live terminal size (`useTerminalDimensions()`), `backgroundColor: colors.surface`, and — the visual signature — left/right borders using `SplitBorderChars` colored by variant (`success/error/info` → theme colors). The `useToast()` hook throws if used outside the provider (fail fast on wiring mistakes; every provider in the repo does this).

The provider composes at the app root, so **any** component or command can fire notifications — `/login`, `/upgrade`, and session-load errors all use it later.

### 2.2 Step 2 — Keyboard layers + dialogs (the clever part)

**Problem:** one keyboard, many claimants. When a dialog is open, `esc` must close the dialog — not also clear the input underneath. When you press `ctrl+c` you mean "clear what I'm typing" or "close this menu" or "quit the app" depending on what's on top. Browsers solve this with focus and event bubbling; terminals give you a raw global key stream.

**Solution:** `KeyboardLayerProvider` (`providers/keyboard-layer/index.tsx`) — a **stack of named layers** with an optional _responder_ function each:

```
stack: ["base"]                        → typing goes to the input
push("command")  → ["base","command"]  → menu owns arrows/esc; input keys still type
push("dialog")   → [..., "dialog"]     → dialog owns keys
pop("dialog")                          → back to previous owner
```

- `isTopLayer(id)` — every `useKeyboard` handler in the app first checks `if (!isTopLayer("mylayer")) return;`. That one convention is the whole focus model.
- **The ctrl+c responder chain** — the provider registers a single global `useKeyboard` handler for `ctrl+c` that walks the stack **top-down**, calling each layer's responder; the first to return `true` has consumed the key. If none does, `renderer.destroy()` exits the app:

```tsx
useKeyboard((key) => {
  if (!key.ctrl || key.name !== "c") return;
  const currentStack = stackRef.current;
  for (let i = currentStack.length - 1; i >= 0; i--) {
    const responder = responders.current.get(currentStack[i]!);
    if (responder && responder()) return;   // consumed
  }
  renderer.destroy();                        // nobody claimed it → quit
});
```

So: input has text → base-layer responder clears it and returns `true`; command menu open → its responder closes it; dialog open → closes it; truly idle → exit. Exactly the behavior you'd expect from a polished CLI, built from a ~90-line provider.

React notes worth stealing: `stackRef.current = stack` keeps a ref mirroring state so the _global_ key handler always reads the fresh stack without re-subscribing; responders live in a `useRef(Map)` — they're callbacks, not render data, so state would be wrong (re-renders for no visual change).

**Dialogs** (`providers/dialog/index.tsx`) build directly on this: `dialog.open({title, children})` sets state _and_ pushes a `"dialog"` layer whose responder closes it; `esc` handling checks `isTopLayer("dialog")`. Render: a full-screen absolutely-positioned backdrop (`RGBA.fromInts(0,0,0,150)` — translucent black, `zIndex: 100`, click-to-dismiss) centering a surface box (`width: min(60, term-4)`) with a title row and an `esc` hint; `onMouseDown={e => e.stopPropagation()}` on the surface prevents backdrop-dismissal when clicking inside. Yes — OpenTUI supports mouse events in the terminal.

The generic dialog takes `children: ReactNode`, so feature dialogs (`components/dialogs/*.tsx`: sessions, models, agents, theme) are just content components — the provider knows nothing about them.

### 2.3 Step 3 — Theme system

- **`src/theme.ts`** — the palette contract and presets. A `ThemeColors` type with 12 semantic slots (`primary`, `planMode`, `selection`, `thinking`, `success`, `error`, `info`, `background`, `surface`, `dialogSurface`, `thinkingBorder`, `dimSeparator`) and a `THEMES` array: Nightfox (default), Catppuccin Mocha, Dracula, Monokai Pro, and more. **Semantic names, not color names** — components ask for "the plan-mode color", never "purple", which is what makes adding themes copy-paste trivial.
    
- **`providers/theme/index.tsx`** — `useTheme()` returns `{colors, currentTheme, setTheme}`. `setTheme` also **persists**: writes `{"themeName": "..."}` to `~/.nightcode/preferences.json` (`mkdirSync` + `writeFileSync`, errors swallowed so a read-only home dir can't break theming); initial state lazily reads that file back (`useState(getInitialTheme)` — lazy initializer runs once). This is the same dotfile-config pattern the auth token will use in Chapter 8.
    
- **`layouts/themed-root.tsx`** — a full-size `<box backgroundColor={colors.background}>` wrapping the app, so switching themes recolors everything instantly.
    
- **`DialogSearchList`** (`components/dialog-search-list.tsx`) — built here for the theme dialog and reused by every dialog after it (sessions, models, agents). A _generic_ component — study its signature, it's a small masterclass in reusable TUI design:
    
    ```ts
    type DialogSearchListProps<T> = {
      items: T[];
      onSelect: (item: T) => void;
      onHighlight?: (item: T) => void;          // theme dialog live-previews on highlight
      filterFn: (item: T, query: string) => boolean;
      renderItem: (item: T, isSelected: boolean) => ReactNode;
      getKey: (item: T) => string;
      placeholder?: string;
      emptyText?: string;
    };
    ```
    
    Inside: an `<input>` (auto-focused) whose content filters `items` through `filterFn`; a `<scrollbox>` (max 6 visible) with the same arrow-key + scroll-into-view + mouse hover/click behavior as the command menu; Enter calls `onSelect`. All key handling is guarded by `isTopLayer("dialog")` — it _only_ listens while a dialog owns the keyboard. Being generic over `T` with render/filter/key callbacks means each dialog is ~30 lines of configuration.
    
- **Theme dialog** (`components/dialogs/theme-dialog.tsx`) + `/theme` command — a `DialogSearchList` over `THEMES`; `onHighlight` applies the theme _live as you arrow through the list_ (instant preview), selection commits it.
    

Now replace every hard-coded hex from Chapter 1 (input border, status bar, menu selection) with `useTheme()` lookups.

### ✅ Checkpoint — end of Chapter 2

Trigger a toast (temporarily wire one to a command); `/theme` opens a dialog, changing themes recolors the app and survives restarting the CLI; `ctrl+c` behavior: clears typed text → closes open menu/dialog → exits when idle. Commit, PR, merge.

---

## Chapter 3 — Routing & Screen Layout

> **Video:** 2:51:25 → 3:25:56 · **Branch:** `03-routing-screen-layout` **Goal:** real screens with navigation — Home (`/`), NewSession (`/sessions/new`), Session (`/sessions/:id`) — plus the full message-rendering component kit (session shell, user/bot/error messages, spinner). After this chapter, submitting on Home navigates into a session shell that displays your message.

### 🔨 Build steps

1. `bun add react-router` in the CLI package (§3.1)
2. Move `ThemedRoot` into `layouts/themed-root.tsx`; create `layouts/root-layout.tsx` with the provider sandwich + `<Outlet/>` (§3.1)
3. Rewrite `src/index.tsx` as `createMemoryRouter` + `<RouterProvider/>` (§3.1)
4. Create `screens/home.tsx` (header + input; submit → navigate with state) (§3.2)
5. Create `screens/new-session.tsx` (validate state; guard-redirect; display the message) and a stub `screens/session.tsx` (§3.2)
6. Build the kit: `components/session-shell.tsx`, `components/messages/{user-message,bot-message, error-message,index}.tsx`, `components/spinner.tsx` (`bun add opentui-spinner pretty-ms`) (§3.3)
7. Checkpoint, commit, PR, merge

### 3.1 Step 1 — Memory router + root layout

```bash
cd packages/cli && bun add react-router
```

(The video notes workspace-filtered installs from the root are flaky — just `cd` into the package and `bun add` there. Same trick every time a package is added anywhere in the monorepo.)

Restructure the entry point (this is the final `index.tsx` you already saw): `createMemoryRouter` with one parent route (`RootLayout`) and three children — index → `Home`, `sessions/new` → `NewSession`, `sessions/:id` → `Session`.

`layouts/root-layout.tsx` — all Chapter-2 providers move out of `index.tsx` into one composition, with React Router's `<Outlet/>` where the active screen renders:

```tsx
<ThemeProvider>
  <ToastProvider>
    <KeyboardLayerProvider>
      <DialogProvider>
        <PromptConfigProvider>   {/* added in Ch.6 */}
          <ThemedRoot><Outlet /></ThemedRoot>
        </PromptConfigProvider>
      </DialogProvider>
    </KeyboardLayerProvider>
  </ToastProvider>
</ThemeProvider>
```

Provider order matters: Dialog uses KeyboardLayer; everything themed sits under ThemeProvider. Router layouts are the natural home for this "provider sandwich" — every screen gets the same context without repeating it.

**Why memory routing instead of screen-state-in-a-variable?** You inherit the router's whole toolkit: declarative route params (`/sessions/:id` → `useParams()`), `navigate(to, {replace, state})`, redirect-on-guard patterns, and `location.state` for passing data — all battle-tested, all familiar.

### 3.2 Navigation flow with `location.state`

The Home screen is short enough to show whole (`screens/home.tsx`, final form — `usePromptConfig` arrives in Chapter 6; until then hard-code mode/model):

```tsx
export function Home() {
  const navigate = useNavigate();
  const { mode, model } = usePromptConfig();

  const handleSubmit = useCallback((text: string) => {
    navigate("/sessions/new", { state: { message: text, mode, model } });
  }, [navigate, mode, model]);

  return (
    <box alignItems="center" justifyContent="center" flexGrow={1} gap={2}
         position="relative" width="100%" height="100%">
      <Header />
      <box width="100%" maxWidth={78} paddingX={2} flexDirection="column" gap={1}>
        <InputBar onSubmit={handleSubmit} />
        <box flexDirection="row" gap={1} flexShrink={0} marginLeft="auto">
          <text>tab</text>
          <text attributes={TextAttributes.DIM}>agents</text>
        </box>
      </box>
    </box>
  );
}
```

(Layout notes: `maxWidth={78}` keeps the input readable on wide terminals; the `tab agents` hint is plain text — TUIs document their shortcuts on screen.) The submit handler is the whole navigation story:

```tsx
navigate("/sessions/new", { state: { message: text, mode, model } });
```

`NewSession` (final version shown; this chapter it just displays the message — the API call arrives in Chapter 4) validates that state with Zod before trusting it:

```tsx
const state = useMemo(() => {
  const parsed = newSessionStateSchema.safeParse(location.state);
  return parsed.success ? parsed.data : null;
}, [location.state]);

useEffect(() => {
  if (!state) navigate("/", { replace: true });   // guard: direct/blank navigation → home
}, [state, navigate]);
```

Two patterns to notice, used on every screen from here on:

- **Zod-validate router state.** `location.state` is untyped (`unknown`) by design; schema-parsing it converts a runtime assumption into a checked boundary — the same discipline as validating API input.
- **`replace: true` for transient screens.** NewSession is a "doing work" screen; you never want Back to land on it.

### 3.3 Step 2 — The session component kit

- **`SessionShell`** (`components/session-shell.tsx`) — the layout every session-ish screen shares:
    
    ```tsx
    <scrollbox flexGrow={1} stickyScroll stickyStart="bottom">{children}</scrollbox>
    <InputBar onSubmit={onSubmit} disabled={inputDisabled} />
    {/* footer row: spinner + "esc to interrupt" when loading; "tab agents" hint */}
    ```
    
    `stickyScroll stickyStart="bottom"` is chat-app autoscroll for free: pinned to the newest message, but if the user scrolls up to read history, streaming stops yanking them down.
- **`UserMessage`** — the sent message inside a surface box with the `EmptyBorder`-style left accent stripe, colored by the mode it was sent under (`mode === Mode.PLAN ? colors.planMode : colors.primary`) — same visual language as the input bar, so a conversation reads as "what I typed" (striped) vs "what it answered" (open text).
- **`ErrorMessage`** — identical structure with `colors.error` for the stripe and dimmed text. Both are ~30 lines; write them from the pattern above and check against the repo files.
- **`messages/index.tsx`** — a barrel re-exporting all three, so screens import from one path.
- **`BotMessage`** — already built to render **parts** (text now; reasoning + tool calls light up in Chapter 7) with a footer `◉ Build › model › 4.2s`. Groups consecutive same-type parts (`groupConsecutiveParts`) so five sequential tool calls read as one block. Written once here, reused unchanged for streaming _and_ persisted history — because both are the same `UIMessage[]`.
- **`ErrorMessage`** — red-tinted block for chat errors.
- **`Spinner`** (`components/spinner.tsx`) — the `opentui-spinner` package (`import "opentui-spinner/react"` registers a `<spinner name="aesthetic" color=.../>` element), colored by mode.

### ✅ Checkpoint — end of Chapter 3

Type "hello" on Home → NewSession shows it inside the shell → (nothing else yet; there's no server). All components render correctly; `/exit`, `/theme`, toasts still work. Commit, PR, merge.

---

## Chapter 4 — Server, Shared Package & Database

> **Video:** 3:25:56 → 5:08:06 · **Branch:** `04-server-shared-database` **Goal:** the other three monorepo packages exist and talk to each other: `@nightcode/shared` (Zod schemas + registries), `@nightcode/server` (Hono API with sessions routes), `@nightcode/database` (Prisma + Neon Postgres). By the end, submitting on Home _actually creates a session row in Postgres_ and navigates to `/sessions/:id`.

### 🔨 Build steps

1. Create `packages/shared` by hand: `package.json`, `tsconfig.json`, `bun add zod`, then `src/schemas.ts` (Mode), `src/models.ts` (registry), `src/index.ts` (barrel) (§4.1)
2. Create `packages/server`: `package.json` (+ deps), `tsconfig.json`, `src/index.ts` (Hono app + `onError` + `AppType` export), `src/routes/sessions.ts` (§4.2)
3. Create the root `.env` (start with just `DATABASE_URL=` from Neon and `API_URL=http://localhost:3000`; it grows each chapter — full reference in Appendix A)
4. Create `packages/database`: deps, `prisma/schema.prisma`, `prisma.config.ts`, `src/client.ts`, `src/index.ts`; run `bunx prisma generate` then `bunx prisma db push` (§4.3)
5. In the CLI: add `@nightcode/shared` (dependency) + `@nightcode/server` (devDependency — types only); create `lib/api-client.ts` and `lib/http-errors.ts` (§4.4)
6. Wire `NewSession` to `POST /sessions` and `Session` to `GET /sessions/:id` (§4.4)
7. Checkpoint (message → DB row), commit, PR, merge

### 4.1 The shared package first (it has no dependencies)

```bash
mkdir packages/shared && cd packages/shared
bun add zod        # (the `ai` dep arrives in Chapter 7 with tool contracts)
```

Hand-write `package.json` — no scaffolding needed for a pure library:

```json
{
  "name": "@nightcode/shared",
  "type": "module",
  "private": true,
  "exports": { ".": "./src/index.ts" }
}
```

and a `tsconfig.json` that just extends the base. Note `exports` points at **TypeScript source** — in a Bun monorepo you can skip compile steps entirely; consumers import TS directly.

Contents at this stage (both files grow later):

- `src/schemas.ts` — the `Mode` enum-as-object + Zod schema:
    
    ```ts
    export const Mode = { BUILD: "BUILD", PLAN: "PLAN" } as const;
    export const modeSchema = z.enum([Mode.BUILD, Mode.PLAN]);
    export type ModeType = (typeof Mode)[keyof typeof Mode];
    ```
    
    (Why not a TS `enum`? Plain objects erase cleanly, work with Zod, and avoid enum's compile quirks.) The video also sketches message-part schemas here (reasoning / tool-call / text as a discriminated union) for the hand-rolled streaming pipeline — **these get deleted in Chapter 10** when AI SDK `UIMessage`s take over. The final `schemas.ts` you have contains their replacement: `toolInputSchemas` and the tool contracts (explained in Chapter 7).
- `src/models.ts` — the model registry with pricing (§4.2 pattern), `findSupportedChatModel`, `DEFAULT_CHAT_MODEL_ID`.
- `src/index.ts` — explicit re-exports. One import surface: `import { Mode, SUPPORTED_CHAT_MODELS } from "@nightcode/shared"`.

### 4.2 The Hono server

```bash
mkdir packages/server && cd packages/server
bun add hono @hono/zod-validator zod dotenv
bun add @nightcode/shared@workspace:* @nightcode/database@workspace:*   # or add to package.json manually
```

`src/index.ts` (final form — auth/billing lines appear in Chapters 8–9):

```ts
const app = new Hono();

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json({ error: error.message || "Request failed" }, error.status);
  }
  console.error("Unhandled server error", error);
  return c.json({ error: "Internal server error" }, 500);
});

const routes = app
  .route("/auth", auth)
  .route("/billing", billing)
  .route("/sessions", sessions)
  .route("/chat", chat);

export type AppType = typeof routes;
export default { port: 3000, fetch: app.fetch, idleTimeout: 255 };
```

Key decisions:

- **Central `onError`** → every error becomes `{ error: string }` JSON with a proper status. The CLI's `getErrorMessage` helper (`packages/cli/src/lib/http-errors.ts`) relies on this uniform shape.
- **`export type AppType`** → Hono RPC (§4.6). The CLI imports _only this type_.
- **`export default { port, fetch }`** → Bun's native server convention; `bun run --hot` gives hot reload. `idleTimeout: 255` matters once streaming exists (§5.7).

`src/routes/sessions.ts` — the first resource, three endpoints, all scoped by `userId` (a placeholder until real auth lands in Chapter 8; the video initially hard-codes a demo user):

- `GET /sessions` — list (`select: {id, title, createdAt}`, newest first) for the sessions dialog;
- `GET /sessions/:id` — one session **including messages**, 404 if not found _or not yours_ (note the `where: { id, userId }` — ownership enforced in the query, not by an if-statement afterwards);
- `POST /sessions` — create with a Zod-validated `{ title }` body via `zValidator("json", createSessionSchema, ...)`; the custom callback turns validation failures into the standard error shape with a 400.

Leave the commented `// MOCK:` blocks in mind (they're in this repo's file): flipping on an artificial delay or error is how the video demos loading and failure states honestly.

### 4.3 The database package (Prisma + Neon)

Create a Neon project (free tier), copy its Postgres connection string into the **root** `.env` as `DATABASE_URL`.

```bash
mkdir packages/database && cd packages/database
bun add @prisma/client @prisma/adapter-pg dotenv
bun add -d prisma @types/node
```

`prisma/schema.prisma` — final form (the video's first version also had a `Message` model + role/status enums; Chapter 10 deletes it — see §4.7 for why):

```prisma
generator client {
  provider = "prisma-client"
  output   = "../generated/prisma"
}
datasource db { provider = "postgresql" }

model Session {
  id        String   @id @default(cuid())
  userId    String
  title     String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  messages  Json     @default("[]")
  @@index([userId])
}
```

Notes: `cuid()` ids (URL-safe, sortable-ish, no coordination needed); `@@index([userId])` because every query filters by owner; `@updatedAt` auto-touches on save. The `generator` writes the client into `packages/database/generated/` (git-ignored — regenerate with `bun run db:generate`).

Three more small files complete the package:

**`prisma.config.ts`** — Prisma 7's config file, which is how _CLI commands_ (`prisma generate`, `db push`, `studio`) find the schema and the connection string:

```ts
import { defineConfig, env } from "prisma/config";
dotenv.config({ path: path.resolve(import.meta.dirname, "../../.env") });   // root .env

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
```

**`src/client.ts`** — the runtime singleton every server route imports:

```ts
dotenv.config({ path: path.resolve(import.meta.dirname, "../../../.env") }); // root .env
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const db = new PrismaClient({ adapter });
```

**`src/index.ts`** — a one-line barrel, `export * from "../generated/prisma/client.ts";`, so consumers can import generated _types_ (like `Prisma.InputJsonValue`) from `@nightcode/database` while the live client comes from `@nightcode/database/client` (see the two `exports` paths in the package.json).

Note the pattern repeated three times now: one `.env` at the repo root, loaded with an explicit relative path — no per-package env drift. Add the convenience script to the database `package.json` (`"db:generate": "bunx prisma generate"`) — and note the server's `package.json` has `"postinstall": "bun run --cwd ../database db:generate"`, so a fresh `bun install` regenerates the client automatically (protects collaborators/CI from the "forgot to generate" class of error).

Apply the schema with `bunx prisma db push` (dev-loop; use migrations for production) and inspect data anytime with `bunx prisma studio`.

### 4.4 The typed API client (Hono RPC in the CLI)

`packages/cli/src/lib/api-client.ts`:

```ts
import { hc } from "hono/client";
import type { AppType } from "@nightcode/server";

export const apiClient = hc<AppType>(process.env.API_URL ?? "http://localhost:3000", {
  fetch: async (input, init) => {
    const headers = new Headers(init?.headers);
    const auth = getAuth();                       // Chapter 8
    if (auth) headers.set("Authorization", `Bearer ${auth.token}`);
    const response = await fetch(input, { ...init, headers });
    if (response.status === 401) clearAuth();     // token expired/revoked → force re-login
    return response;
  },
});
```

Add `"@nightcode/server": "workspace:*"` to the CLI's **devDependencies** — types only, erased at build; no server code in the shipped CLI (§3.2).

Now wire `NewSession` for real: on mount, `apiClient.sessions.$post({ json: { title: state.message.slice(0, 100) } })`, then

```ts
navigate(`/sessions/${session.id}`, { replace: true, state: { session, initialPrompt: state } });
```

passing the created session _through_ navigation so the Session screen doesn't refetch what we just received (and `initialPrompt` so Chapter 5 can auto-send the first message). A `hasStartedRef` guards against double-fire (React StrictMode / re-renders), and the `let ignore = false; return () => { ignore = true; }` cleanup pattern prevents setting state after unmount — you'll see this exact idiom on every fetch effect in the repo.

The `Session` screen correspondingly: Zod-parses `location.state`; uses the prefetched session if present, otherwise fetches `GET /sessions/:id` (deep links / `/sessions` dialog); on failure → toast + redirect home.

### ✅ Checkpoint — end of Chapter 4

Terminal A: `bun run dev:server`. Terminal B: `bun run dev:cli` → type "hello world this is a new message" → brief NewSession spinner → Session screen. `bunx prisma studio` shows the Session row with your title. Commit, PR, merge.

---

## Chapter 4.5 — Sentry Monitoring (optional but recommended)

> **Video:** 5:08:06 → 5:26:13 · _(no dedicated branch; the final repo keeps its core path Sentry-free)_

Short, standalone lesson. The argument (§4.10): right now a production 500 is invisible — no stack trace, no affected-user count, no frequency. You'd only fix what you personally stumble into.

What the video does: creates a Sentry project, installs its SDK into the server package, and wraps the Hono app so unhandled exceptions are captured with request context (route, method, status, duration), then demos a deliberately thrown error appearing as a Sentry issue with a full stack trace, and shows log filtering by method/path/status/duration and occurrence counts.

If you add it, the shape is: `Sentry.init({ dsn: process.env.SENTRY_DSN })` at server startup and a `captureException(error)` inside the central `app.onError` — one line in the exact chokepoint the app already routes every error through. That's the takeaway even if you skip the service: **centralized error handling gives you a single seam where monitoring, logging, and alerting can attach later.**

---

## Chapter 5 — AI Chat Streaming

> **Video:** 5:26:13 → 7:04:20 · **Branch:** `05-ai-chat-streamiing` **Goal:** the LLM talks back, streamed token-by-token into the terminal, persisted to the DB, and interruptible with `esc`. This is the chapter where the AI SDK enters.

> **⚠️ Journey vs destination.** In the video this chapter builds: a `/chat` route that manually iterates `streamText`'s parts and re-emits hand-rolled SSE events (`text-delta`, `reasoning`, `done`, `error`) via Hono's streaming helper, **plus a from-scratch `useChat` hook** in the CLI that parses those events with `eventsource-parser` — because Antonio believed the official `@ai-sdk/react` hook couldn't run under OpenTUI. Chapter 10 proves it can, and replaces all of it. **This guide teaches the final pipeline directly** (it's simpler _and_ it's what's in this folder); where the video's intermediate version differs, it's flagged. Building your own SSE parser is still a fantastic exercise — do it from the video if you want the deep understanding; just know its fate.

### 🔨 Build steps

1. `bun add ai @ai-sdk/anthropic @ai-sdk/openai` in the server; add `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` to the root `.env` (§5.1)
2. Create `server/src/lib/models.ts` — the resolver + `isSupportedChatModel` (§5.1)
3. Create `server/src/routes/chat.ts` and mount it in `index.ts` (`.route("/chat", chat)`); set `idleTimeout: 255` (§5.2). Until Chapter 7 exists, pass `tools: undefined`/skip the tool lines and a plain system string — the route works as pure chat.
4. In the CLI: `bun add ai @ai-sdk/react`; create `hooks/use-chat.ts` (transport + hook wrapper) (§5.3)
5. Wire `screens/session.tsx`: seed history, auto-submit `initialPrompt`, render messages, spinner, `esc` interruption (§5.3)
6. Checkpoint (streamed reply; interruption; history persisted), commit, PR, merge

### 5.1 Provider setup — the model resolver

```bash
cd packages/server && bun add ai @ai-sdk/anthropic @ai-sdk/openai
```

Put `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` in the root `.env` (provider SDKs read them by convention).

`src/lib/models.ts` — the resolver (§4.2 TypeScript patterns in action):

```ts
type AnthropicModelId = Extract<SupportedChatModel, { provider: "anthropic" }>["id"];

const ANTHROPIC_PROVIDER_OPTIONS: Partial<Record<AnthropicModelId, ProviderOptions>> = {
  "claude-opus-4-6":  { anthropic: { thinking: { type: "enabled", budgetTokens: 10000 } } },
  "claude-sonnet-4-6": { anthropic: { thinking: { type: "enabled", budgetTokens: 10000 } } },
};

export function resolveChatModel(modelId: string): ResolvedModel {
  const model = findSupportedChatModel(modelId);
  if (!model) throw new Error(`Unsupported model: ${modelId}`);
  return resolveSupportedChatModel(model);   // switch on provider → anthropic(id) | openai(id)
}
```

`ResolvedModel` bundles `{ model: LanguageModel, provider, modelId, providerOptions }` so the chat route gets everything in one lookup. The `providerOptions` maps are where **reasoning** gets enabled per-model (thinking budgets for Claude; `reasoningSummary: "detailed"` for GPT) — provider-specific extras stay quarantined here instead of leaking into route logic. `isSupportedChatModel` doubles as the Zod `.refine()` for request validation. The video demos the payoff live: add one entry to `SUPPORTED_CHAT_MODELS` in shared, and the resolver, validator, and models dialog all know it instantly.

### 5.2 The `/chat` route — walking the final code

`src/routes/chat.ts`, the most important file on the server. Top to bottom:

**Types.** `NightcodeUIMessage = UIMessage<ChatMessageMetadata, never, InferUITools<ToolContracts>>` — the app's one message type: metadata is `{mode?, model?, durationMs?, usage?}`; tool part types are _inferred from the shared contracts_. Client (`use-chat.ts`) declares the mirror of this from the same imports.

**Validation.** `submitSchema` = `{ id, messages (min 1), mode: modeSchema, model: z.string().refine(isSupportedChatModel) }` behind `zValidator`. Note `messages` uses a lightweight `z.custom` shape-check here; the _real_ message validation happens next.

**Merge + validate.**

```ts
const session = await db.session.findUnique({ where: { id, userId } });   // ownership again
const previousMessages = (session.messages as unknown as NightcodeUIMessage[]) ?? [];
// upsert each incoming message into history by id (append or replace)
const nextMessages = await validateUIMessages<NightcodeUIMessage>({ messages: mergedMessages, tools });
const modelMessages = await convertToModelMessages(nextMessages, { tools });
```

Why an _upsert_ merge? Because in the tool loop (Chapter 10) the client re-sends the **same assistant message id** — first with tool calls pending, then updated with outputs attached. Replacing by id makes that idempotent. `validateUIMessages` then structurally validates the whole (client-influenced!) array against the tool schemas — never feed unvalidated client JSON to a model call.

**Stream.**

```ts
const result = streamText({
  model: resolvedModel.model,
  system: buildSystemPrompt({ mode }),         // Chapter 7
  messages: modelMessages,
  tools,                                        // Chapter 7
  providerOptions: resolvedModel.providerOptions,
  onFinish(event) { completedUsage = event.totalUsage; },   // capture for billing (Ch.9)
});

return result.toUIMessageStreamResponse<NightcodeUIMessage>({
  originalMessages: nextMessages,
  messageMetadata({ part }) {
    if (part.type === "start")  return { mode, model };
    if (part.type !== "finish") return undefined;
    return { mode, model, durationMs: Date.now() - startTime, ...(completedUsage ? { usage: completedUsage } : {}) };
  },
  async onFinish(event) {
    if (event.isAborted) return;                          // user hit esc → don't persist partial
    if (hasPendingToolCalls(event.responseMessage)) return; // mid-loop turn → wait (Ch.10)
    await db.session.update({ where: { id, userId },
      data: { messages: event.messages as unknown as Prisma.InputJsonValue } });
    // billing ingest lives here too (Ch.9)
  },
  onError(error) { return error instanceof Error ? error.message : String(error); },
});
```

`toUIMessageStreamResponse` is doing four jobs: emit the typed SSE stream; stamp per-message metadata (start: mode/model → the CLI can label the reply immediately; finish: duration + usage); hand `onFinish` the **complete final message array** (`originalMessages` + the new response) for one-shot persistence; and stringify errors readably. The `hasPendingToolCalls` guard — "don't persist a turn whose tool calls lack outputs" — is what keeps half-finished agent turns out of the DB while the client is still executing tools.

_(Video-only intermediate: the manual version persisted interrupted messages server-side by filtering accumulated parts, validating with the shared message-parts Zod schema, and writing `Prisma.InputJsonValue` — conceptually identical to what `onFinish` + `isAborted` handle here.)_

### 5.3 The client — `useChat` in a terminal

`packages/cli/src/hooks/use-chat.ts` (final version; `bun add ai @ai-sdk/react` in the CLI):

```ts
const transport = useMemo(() => new DefaultChatTransport<Message>({
  api: apiClient.chat.$url().toString(),           // typed URL from Hono RPC
  headers() {
    const auth = getAuth();
    return auth ? { Authorization: `Bearer ${auth.token}` } : new Headers();
  },
  prepareSendMessagesRequest({ messages }) {
    const message = messages[messages.length - 1];
    // tool-result resubmits arrive as assistant-last; include the user msg before it
    const requestMessages =
      message.role === "assistant" && previousMessage?.role === "user"
        ? [previousMessage, message] : [message];
    return { body: { id: sessionId, messages: requestMessages, mode: ..., model: ... } };
  },
}), [sessionId]);

const chat = useAiChat<Message>({
  id: sessionId,
  messages: initialMessages,       // persisted history from GET /sessions/:id
  transport,
  onToolCall({ toolCall }) { ... },                       // Chapter 10
  sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,  // Chapter 10
});
```

What to internalize:

- **Transports** are `useChat`'s pluggable network layer. `prepareSendMessagesRequest` reshapes the outgoing body: NightCode sends **only the newest message(s)** — the server already has the history in Postgres. Smaller payloads, and the server stays the source of truth.
- **Mode/model ride on message metadata** (`submit` wraps `chat.sendMessage({ text, metadata: { mode, model } })`). Each message remembers the mode/model it was sent under — that's how history can show "this reply was Plan/Haiku, that one Build/Opus".
- The hook returns `{messages, status, error, submit, abort, interrupt}` — a deliberately small surface for the screens.

`Session` screen wiring (`screens/session.tsx`): seed `useChat` with the fetched session's messages; auto-submit `initialPrompt` exactly once (ref guard) — this completes the Home → NewSession → Session "ask and it starts answering" flow; map `messages` to `<ChatMessage/>`; footer spinner while `status === "submitted" | "streaming"`.

**Interruption**: `useKeyboard` → `esc` (only when `isTopLayer("base")` and streaming) → `chat.stop()`. Also `useEffect` cleanup calls `abort()` on unmount — leave the screen, stop the stream. On the server, aborted streams hit `onFinish` with `isAborted: true` (skip persistence) — and the video makes a point of _also_ billing interrupted usage once billing exists; tokens were still consumed.

### ✅ Checkpoint — end of Chapter 5

Both dev processes running: ask "hello world" → streamed reply renders live; ask for a long story and `esc` cuts it off; reopen the session later (Chapter 6 dialog or by id) and history is intact; the row's `messages` JSON visible in Prisma Studio. Commit, PR, merge.

---

## Chapter 6 — Session Management & Prompt Config

> **Video:** 7:04:20 → 7:39:58 · **Branch:** `06-session-management-config` **Goal:** browse and resume past sessions (`/sessions`), start fresh (`/new`), and make mode + model real user choices (`tab` to toggle PLAN/BUILD, `/agents` and `/models` dialogs) shown live in the status bar. Almost entirely client-side — the API from Chapter 4 already serves everything needed.

### 🔨 Build steps

1. `bun add date-fns` in the CLI (§6.1)
2. Create `components/dialogs/sessions-dialog.tsx`; add `/sessions` and `/new` commands (§6.1)
3. Create `providers/prompt-config/index.tsx`; mount it in `RootLayout` (§6.2)
4. Wire consumers: `tab` toggle in `InputBar`, live `StatusBar`, mode-colored input border, `components/dialogs/agents-dialog.tsx` + `/agents`, `components/dialogs/models-dialog.tsx` + `/models`; make screens submit with the chosen mode/model (§6.2)
5. Checkpoint, commit, PR, merge

### 6.1 Step 1 — Sessions dialog

```bash
cd packages/cli && bun add date-fns   # timestamp formatting for the session list
```

`components/dialogs/sessions-dialog.tsx`: on open, fetch the list and hand it to the generic `DialogSearchList` from Chapter 2 — the whole dialog is configuration:

```tsx
type Session = InferResponseType<(typeof apiClient.sessions)["$get"], 200>[number];
// ^ the row type — {id, title, createdAt} — inferred FROM THE ROUTE. Change the server's
//   select and this type follows; nothing to update by hand.

// fetch on open (usual ignore-flag effect); errors → toast + close
<DialogSearchList
  items={sessions}
  onSelect={(s) => { close(); navigate(`/sessions/${s.id}`); }}
  filterFn={(s, q) => s.title.toLowerCase().includes(q.toLowerCase())}
  renderItem={(s, isSelected) => (<>
    <text …>{s.title}</text>
    <box flexGrow={1} />
    <text …>{format(new Date(s.createdAt), "hh:mm a")}</text>
  </>)}
  getKey={(s) => s.id}
/>
```

Selecting navigates to `/sessions/:id` — the Session screen's fetch-by-id path from Chapter 4 takes over. Then two command entries:

```ts
{ name: "sessions", description: "Browse past sessions", value: "/sessions",
  action: (ctx) => ctx.dialog.open({ title: "Sessions", children: <SessionsDialogContent /> }) },
{ name: "new", description: "Start a new conversation", value: "/new",
  action: (ctx) => { ctx.navigate("/"); } },
```

That's the whole feature — the payoff of Chapter 1's commands-as-data and Chapter 2's generic list: new capabilities are array entries plus a ~60-line content component.

### 6.2 Step 2 — PromptConfigProvider

`providers/prompt-config/index.tsx` — a tiny context holding the two knobs every chat request needs:

```ts
const [mode, setMode]   = useState<ModeType>(Mode.BUILD);
const [model, setModel] = useState<SupportedChatModelId>(DEFAULT_CHAT_MODEL_ID);
const toggleMode = useCallback(() => setMode(m => m === Mode.BUILD ? Mode.PLAN : Mode.BUILD), []);
```

Mount it in `RootLayout` (inside the other providers). Then wire consumers:

- **`tab` toggles mode** — in `InputBar`: `useKeyboard(key => { if (key.name === "tab" && isTopLayer("base")) { key.preventDefault(); toggleMode(); } })`. Layer check again: `tab` while a dialog is open must not flip modes.
- **StatusBar** goes live: `const { mode, model } = usePromptConfig()` — mode name in `colors.planMode`/`colors.primary`, then `› model`.
- **InputBar accent border** switches color by mode — the purple/teal cue that tells you at a glance which agent you're talking to.
- **`/agents` dialog** (`agents-dialog.tsx`): a `DialogSearchList` over `[Mode.BUILD, Mode.PLAN]` with a `•` marker on the current mode; selecting calls `onSelectMode` (i.e. `ctx.setMode`). **`/models` dialog** (`models-dialog.tsx`): the same over `SUPPORTED_CHAT_MODELS.map(m => m.id)` — the registry drives the UI, so Chapter 5's "add a model in one place" promise holds here too. (Repo wart to notice: `models-dialog.tsx` still has a leftover `import { Mode } from "@nightcode/database/enums"` from the pre-refactor era — it's unused; delete it in your build.)
- **Submission** already reads `usePromptConfig()` in the screens (`submit({ userText, mode, model })`) → metadata → server → per-message labels.

Design question the video answers implicitly: _why context instead of a route param or per-screen state?_ Because mode/model are **cross-screen user preferences** (choose on Home, applies in the session; toggle mid-conversation) — exactly what app-level context is for. Persisting them to `preferences.json` like the theme would be a natural extension.

### ✅ Checkpoint — end of Chapter 6

`tab` flips Build/Plan (border + status bar recolor); `/models` switches models and the next reply's footer proves it; `/sessions` lists history, selecting resumes with full context; `/new` returns home. Commit, PR, merge.

---

## Chapter 7 — Tool Calling: the Agent Is Born

> **Video:** 7:39:58 → 8:53:05 · **Branch:** `07-tool-calling` **Goal:** the model stops being a chatbot. It gains eyes (readFile, listDirectory, glob, grep) and — in BUILD mode — hands (writeFile, editFile, bash). Reasoning and tool activity render live in the terminal. Modes now _enforce_ capability, and the system prompt teaches the model how to behave. This chapter is the heart of the course.

> **⚠️ Journey vs destination.** In the video, tools are defined **on the server** with inline `execute` functions (a `create-tools.ts` taking the "current directory" _sent by the client_!), the loop runs server-side via `stopWhen: stepCountIs(~50)`, and streaming forwards tool events manually. Chapter 10 exposes why executing on the server is fundamentally wrong for this product and moves execution into the CLI. As before, this guide teaches the final layout — shared **contracts**, client **execution** — and tells you what the video does differently. The concepts (schemas, prompts, parts rendering) are identical either way.

### 🔨 Build steps

1. `bun add ai` in the shared package; write `toolInputSchemas`, the two contract sets, and `getToolContracts(mode)` in `shared/src/schemas.ts`; export from the barrel (§7.1)
2. Create `server/src/system-prompt.ts` (§7.2)
3. Complete `server/src/routes/chat.ts`: `getToolContracts(mode)`, `buildSystemPrompt({mode})`, and `tools` threaded through `validateUIMessages` / `convertToModelMessages` / `streamText` (§7.3)
4. Extend `bot-message.tsx` to render `reasoning` and `tool-*` parts (`bun add pretty-ms` if you haven't) (§7.4)
5. Checkpoint (PLAN-mode project analysis; BUILD-mode small edit), commit, PR, merge

_(Following the video literally instead? This is where it builds server-side `create-tools.ts` with `execute` functions and `stopWhen: stepCountIs(50)` — functional until Chapter 10 replaces it. The shared-contracts layout above is the final destination and skips the rework.)_

### 7.1 Tool contracts in the shared package

```bash
cd packages/shared && bun add ai   # the tool() helper lives in the ai package
```

`packages/shared/src/schemas.ts` — first the input schemas (§4.3: one Zod schema = validator + type + JSON Schema for the model):

```ts
export const toolInputSchemas = {
  readFile:      z.object({ path: z.string().describe("Relative path to the file to read") }),
  listDirectory: z.object({ path: z.string().default(".").describe("Relative directory path to list") }),
  glob:          z.object({ pattern: z.string().describe("Glob pattern to match files"),
                            path: z.string().default(".").describe("Directory to search from") }),
  grep:          z.object({ pattern: z.string().describe("Regex pattern to search for"),
                            path: z.string().default(".").describe("Directory to search from"),
                            include: z.string().optional().describe("Optional glob for files to include") }),
  writeFile:     z.object({ path: z.string().describe("Relative path to write"),
                            content: z.string().describe("File contents") }),
  editFile:      z.object({ path: z.string().describe("Relative path to edit"),
                            oldString: z.string().describe("Exact text to replace; must be unique"),
                            newString: z.string().describe("Replacement text") }),
  bash:          z.object({ command: z.string().describe("Shell command to run"),
                            description: z.string().optional().describe("Short description of the command"),
                            timeout: z.number().optional().describe("Timeout in milliseconds") }),
} as const;
```

Then the contracts — `tool()` **without `execute`** (§5.3's key split):

```ts
export const readOnlyToolContracts = {
  readFile:      tool({ description: "Read a file from the current project directory.",  inputSchema: toolInputSchemas.readFile }),
  listDirectory: tool({ description: "List entries in a directory under the current project directory.", inputSchema: toolInputSchemas.listDirectory }),
  glob:          tool({ description: "Find files matching a glob pattern under the current project directory.", inputSchema: toolInputSchemas.glob }),
  grep:          tool({ description: "Search file contents with a regular expression under the current project directory.", inputSchema: toolInputSchemas.grep }),
} as const;

export const buildToolContracts = {
  ...readOnlyToolContracts,
  writeFile: tool({ description: "Create or overwrite a file under the current project directory.", inputSchema: toolInputSchemas.writeFile }),
  editFile:  tool({ description: "Replace exact text in a file under the current project directory.", inputSchema: toolInputSchemas.editFile }),
  bash:      tool({ description: "Run a shell command in the current project directory.",            inputSchema: toolInputSchemas.bash }),
} as const;

export function getToolContracts(mode: ModeType) {
  return mode === Mode.PLAN ? readOnlyToolContracts : buildToolContracts;
}
```

Study the shape of the toolset itself — it's a curriculum in tool design:

- **read/list/glob/grep** = the four ways to _see_ a codebase (content, structure, filename patterns, content patterns). Together they make agentic search work (§5.10).
- **writeFile vs editFile** = create/rewrite vs surgical replacement. `editFile`'s unique-exact-string contract is the safety mechanism: 0 matches → error, >1 → error, and the error text becomes model feedback.
- **bash** = the escape hatch (tests, git, installs) — and the reason security §5.11 exists.
- **`getToolContracts(mode)`** — PLAN literally _is_ the read-only subset. The mode system, in one line.

### 7.2 The system prompt

`packages/server/src/system-prompt.ts` — `buildSystemPrompt({ mode })` pushes string blocks into a `parts` array and joins them. The skeleton, with the BUILD branch shown (write the PLAN branch symmetrically — its file in this repo is the reference):

```ts
export function buildSystemPrompt({ mode }: SystemPromptParams): string {
  const parts: string[] = [];

  parts.push(`You are an expert software engineer working as a coding assistant inside a terminal application.

  The application has two modes the user can switch between:
  - **PLAN** — Read-only analysis and planning. No file modifications.
  - **BUILD** — Full implementation with read and write tools.`);

  if (mode === "BUILD") {
    parts.push(`
    ## Mode: BUILD
    You are in build mode. Your job is to implement changes directly.
    - Read and understand the relevant code before making changes
    - Use writeFile to create new files, editFile for targeted modifications
    - Use bash to run commands (tests, builds, git operations)
    - After making changes, verify the work when possible`);

    parts.push(`
    ## Tool Usage
    You have these tools available:
    - **readFile** … **writeFile** … **editFile** … **listDirectory** … **glob** … **grep** … **bash**
    ### Rules
    1. **Be decisive.** Use glob/grep to find what's relevant, then read only those files. …
    2. **Never re-read files you already read** in this conversation.
    3. **Batch your tool calls.** Call multiple tools in parallel when possible …
    4. **Use editFile for small changes** to existing files. Only use writeFile when creating new
       files or rewriting most of a file.`);
  }

  return parts.join("\n");
}
```

Why it's written this way: the identity block describes **both** modes so the model understands the system it lives in, not just its current role; each mode then gets its job description, its exact tool list, and the behavioral rules (§5.5). Watch the rules work at the checkpoint — "batch your tool calls" is why you'll see the agent read five files at once.

### 7.3 Server side: offer the tools

Already visible in the Chapter 5 walkthrough of `chat.ts` — the pieces that become live now:

```ts
const tools = getToolContracts(mode);
// validateUIMessages({ messages, tools })    ← tool parts in history validate against schemas
// convertToModelMessages(nextMessages, { tools })
// streamText({ ..., system: buildSystemPrompt({ mode }), tools })
```

Because no contract has `execute`, `streamText` streams tool _calls_ out as message parts and the step ends — the server never runs anything. _(Video-intermediate: with server-side `execute` functions it instead needed `stopWhen: stepCountIs(50)` to let the SDK loop internally — raised from the small default because complex requests chain many calls. Keep that API in your notes for server-only agents.)_

### 7.4 Client side: render the new part types

`components/messages/bot-message.tsx` handles the two part families that now stream in:

- **`reasoning` parts** → a dimmed, left-bordered block: `Thinking: <streamed thoughts>` — visible chain-of-thought while Claude/GPT reason (enabled by the `providerOptions` from Chapter 5).
- **tool parts** (`tool-readFile`, `tool-bash`, … — the type is `tool-${toolName}`) → one-liner activity rows: tool name prettified (`formatToolName` splits camelCase → "Read File"), arguments flattened (`formatToolArgs` joins input values — path, pattern, command), and state markers: `…` appended while `state` is `input-streaming`/`input-available` (running), error text shown on `output-error`. This is the "watch the agent work" UX.
- `groupConsecutiveParts` (Chapter 3) earns its keep now: a burst of five reads renders as one tight block instead of five floating boxes.

The `hasPendingToolCalls` guard in the chat route (Chapter 5 walkthrough) and the client's tool execution loop complete the circuit in Chapter 10; on the `07-tool-calling` branch, execution still happens server-side, so tools _appear_ to work already — the trap Chapter 10 springs.

### ✅ Checkpoint — end of Chapter 7

In PLAN mode ask _"what is this project about?"_ — watch it think, list the directory, glob, read files (batched!), then produce an accurate summary with no write tools available. Switch to BUILD and ask for a small change — watch `editFile` land a surgical diff. Interruption still works mid-tool-loop. Commit, PR, merge.

---

## Chapter 8 — Completing the User Experience: File Mentions + Authentication

> **Video:** 8:53:05 → 10:02:57 · **Branch:** `08-user-experience` **Goal:** two unrelated but product-defining features: `@`-mention file autocomplete in the input bar, and real browser-based login (`/login`, `/logout`) with user-scoped data.

### 🔨 Build steps

1. File mentions, all inside `components/input-bar.tsx`: `findActiveMention` → `getMentionCandidates` → `FileMentionMenu` component → insertion handler → the `"mention"` keyboard layer + arrow/esc handling (§8.1)
2. Clerk dashboard: create the OAuth application, scopes, Public + Consent, redirect URI; copy the five values into `.env` (§8.2)
3. CLI auth: `bun add open`; create `lib/auth.ts` (token storage) then `lib/oauth.ts` (`performLogin`); add `/login` and `/logout` commands (§8.2)
4. Server auth: `routes/auth.ts` (callback relay), `lib/auth.ts` (Clerk verification), `middleware/require-auth.ts`; apply with `app.use("/sessions/*", requireAuth)` and `app.use("/chat/*", requireAuth)`; replace the placeholder user with `c.get("userId")` everywhere (§8.2)
5. Checkpoint, commit, PR, merge

### 8.1 Step 1 — File mentions (`@path/to/file`)

All in `components/input-bar.tsx`. The pipeline, function by function:

1. **Detect** — `findActiveMention(text, cursorOffset)`: expand from the cursor to the surrounding whitespace-delimited token; find the last `@` at/before the cursor within it; reject if the `@` is glued to a preceding word-character (an email like `user@host` is not a mention); return `{start, end, query}` for the `@…` span the cursor is inside. Pure string logic — worth reading slowly; it's the kind of cursor-aware parsing every editor feature needs. It runs on _both_ content changes and cursor movement (`onContentChange` + cursor-change handler), because moving the caret into/out of an `@token` must open/close the menu too.
2. **Resolve candidates** — `getMentionCandidates(query)` (async): split the query into directory part
    - name prefix; `readdir` that directory (`withFileTypes`); filter by case-insensitive prefix (hidden files only shown once you type `.`); sort directories-first, then alphabetical. If nothing matches directly and the query has no `/`, fall back to a **recursive scan** from the cwd (skipping `node_modules`, capped at `MAX_FALLBACK_MENTION_CANDIDATES = 32`) so typing `@schema` finds `packages/database/prisma/schema.prisma` without you knowing the path. Every resolved path is checked to stay inside the cwd — same jail rule as the tools.
3. **Render** — `FileMentionMenu`: same overlay pattern as the command menu (absolute box above the input, scrollbox, highlight follows arrows, mouse hover/click supported), rows show path + a `File`/`Folder` tag.
4. **Insert** — picking a **file** splices `@path` (trailing space = done) into the text at the mention span and moves the cursor past it; picking a **directory** inserts `@path/` and _keeps the menu open_ so you keep drilling down. That one branch is what makes it feel like a file browser.
5. **Layering** — a `"mention"` keyboard layer is pushed while a mention is active: esc closes just the menu; up/down move the highlight (with the same scroll-into-view math as the command menu); enter selects instead of submitting; ctrl+c responder chain keeps working. The textarea stays `focused` across `base`/`command`/`mention` layers so you can keep typing while the menu tracks you.

Why mentions matter for an _agent_: the mention just leaves `@packages/server/src/index.ts` in the message text — no special payload. The model reads it as a strong hint and `readFile`s that path immediately instead of searching. It's prompt engineering via UX: you're feeding the model precise context cheaply.

### 8.2 Step 2 — Authentication (theory in §4.8 / §5.8 — reread it now)

**Clerk dashboard setup** (matches README):

1. Configure → Developers → **OAuth applications** → Add. Scopes: `openid`, `email`, `profile`, `offline_access`. Turn **Public** ON (that's what enables PKCE-without-secret for a CLI). Turn **Consent screen** ON.
2. Redirect URI: `http://localhost:3000/auth/callback` (add your deployed URL later, same app).
3. Copy into root `.env`: `CLERK_OAUTH_CLIENT_ID`, `CLERK_OAUTH_CLIENT_SECRET`, `CLERK_FRONTEND_API` (the `https://…clerk.accounts.dev` frontend API URL), `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`.

**CLI side** (`bun add open` in the CLI — cross-platform "open the browser"):

- `lib/oauth.ts` — `performLogin()`, the full PKCE dance in one function. Follow the numbered flow from §4.8 against the code: `crypto.randomUUID()` nonce; 32 random bytes → base64url `code_verifier`; SHA-256 → `code_challenge`; `Bun.serve({ port: 0 })` (OS-assigned port!) with a `/callback` handler; `state = base64url({ nonce, port })`; build `${CLERK_FRONTEND_API}/oauth/authorize?...` with `response_type=code`, `scope="openid email profile"`, `prompt=login`, `code_challenge_method=S256`; `open(url)`. The callback handler verifies the nonce, POSTs `grant_type=authorization_code` + `code_verifier` to `/oauth/token`, saves the token, resolves the promise, and answers the browser tab "Authenticated! You can close this tab." Every failure path rejects _and_ stops the throwaway server; a 5-minute timeout rejects a never-completed login. Read it as a checklist of everything that can go wrong in OAuth.
- `lib/auth.ts` — token persistence: `~/.nightcode/auth.json`, dir mode `0700`, file mode `0600` (the video is explicit: malware running as another user shouldn't be able to lift your token); `getAuth()` returns null on any parse/read failure; `clearAuth()` deletes.
- `lib/api-client.ts` — already written in Chapter 4: Bearer header injection + auto-`clearAuth()` on 401.
- Commands: `/login` (toast → `performLogin()` → success/error toast) and `/logout` (`clearAuth()`).

**Server side**:

- `routes/auth.ts` — the relay: `GET /auth/callback` validates `code`/`state`, decodes the port from `state`, and 302-redirects to `http://localhost:<port>/callback?code=...&state=...`. Eight lines that solve the "can't register a random port as a redirect URI" problem. Note what it does _not_ do: it never exchanges the code — the CLI does, so tokens never transit your server.
- `lib/auth.ts` — `authenticateOAuthRequest(request)`: `createClerkClient({secretKey, publishableKey}).authenticateRequest(request, { acceptsToken: "oauth_token" })` → `{ userId }` or null.
- `middleware/require-auth.ts` — `createMiddleware<AuthenticatedEnv>`: 401 `"Unauthorized. Run /login to continue."` (error copy that tells the user the fix — the CLI surfaces it verbatim) or `c.set("userId", ...)` + `next()`. Registered in `index.ts` with `app.use("/sessions/*", requireAuth)` and `app.use("/chat/*", requireAuth)`.
- Every route handler now reads `const userId = c.get("userId")` — typed by `AuthenticatedEnv` — and every Prisma query filters by it. The hard-coded demo user dies here; sessions become truly private.

### ✅ Checkpoint — end of Chapter 8

Unauthenticated request → "Unauthorized. Run /login to continue." toast. `/login` → browser → Clerk consent → "Authenticated!" tab → success toast; `~/.nightcode/auth.json` exists with `-rw-------`. Sessions now belong to _you_; a second Clerk account sees a different list. `@pack` in the input autocompletes real paths; mentioning a file makes the model read it first. Commit, PR, merge.

---

## Chapter 9 — Usage-Based Billing

> **Video:** 10:02:57 → 10:36:27 · **Branch:** `09-billing` **Goal:** NightCode becomes a business: credit balances gate new work, every model response is metered into Polar, `/upgrade` sells credits via hosted checkout, `/usage` opens the customer portal. Theory: §4.9 (Polar) and §5.9 (token economics).

### 🔨 Build steps

1. Polar sandbox: organization → meter → benefit → product; copy the four values into `.env` (§9.1)
2. `bun add @polar-sh/sdk` in the server; create `lib/polar.ts` (§9.2)
3. Create `lib/credits.ts` (§9.3)
4. Create `middleware/require-credits-balance.ts`; apply it to `POST /sessions` and `POST /chat`; add the charge call to the chat route's `onFinish`; create `routes/billing.ts` and mount it (with `requireAuth` on checkout/portal) (§9.4)
5. CLI: create `lib/upgrade.ts`; add `/upgrade` and `/usage` commands (§9.5)
6. Checkpoint (gate → checkout → metered usage), commit, PR, merge

### 9.1 Polar dashboard setup (sandbox!)

Work in **sandbox** (`sandbox.polar.sh`) — fake payments, safe to experiment; you'll recreate the same objects in production later. Exact settings matter (the meter matches on literal strings):

|Object|Setting|Value|
|---|---|---|
|**Meter**|name|`nightcode_credits`|
||filter|event `name` **equals** `nightcode_usage`|
||aggregation|**Sum** over metadata property `credits`|
|**Benefit**|type|Meter credits → `nightcode_credits`|
||amount|e.g. `1000` credits|
|**Product**|type|**One-time purchase**, e.g. $20|
||benefit|attach the credits benefit|

Copy into `.env`: `POLAR_ACCESS_TOKEN` (dev settings), `POLAR_PRODUCT_ID`, `POLAR_CREDITS_METER_ID` (from the meter URL), `POLAR_SERVER=sandbox`.

### 9.2 Server: the Polar client (`lib/polar.ts`)

`bun add @polar-sh/sdk` in the server package. Four exported functions built on one configured client:

- `getAvailableCreditsBalance(userId)` — `customers.getStateExternal({ externalId: userId })` → find the active meter matching `POLAR_CREDITS_METER_ID` → its `balance`. A 404 (user has never bought anything, so no Polar customer exists) is caught and returned as balance `0` — new users are simply "out of credits", not an error case. A sanity check throws if _multiple_ meters match.
- `createCheckoutUrl({ customerExternalId, requestUrl })` — `checkouts.create({ products: [productId], externalCustomerId, successUrl: new URL("/billing/success", requestUrl) })` → hosted checkout URL. `externalCustomerId = Clerk userId` is the whole identity bridge: Polar creates/links its customer record to your user automatically.
- `createCustomerPortalUrl(...)` — `customerSessions.create({ externalCustomerId, returnUrl })` → the user's self-serve portal (purchases, balance, receipts).
- `ingestAiUsage({ externalCustomerId, eventId, credits })` — `events.ingest({ events: [{ name: "nightcode_usage", externalId: eventId, externalCustomerId, metadata: { credits } }] })`, skipping `credits <= 0`. The event `name` and metadata key are the strings the meter filters on — typo either and billing silently counts nothing.

### 9.3 Server: credits math (`lib/credits.ts`) — walked in §5.9

`calculateCreditsForUsage({provider, model, usage})`: strict token extraction (throws unless both input/output counts are finite non-negative integers — bad usage data should fail loudly, not mis-bill), pricing lookup that cross-checks the model belongs to the claimed provider, cost = `(in × $/Mtok_in + out × $/Mtok_out) / 1e6`, then `Math.max(1, Math.ceil(cost / 0.01))` credits. The comments in the real file explain the two business rules — 1 credit = $0.01 for legibility, and round-up-with-minimum so nonzero usage never bills zero. (Fun aside: the video's _intro_ shows the finished agent finding and fixing a deliberately planted bug in this very file.)

### 9.4 Server: gate + charge

- **Gate** — `middleware/require-credits-balance.ts`: balance ≤ 0 → HTTP **402 Payment Required**, `"No credits remaining. Run /upgrade to buy more credits."`; Polar unreachable → **503** (fail _closed_ for new work, but with a distinct "try again later" message). Applied to `POST /sessions` and `POST /chat` — the two places new cost originates. It's a launch-time gate: it checks _before_ the request, doesn't reserve the eventual cost, and accepts small overspend on the final request (the code comment says exactly this; simple beats perfect for low-volume apps).
- **Charge** — in `chat.ts`'s `onFinish` (after persistence): `calculateCreditsForUsage` with the `totalUsage` captured from `streamText`'s own `onFinish` → `ingestAiUsage({ eventId: \`chat-message:${event.responseMessage.id}` })`. Idempotent by construction (§5.9); wrapped in try/catch that logs and moves on — a billing hiccup must never crash a user's completed answer.
- Routes — `routes/billing.ts`: `POST /billing/checkout`, `POST /billing/portal` (both behind `requireAuth` in `index.ts`), and a friendly `GET /billing/success` ("Done. You can close this tab and return to Nightcode.") used as the checkout/portal return URL.

### 9.5 CLI: two commands

`lib/upgrade.ts` — `openUpgradeCheckout()` / `openBillingPortal()`: call the billing endpoint through the typed client, `open(data.url)` in the browser, throw the server's error message otherwise. Wire `/upgrade` and `/usage` commands with the usual toast bracketing. The 402's message doubles as UX: hit the gate → the toast literally tells you to run `/upgrade`.

### ✅ Checkpoint — end of Chapter 9

Fresh account → any chat/session attempt → "No credits remaining. Run /upgrade…". `/upgrade` → sandbox checkout (test card `4242 4242 4242 4242`) → buy → requests flow. Chat a few times → Polar sandbox shows `nightcode_usage` events and a decreasing meter balance; `/usage` opens the portal showing the same. Interrupted responses still bill their consumed tokens. Commit, PR, merge.

---

## Chapter 10 — Client-Side Tool Execution: The Great Refactor

> **Video:** 10:36:27 → 11:54:43 · **Branch:** `10-client-side-tool-execution` **Goal:** no new features — a rewrite of the chat pipeline that fixes a fatal architectural flaw and _deletes_ more code than it adds. This chapter is the tutorial's biggest lesson, and the reason this guide taught the final architecture all along.

### 10.1 The bug that makes the whole project useless

The setup: everything "works". The demo: point the CLI at the **deployed** server (change `API_URL` to the Railway URL, add the deployed `/auth/callback` to Clerk's redirect URIs, log in again) and ask _"what is this project about?"_ — the agent replies that the directory **doesn't exist or is empty**.

Why: tool execution lived on the server. During development, `dev:server` and `dev:cli` both ran from the same repo folder, so when the server executed `readFile` against _its own_ working directory, it happened to read the very files the user was looking at. It worked **by accident**. Deploy the server anywhere real, and every user's agent would be reading the _server's_ filesystem (and worse — writing to it, and `bash`-ing on it, for every user, in the same shared box). Antonio proves it in the video by asking the agent itself where tool execution happens — it greps the codebase and answers: on the server.

The design truth this violates (§3.1): **the files are on the user's machine, so the tools must run on the user's machine.** The server's job is orchestration — model access, auth, persistence, billing — never file I/O.

It's an honest, valuable failure: the lesson is that _"it works when I test it"_ can't validate an architecture; you must test with the deployment topology you actually intend (server far away, CLI local). Also: reviewing your own project with your own agent is a great smoke test.

### 🔨 Build steps

_(Only fully relevant if you followed the video's intermediate architecture; if you built from this guide's final-form chapters, steps 3–6 are a review of what you already have — step 1's failure demo and step 7's deployed-server checkpoint are still worth doing.)_

1. Reproduce the failure: point `API_URL` at a deployed server and ask about your project (§10.1)
2. Dependencies: CLI `bun add @ai-sdk/react ai` / remove `eventsource-parser` + `@nightcode/database`; shared `bun add ai`; root `bun install` (§10.2)
3. Schema: rewrite `schema.prisma` to Session-only with `messages Json`; `bunx prisma migrate reset` → `generate` → `db push` (§10.2)
4. Shared: replace the hand-rolled message-part schemas with `toolInputSchemas` + contracts (Ch.7 code) (§10.2)
5. Server: rewrite `routes/chat.ts` to the Chapter-5 walkthrough form (merge → validate → streamText → `toUIMessageStreamResponse`) (§10.2)
6. CLI: delete the custom SSE parser; rewrite `hooks/use-chat.ts` around `@ai-sdk/react` (Ch.5 form); create `lib/local-tools.ts` (§10.3); wire `onToolCall` + `sendAutomaticallyWhen` (§10.4)
7. Checkpoint against the **deployed** server this time, commit, PR, merge

### 10.2 The refactor, piece by piece

Alongside the fix, the chapter simplifies everything the wrong turn had forced. Dependency moves: CLI **adds** `@ai-sdk/react` + `ai`, **removes** `eventsource-parser` and its `@nightcode/database` dependency (a CLI should never have imported the DB layer — the refactor also fixes that smell); shared **adds** `ai` (for `tool()`); then one `bun install` at the root.

|Concern|Before (chapters 5–9)|After (this repo)|
|---|---|---|
|DB schema|`Session` + `Message` table (+ role/status enums)|`Session.messages Json` — one document per conversation (§4.7)|
|Message shape|hand-rolled `{type: reasoning\|tool_call\|text}` parts + Zod schemas|AI SDK `UIMessage` with typed parts; `validateUIMessages`|
|Streaming (server)|manual loop over `streamText` parts → hand-emitted SSE events|`result.toUIMessageStreamResponse({...})` — one call|
|Streaming (client)|custom `useChat` + `eventsource-parser`|official `useChat` from `@ai-sdk/react` + `DefaultChatTransport`|
|Tool definitions|server-side with `execute` (cwd sent from client!)|shared **contracts without `execute`**|
|Tool execution|on the server (`stopWhen: stepCountIs(50)` loop)|**on the client** — `executeLocalTool` (loop = client↔server round-trips)|
|Persistence|incremental per-message writes|whole-array write in `onFinish`, guarded by `hasPendingToolCalls`|

Schema change first: rewrite `schema.prisma` to the final `Session`-only form, then (dev-only!) `bunx prisma migrate reset` (drops data — the video is explicit that production would need a real migration), `bunx prisma generate`, `bunx prisma db push`.

Then the server (`chat.ts` becomes the file walked through in Chapter 5), the shared contracts (Chapter 7's code), and the client hook (Chapter 5's walkthrough). What remains is the one genuinely new piece:

### 10.3 `executeLocalTool` — the tool runtime (`packages/cli/src/lib/local-tools.ts`)

The dispatcher signature: `executeLocalTool(toolName, input, mode)`. Before the switch, the **mode gate** (§5.4) re-checks that PLAN only ever executes the four read tools — defense in depth, running in the trust domain that matters (the user's machine). Then, per tool, the implementation notes worth studying:

- **Path jail** (every file tool): `resolveInsideCwd` resolves the model-supplied path against `process.cwd()` and rejects anything whose relative path escapes (`..`) or is absolute. This is the line between "coding agent" and "arbitrary file access agent".
- **`readFile`** — returns `{ content }`, or `{ content: sliced, truncated: true, totalLength }` past `MAX_FILE_SIZE = 10_000` chars. The `truncated` flag matters: the _model_ sees it and can decide to read more specifically (grep for the region) instead of trusting a silently cut file.
- **`listDirectory`** — `readdir` + `stat`, skipping dotfiles and `node_modules`, directories first. Structured output (`{name, type}[]`) beats a formatted string — models parse JSON reliably.
- **`glob`** — `new Bun.Glob(pattern).scan({ cwd, dot: false, onlyFiles: true })`, filtering `node_modules`, capped at `MAX_RESULTS = 200` with a `truncated` flag. Bun ships the globber; no dep.
- **`grep`** — shells out to real `grep -rn -E --exclude-dir=node_modules --exclude-dir=.git` (+ `--include` if given) via `Bun.spawn`, parses `file:line:content` lines into structured matches, caps at `MAX_MATCHES = 50`. Subtlety: grep exits `1` for "no matches" — only exit codes >1 are errors. Reusing the system tool gets you decades of optimized regex search for free.
- **`writeFile`** — `mkdir(dirname, { recursive: true })` then write; returns `{success, path, bytesWritten}`.
- **`editFile`** — count occurrences by `content.split(oldString).length - 1`; **0 → "oldString not found"; >1 → "ambiguous; found N matches"**; exactly 1 → replace. The errors are the feature (§5.3).
- **`bash`** — `Bun.spawn(["bash", "-c", command])` from the cwd with `TERM: "dumb"`; a kill-timer enforces `timeout` (default 30s); stdout/stderr both captured, truncated to `MAX_OUTPUT = 20_000` chars each, returned with `exitCode` — the model sees failures and reacts, which is exactly how agents debug (run tests → read the failure → edit → run again).

### 10.4 Closing the loop in `useChat`

```ts
onToolCall({ toolCall }) {
  const mode = chat.messages.at(-1)?.metadata?.mode ?? "BUILD";
  void executeLocalTool(toolCall.toolName, toolCall.input, mode)
    .then(output => chat.addToolOutput({ tool: toolCall.toolName, toolCallId: toolCall.toolCallId, output }))
    .catch(error => chat.addToolOutput({ tool: toolCall.toolName, toolCallId: toolCall.toolCallId,
                                          state: "output-error", errorText: String(error?.message ?? error) }));
},
sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
```

Follow one full cycle: stream delivers a tool call → `onToolCall` fires → local execution → `addToolOutput` patches the result into the assistant message's tool part → once **every** tool call on that message has an output, `sendAutomaticallyWhen` triggers → the transport's `prepareSendMessagesRequest` sends the updated assistant message (with its preceding user message — that's the `[previousMessage, message]` branch) back to `/chat` → the server _upserts by id_ (the Chapter 5 merge), validates, and calls the model again with the results in context → repeat until a turn ends with no tool calls → server `onFinish` finally persists (the `hasPendingToolCalls` guard skipped all the intermediate turns) and bills.

Errors deliberately flow _into_ the loop as `output-error` tool results rather than aborting — the model reads "Tool bash is not available in PLAN mode" or "oldString is ambiguous" and adapts. Treating errors as information is a core agent-design idea.

### 10.5 Deployment note (Railway)

With execution client-side, the demo from 10.1 now _works_ against the deployed server: Railway runs `@nightcode/server` (root `.env` values as service env vars; Clerk redirect URI for the deployed `/auth/callback`; `POLAR_SERVER=production` + production Polar objects when you're ready), Neon serves Postgres, and the CLI — built with `bun run link:cli`, or just `bun run dev:cli` — runs _anywhere_, executing tools in whatever directory you launch `nightcode` from. The distributable-CLI story is what `bin/nightcode` (loads root `.env`, imports `src/index.tsx`) + the `bin` field in `package.json` set up.

### ✅ Checkpoint — end of Chapter 10

Point `API_URL` at the deployed server, run the CLI inside any project folder, and ask "what is this project about?" — it reads _that_ folder. In PLAN mode a write attempt produces a visible `output-error` the model acknowledges. Session history, interruption, billing all still work. The line-count of the diff is negative. Commit, PR, merge — the project is architecturally finished.

---

## Chapter 11 — The End: What You Built & Where To Go

> **Video:** 11:54:43 → end · **Branch:** `11-the-end` / `main`

You built, from an empty folder: a React terminal application with its own focus system, a typed full-stack API without codegen, a streaming agent harness with mode-gated tools executed safely on the client, browser-grade OAuth in a CLI, and metered usage billing. More importantly, you now know _why_ each piece is shaped the way it is — which is what lets you change it.

The video's parting suggestion is to use NightCode itself as your daily driver on your own projects (it was built so it could help finish its own tutorial), and to extend it in whatever direction matches your use case. Concrete extension ideas, roughly ordered by effort, are in **Appendix D**.

---

## Appendix A — Environment Variables Reference

One `.env` at the repo root (copy from `.env.example`); the server, database client, and CLI bin shim all load this same file via explicit `dotenv` paths.

|Variable|Used by|Purpose / where to get it|
|---|---|---|
|`API_URL`|CLI|Base URL of the server. `http://localhost:3000` in dev; your Railway URL in prod|
|`DATABASE_URL`|database|Postgres connection string (Neon dashboard → connection details)|
|`ANTHROPIC_API_KEY`|server|console.anthropic.com → API keys. Read implicitly by `@ai-sdk/anthropic`|
|`OPENAI_API_KEY`|server|platform.openai.com → API keys. Read implicitly by `@ai-sdk/openai`|
|`CLERK_FRONTEND_API`|CLI|Clerk frontend API URL (e.g. `https://xxx.clerk.accounts.dev`) — the OAuth authorize/token host|
|`CLERK_OAUTH_CLIENT_ID`|CLI|OAuth application → Client ID|
|`CLERK_OAUTH_CLIENT_SECRET`|—|Generated alongside the app; unused by the PKCE flow (public client) but kept in `.env.example`|
|`CLERK_PUBLISHABLE_KEY`|server|Clerk API keys page|
|`CLERK_SECRET_KEY`|server|Clerk API keys page — powers `authenticateRequest`|
|`JWT_SECRET`|server|Local JWT secret (default placeholder `jwt-secret`)|
|`POLAR_ACCESS_TOKEN`|server|Polar → Settings → Developers → new token|
|`POLAR_PRODUCT_ID`|server|The credits product's ID|
|`POLAR_SERVER`|server|`sandbox` for development, `production` for live billing|
|`POLAR_CREDITS_METER_ID`|server|From the meter's URL in the Polar dashboard|

Secrets hygiene recap: only the server holds provider/Clerk/Polar secrets; the CLI needs just `API_URL`, `CLERK_FRONTEND_API`, and `CLERK_OAUTH_CLIENT_ID` (all public-safe values).

## Appendix B — Scripts & Commands Reference

**Dev workflow (two terminals):**

```bash
bun install                                   # once, at the root
bun run --cwd packages/database db:generate   # generate Prisma client
bunx prisma db push                           # (from packages/database) apply schema
bun run dev:server                            # terminal 1 — Hono on :3000, hot reload
bun run dev:cli                               # terminal 2 — the TUI, restart-on-change
```

**Ship the CLI as a real command:**

```bash
bun run link:cli    # builds and bun-links the `nightcode` binary
cd ~/some/project && nightcode   # run the agent inside any project
```

**In-app commands:** `/new`, `/sessions`, `/agents` (or `tab`), `/models`, `/theme`, `/login`, `/logout`, `/upgrade`, `/usage`, `/exit` · `@` file mentions · `enter` send, `shift+enter` newline, `esc` interrupt/close, `ctrl+c` clear→close→exit.

**Useful extras:** `bunx prisma studio` (browse the DB) · `bunx prisma migrate reset` (dev-only nuke) · `bunx tsc --noEmit` in a package (type-check).

## Appendix C — Glossary

|Term|Meaning|
|---|---|
|**Agent / agentic loop**|An LLM given tools and re-invoked with each tool's result until it produces a final answer (§5.2)|
|**Harness**|Everything around the model: system prompt, tool set, executor, loop driver, persistence, UI (§5.2)|
|**Tool contract**|A tool's name + description + input schema _without_ an execute function; defines the interface, not the behavior (§5.3)|
|**UIMessage / ModelMessage**|AI SDK's app-layer message (parts + metadata, persisted/rendered) vs the flattened provider wire format (§5.6)|
|**Part**|One typed segment of a UIMessage: `text`, `reasoning`, `tool-<name>` with a lifecycle `state` (§5.6)|
|**Transport**|`useChat`'s pluggable network layer; NightCode customizes request shape via `prepareSendMessagesRequest` (§5.6)|
|**SSE**|Server-Sent Events — one-way streamed HTTP response carrying the typed chunk protocol (§5.7)|
|**PKCE**|Proof Key for Code Exchange — hash-committed secret that lets public clients (CLIs) do OAuth safely (§5.8)|
|**Public client**|An OAuth client that cannot hold a secret (CLI, SPA, mobile app)|
|**Context window**|The token budget one model call can see; conversations are replayed into it every call (§5.1)|
|**Reasoning/thinking tokens**|Model's internal deliberation, streamed as `reasoning` parts, billed as output (§5.1)|
|**Meter (Polar)**|Server-ingested usage events aggregated (sum of `credits`) against purchased balances (§4.9)|
|**Idempotency key**|Stable id (`chat-message:<id>`) making retried billing events count once (§5.9)|
|**Embedding / vector DB / RAG**|Meaning-as-vector; ANN search over vectors; retrieve-then-generate pattern (§5.10)|
|**Agentic search**|Letting the agent iterate glob/grep/read instead of one-shot retrieval — what coding agents use (§5.10)|
|**Monorepo workspace**|Multiple packages in one repo, linked locally (`workspace:*`) by Bun (§4.1)|
|**Hono RPC**|Deriving a typed API client from the server app's exported _type_ (§4.6)|
|**Reconciler / renderer**|The React layer that maps the component tree to a host (DOM, native, terminal) (§4.4)|
|**Keyboard layer**|NightCode's stack-based focus model for terminal key handling (Ch.2)|

## Appendix D — Extension Ideas

Ordered roughly by effort; each lists the seam in the codebase where it attaches.

1. **More providers/models** — add entries to `SUPPORTED_CHAT_MODELS` (shared), install `@ai-sdk/google`/`groq`/`mistral`, add a resolver branch in `server/src/lib/models.ts` (the `never` check will point at every spot). ~15 minutes, by design.
2. **Custom modes** (review / test / docs) — extend `Mode` + `modeSchema` (shared), define a tool subset in `getToolContracts`, add a system-prompt branch, add the option to the agents dialog, and extend the PLAN-style gate in `local-tools.ts`. Modes are data, not architecture.
3. **New tools** — schema in `toolInputSchemas` + contract (shared), case in `executeLocalTool` (CLI). Ideas: `fetchUrl` (docs lookup), `applyPatch` (multi-hunk edits), `todoList` (agent scratchpad), `runTests` (structured test output beats raw bash).
4. **Permission prompts before writes/bash** (the Claude Code safety layer): in `onToolCall`, before executing write-capable tools, `dialog.open()` a confirm showing the exact diff/command; on deny, `addToolOutput({state: "output-error", errorText: "User declined"})` so the model adapts. The keyboard-layer + dialog systems already support this.
5. **Persist prompt config** — save mode/model to `~/.nightcode/preferences.json` like the theme.
6. **Context compaction** — when replayed history nears the window, summarize old turns (a cheap-model `generateText` call) and replace them with a summary message. Attach in the chat route between merge and `convertToModelMessages`.
7. **Session titles by AI** — after the first exchange, ask a cheap model for a 5-word title and update the session row (today it's the first 100 chars of the first message).
8. **Semantic code search (the vector-DB extension, §5.10)** — enable `pgvector` on Neon; add an `Embedding` model (path, chunk, `vector`); build an indexer that chunks project files (~500 tokens, respecting function boundaries) and embeds them (`embedMany` from the AI SDK); expose `semanticSearch` as a read tool that embeds the query and returns top-k chunks by cosine distance; add it to both mode toolsets and the PLAN gate allowlist. Re-embed changed files on `writeFile`/ `editFile` success. Then A/B it against glob+grep and see §5.10's argument play out in practice.
9. **Sub-agents** — a `spawnAgent` tool that runs a nested chat loop (own system prompt + restricted toolset, e.g. read-only "explorer") and returns its final answer as the tool output. One recursion level, capped steps; this is how Claude Code's Task/Explore agents work.
10. **MCP (Model Context Protocol)** — replace bespoke tools with an MCP client so users can plug any MCP server (GitHub, Postgres, browsers…) into NightCode; tool contracts become dynamically discovered (`dynamic-tool` parts — the rendering already handles them).

---

_Guide written against the final `main`-branch code in this folder, the video's chapter structure, and your saved transcript (`instructions/`). Where this repo's code and the video's intermediate steps differ, the repo wins — it is the destination. Happy building._