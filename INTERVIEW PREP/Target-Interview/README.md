# 🎯 Target Interview: Crack-It Pack

Focused material for this interview's topics. Each file follows the same pattern: **concept, then code, then the questions interviewers actually ask, then traps**.

## Topics → Files

| # | File | Covers |
|---|------|--------|
| 01 | [JS In Depth](01-JS-In-Depth.md) | Types, coercion, scope, hoisting, `this`, prototypes, `==` vs `===`, immutability |
| 02 | [Closures, Event Loop, JS Engine, Async](02-Closures-EventLoop-Engine-Async.md) | Closures, call stack, micro/macrotasks, V8, Node.js event loop, Promises, async/await |
| 03 | [React Basics & Hooks](03-React-Basics-Hooks.md) | JSX, props, state, rendering, `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, custom hooks |
| 04 | [Redux & Context](04-Redux-Context.md) | Context API, Redux core, Redux Toolkit, when to use which |
| 05 | [Design Principles & Component Design](05-Design-Principles-Component-Design.md) | SOLID, DRY/KISS/YAGNI, component-based design, modularity, composition, folder structure |
| 06 | [Lazy Loading & Performance](06-Lazy-Loading-Performance.md) | Code splitting, `React.lazy`, `Suspense`, image lazy load, memoization, virtualization |
| 07 | [Auth & Storage](07-Auth-Storage.md) | Sessions vs JWT, OAuth, protected routes, token storage, localStorage vs sessionStorage vs cookies |
| 08 | [JS Coding Questions](08-JS-Coding-Questions.md) | Debounce, throttle, polyfills, deep clone, flatten, curry, memoize, output-prediction |
| 09 | [Basic System Design](09-Frontend-System-Design.md) | Framework for answering, autocomplete, infinite feed, URL shortener, caching, scaling basics |
| 10 | [Rapid-Fire Revision](10-Rapid-Fire-Revision.md) | 100+ one-liner Q&A for the night before |
| 11 | [SSR & Rendering Strategies](11-SSR-Rendering-Strategies.md) | CSR, SSR, SSG, ISR, hydration, streaming, React Server Components, Next.js map |
| 12 | [Micro-Frontends, Monorepo & Microservices](12-Micro-Frontends-Monorepo-Architecture.md) | Monolith vs monorepo vs MFE, Nx/Turborepo, Module Federation, BFF, API gateway |
| 13 | [Tree Shaking & Dead Code Removal](13-Tree-Shaking-Dead-Code-Bundling.md) | ESM, `sideEffects`, DCE, Knip, bundle analysis, chunk splitting |
| 14 | [Webpack](14-Webpack.md) | Entry/output/loaders/plugins, full React+TS config, internals, code splitting, hashing, HMR, Webpack 5, build speed, Webpack vs Vite, common errors |
| 15 | [OAuth 2.0 & Google Authentication](15-OAuth-Google-Authentication.md) | OAuth vs OIDC, roles, grant types, Auth Code + PKCE step by step, tokens, Google sign-in (GIS, backend verification, code flow, Auth.js, Firebase, Keycloak brokering), security, logout |
| 16 | [n8n Workflow Automation](16-n8n-Workflow-Automation.md) | Concepts, items data model, expressions, key nodes, Code node, webhooks with React, AI Agent/RAG/MCP, error handling, self-hosting & queue mode, n8n vs Zapier/code |
| 17 | [WebSockets & Real-Time](17-WebSockets-Realtime.md) | Polling vs long polling vs SSE vs WS, handshake & frames, browser API, production React hook (reconnect/heartbeat/queue), Node `ws` & Socket.IO, scaling with pub/sub, auth & CSWSH, delivery guarantees, SSE & LLM streaming |

### 📄 Resume-Based Questions → [Resume-Questions/](Resume-Questions/README.md)
Every question that could come from your resume: intro and behavioural, each skill, each work bullet, deep dives into all 6 projects (Keycloak SSO, feature flags, infinite dropdown, chat, QuickSight, Kiro), and tricky questions that probe your claims.

## Suggested 6-Day Plan

| Day | Focus | Practice |
|-----|-------|----------|
| 1 | 01 + 02 | Explain the event loop out loud and predict 5 outputs |
| 2 | 03 + 04 | Build a small todo app with `useState`, `useEffect`, Context, then Redux Toolkit |
| 3 | 05 + 06 + 07 | Refactor the todo app into modular components, lazy-load a route, add a fake login + protected route |
| 4 | 08 | Write every coding question from memory, with no autocomplete |
| 5 | 11 + 12 + 13 + 14 | Explain CSR vs SSR vs RSC; draw an MFE architecture; run a bundle analyzer on your own app |
| 6 | 09 + 10 | Do 2 system designs on paper (30 min each), then rapid-fire revision |

## How to Answer Any Concept Question (the 4-step formula)

1. **Definition**: one sentence.
2. **Why it exists**: what problem it solves.
3. **Example**: small code or a real project example ("In my project I used…").
4. **Trade-off / gotcha**: shows depth.

> Example: *"A closure is a function bundled with references to its outer scope's variables. It exists so functions can remember state after the outer function returns. I used it for a debounce util. The gotcha: closures over `var` in loops, and stale closures in React hooks."*
