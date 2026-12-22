# 10 · Rapid-Fire Revision (Read the Night Before)

## JavaScript
1. **Primitive types?** string, number, bigint, boolean, undefined, null, symbol.
2. **`let` vs `var`?** Block vs function scope; TDZ vs `undefined` on hoisting.
3. **Hoisting?** Declarations go into memory before execution: functions fully, `var` as undefined, `let/const` in the TDZ.
4. **Closure?** A function plus its remembered lexical scope.
5. **`this` in an arrow function?** Inherited lexically from the enclosing scope.
6. **`call` vs `apply` vs `bind`?** Args individually / as an array / returns a new bound function.
7. **Prototype chain?** Property lookup through `[[Prototype]]` links until `null`.
8. **`==` vs `===`?** Coercion vs strict.
9. **Falsy values?** `false, 0, -0, 0n, "", null, undefined, NaN`.
10. **`null` vs `undefined`?** Intentionally empty vs not assigned.
11. **`??` vs `||`?** `??` only skips null/undefined.
12. **Shallow vs deep copy?** Spread copies one level; `structuredClone` copies everything.
13. **Pure function?** Same input → same output, no side effects.
14. **Higher-order function?** Takes or returns a function.
15. **`map` vs `forEach`?** `map` returns a new array.
16. **Event bubbling vs capturing?** Bubbling goes target → up (default); capturing goes top → down (`{capture:true}`).
17. **Event delegation?** One listener on the parent, use `e.target`. Saves memory and handles dynamic children.
18. **`e.preventDefault` vs `e.stopPropagation`?** Stop the browser's default action vs stop bubbling.
19. **ES modules vs CommonJS?** Static import/export (tree-shakable) vs runtime `require`.

## Async / Engine / Node
20. **Is JS single-threaded?** Yes. Async comes from the runtime (Web APIs / libuv).
21. **Event loop order?** Sync → all microtasks → render → one macrotask → repeat.
22. **Microtasks?** Promise callbacks, `await` continuations, `queueMicrotask`, MutationObserver.
23. **Macrotasks?** setTimeout, setInterval, I/O, UI events.
24. **V8 pipeline?** Parse → AST → Ignition bytecode → TurboFan optimised machine code (JIT).
25. **Garbage collection?** Mark-and-sweep: unreachable objects are freed.
26. **Node event loop phases?** timers → pending → poll → check (setImmediate) → close.
27. **`process.nextTick` vs `setImmediate`?** nextTick runs before the loop continues; setImmediate runs in the check phase.
28. **Node good for?** I/O-heavy work. Bad for CPU-heavy work (use worker threads).
29. **Promise states?** pending, fulfilled, rejected.
30. **`Promise.all` vs `allSettled`?** Fail-fast vs wait for all, returning statuses.
31. **`race` vs `any`?** First settled vs first fulfilled.
32. **async function returns?** Always a Promise.
33. **await in forEach?** Doesn't wait. Use `for...of` or `Promise.all`.

## React
34. **Virtual DOM?** A JS tree. React diffs it and patches the real DOM minimally.
35. **Reconciliation?** The diffing algorithm: type comparison + keys.
36. **Why keys?** To identify list items across renders. Avoid index keys for dynamic lists.
37. **Props vs state?** External read-only input vs internal changeable data.
38. **When does a component re-render?** State change, parent re-render, context change.
39. **Why doesn't `setState` update immediately?** Batched; state is a per-render snapshot.
40. **Functional update?** `setX(prev => ...)` when new state depends on old.
41. **useEffect deps `[]`?** Run once after mount; cleanup on unmount.
42. **useEffect cleanup runs when?** Before the next effect run and on unmount.
43. **useEffect vs useLayoutEffect?** After paint vs before paint (synchronous).
44. **useRef?** A mutable value or DOM ref; changing it doesn't re-render.
45. **useMemo vs useCallback?** Memoised value vs memoised function.
46. **React.memo?** Skip re-render when props are shallow-equal.
47. **Rules of hooks?** Top level only; only in components/custom hooks (call-order based).
48. **Custom hook?** A `use*` function reusing stateful logic.
49. **Controlled component?** Input value driven by React state.
50. **Prop drilling fix?** Composition, Context, a state library.
51. **Error boundary catches?** Render errors in children. Not event handlers or async code.
52. **StrictMode double effects?** Dev-only check for missing cleanup.
53. **Fragment?** Groups elements without an extra DOM node.

## Redux / Context
54. **Context drawback?** All consumers re-render on value change.
55. **Redux principles?** Single store, read-only state, pure reducers.
56. **Redux flow?** dispatch(action) → middleware → reducer → new state → subscribed UI updates.
57. **RTK benefits?** `createSlice`, Immer, `configureStore` (DevTools + thunk), less boilerplate.
58. **Async in Redux?** `createAsyncThunk` / RTK Query.
59. **useSelector re-render rule?** When the returned value changes by reference (`===`).

## Design / Architecture
60. **SOLID?** Single responsibility, Open/closed, Liskov, Interface segregation, Dependency inversion.
61. **DRY / KISS / YAGNI?** Don't repeat, keep it simple, don't build what you don't need.
62. **Composition over inheritance?** React builds UIs with children, props, and hooks, not `extends`.
63. **Presentational vs container?** Looks vs logic (hooks now replace containers).
64. **Modularity?** High cohesion, low coupling, public APIs per feature folder.
65. **Atomic design?** Atoms → molecules → organisms → templates → pages.

## Lazy Loading / Performance
66. **Code splitting?** Dynamic `import()` → separate chunk.
67. **React.lazy needs?** A default export and a `Suspense` boundary.
68. **Image lazy load?** `loading="lazy"`, but not for the LCP/hero image.
69. **Big list?** Virtualization (react-window).
70. **Core Web Vitals?** LCP < 2.5s, INP < 200ms, CLS < 0.1.
71. **Tree shaking?** Removing unused exports (needs ES modules).
72. **Debounce vs throttle?** Run after calls stop vs at most once per interval.

## Auth / Storage
73. **AuthN vs AuthZ?** Who you are (401) vs what you can do (403).
74. **JWT parts?** header.payload.signature. Encoded, not encrypted.
75. **Session vs JWT?** Stateful, easy to revoke vs stateless, scalable, hard to revoke.
76. **Token storage best practice?** Access token in memory + refresh token in an HttpOnly Secure SameSite cookie.
77. **localStorage vs sessionStorage?** Persists until cleared, shared across tabs vs per tab, cleared when the tab closes.
78. **Cookies vs web storage?** Cookies are ~4KB, sent with every request, can be HttpOnly. Web storage is ~5MB, JS-only.
79. **XSS prevention?** Escape output, avoid `dangerouslySetInnerHTML`, CSP, HttpOnly cookies.
80. **CSRF prevention?** SameSite cookies, CSRF tokens, Origin checks.
81. **Protected route?** Check auth in a wrapper; `<Navigate to="/login" />`. The backend still enforces it.

## System Design
82. **Answer framework?** Requirements → high level → components → API/data → deep dive → trade-offs.
83. **CDN?** Edge caching of static assets near users.
84. **Offset vs cursor pagination?** Page jumping vs stable infinite feeds.
85. **Real-time options?** Polling, long polling, SSE, WebSockets.
86. **Horizontal scaling needs?** Stateless servers + a load balancer + a shared cache/DB.

## SSR / Rendering
87. **CSR vs SSR?** HTML built in the browser after JS loads vs on the server per request.
88. **SSG vs ISR?** Built once at build time vs static pages re-generated in the background after N seconds.
89. **Hydration?** React attaches events and state to server-rendered HTML without re-creating the DOM.
90. **Hydration mismatch causes?** `Date`/`Math.random`, `window` checks, or localStorage in render; invalid HTML nesting.
91. **Streaming SSR?** Send the shell first, stream `Suspense` sections as their data resolves; selective hydration.
92. **RSC vs SSR?** RSC is a component type that ships zero JS; SSR is when/where HTML is generated.
93. **`"use client"`?** Marks the boundary where components become interactive and ship JS.

## Architecture
94. **Monorepo?** One repo with many apps/packages; Nx/Turborepo for affected builds + remote caching.
95. **Micro-frontend?** An independently deployed piece of the UI owned by one team, composed in a shell.
96. **Monorepo = MFE?** No. Storage vs composition/deployment. They can coexist.
97. **Module Federation?** Host loads remote bundles at runtime via `remoteEntry.js`; shares React as a singleton.
98. **MFE communication?** Custom events, URL, props from the shell. Avoid a shared global store.
99. **When to use MFEs?** Many teams, independent releases, legacy migration (Strangler Fig).
100. **BFF?** A backend per frontend that aggregates microservices into UI-shaped responses.
101. **API Gateway?** A single entry point: routing, auth, rate limiting.

## Tree Shaking / Dead Code
102. **Tree shaking?** Dropping unused exports using static ES module analysis.
103. **Why not CommonJS?** `require` is dynamic and runtime-resolved, so it can't be analysed statically.
104. **`sideEffects: false`?** Tells the bundler unused modules are safe to drop. Whitelist CSS and polyfills.
105. **DCE?** The minifier removes unreachable/unused code (`if (false)`, after `return`).
106. **Strip dev code?** `process.env.NODE_ENV` replaced at build time, then the minifier removes the dead branch.
107. **Find dead code in source?** ESLint, TS `noUnused*`, Knip, depcheck, DevTools Coverage tab.
108. **Reduce bundle size?** Analyse → replace heavy deps → named ESM imports → code split → compress → budget in CI.

## Webpack
109. **Webpack?** A static module bundler: entry → dependency graph → optimised bundles.
110. **Core concepts?** Entry, output, loaders, plugins, mode.
111. **Loader vs plugin?** Loaders transform individual files; plugins hook into the whole build lifecycle.
112. **Loader order?** Right to left (`["style-loader", "css-loader", "sass-loader"]` runs sass first).
113. **Code splitting in Webpack?** Multiple entries, dynamic `import()`, `optimization.splitChunks`.
114. **`contenthash`?** Changes only when that file's content changes → long-term caching.
115. **HMR?** Swaps changed modules at runtime without a full reload (React Refresh keeps state).
116. **DefinePlugin?** Build-time text replacement for env vars; `JSON.stringify` strings; never put secrets in it.
117. **`style-loader` vs MiniCssExtractPlugin?** Injects `<style>` via JS (dev) vs separate cacheable `.css` files (prod).
118. **Webpack 5 new?** Module Federation, filesystem cache, asset modules, no Node polyfills.
119. **Speed up builds?** Filesystem cache, swc/esbuild-loader, `include`/`exclude`, cheaper source maps, Rspack.
120. **Why is Vite faster in dev?** Native ESM on demand + esbuild pre-bundling; no full bundle before serving.

## OAuth / Google Auth
121. **OAuth 2.0?** Delegated, scoped, revocable authorization via access tokens; no password sharing.
122. **OAuth vs OIDC?** Authorization (access token) vs authentication layer on top (ID token JWT).
123. **Recommended flow for SPAs?** Authorization Code + PKCE.
124. **PKCE?** code_verifier → SHA-256 → code_challenge; a stolen auth code is useless without the verifier.
125. **`state` vs `nonce`?** `state` stops CSRF on the callback; `nonce` stops ID token replay.
126. **Implicit flow?** Deprecated: tokens in the URL, no refresh token.
127. **Google sign-in, safely?** GIS button → ID token → backend `verifyIdToken` (check aud) → upsert by `sub` → our HttpOnly session cookie.
128. **Primary user key from Google?** `sub` (stable), not email.
129. **Google refresh token?** `access_type=offline` (+ `prompt=consent`); store encrypted server-side.
130. **Client secret location?** Backend only. Never with a `VITE_`/`NEXT_PUBLIC_` prefix.
131. **Logout with Google login?** Destroy our session; don't sign the user out of Google; `disableAutoSelect` for One Tap.
132. **Google via Keycloak?** Identity brokering: Google is an IdP in Keycloak, and the app still gets Keycloak tokens.

## n8n
133. **n8n?** Fair-code, self-hostable workflow automation: visual nodes, 400+ integrations, JS/Python code, AI agents.
134. **Data between nodes?** An array of items `{ json, binary }`; nodes run once per item.
135. **Reference an earlier node?** `{{ $('Node Name').item.json.field }}`.
136. **Code node return?** `[{ json: {...} }]`.
137. **Test vs production webhook?** Test works only while listening in the editor; production works only when the workflow is active.
138. **Error handling?** Retry On Fail, error output branch, Error Trigger workflow.
139. **Scaling?** Queue mode: Redis + workers + Postgres.
140. **AI Agent vs LLM Chain?** The agent loops and calls tools (with memory); the chain is a single prompt → response.
141. **n8n vs Zapier?** Self-host + code + per-execution pricing vs cloud-only, simple, per-task pricing.

## WebSockets / Real-Time
142. **WebSocket?** A persistent full-duplex connection over one TCP connection, via an HTTP Upgrade (101).
143. **SSE vs WebSocket?** One-way server push over HTTP with auto-reconnect vs bidirectional, lower latency.
144. **Long polling?** The request stays open until data arrives, then the client re-requests.
145. **Reconnect strategy?** Exponential backoff + jitter, then resync missed messages.
146. **Why heartbeat?** Detect half-open connections; keep proxies from killing idle ones.
147. **WS auth?** Cookie + Origin check, a short-lived ticket, first-message auth, or the Socket.IO auth payload. The browser can't set headers.
148. **CSWSH?** Cross-Site WebSocket Hijacking: validate Origin, because CORS doesn't apply.
149. **Scale WS?** A Redis/Kafka pub/sub backplane + an LB that supports Upgrade (+ sticky sessions if needed).
150. **Socket.IO = WebSocket?** No. Its own protocol on top: rooms, acks, reconnect, polling fallback.
151. **WS in React?** One connection (provider/hook), cleanup in the effect, a ref for the handler, functional setState.

---

## 🗣️ Behavioural Lines to Have Ready
- "Tell me about yourself": 60–90 sec: current role → key project + impact → tech stack → why this role.
- "A challenging bug you fixed": use **STAR** (Situation, Task, Action, Result). Quantify the result.
- "A performance improvement you made": metric before → technique → metric after.
- "Questions for them": team structure, frontend architecture, how they review code, what success looks like in 90 days.

**Good luck! 🚀**
