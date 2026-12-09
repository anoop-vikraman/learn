# 12 · Frontend Architecture: Monolith, Monorepo, Micro-Frontends & Microservices in FE

## 1. The Landscape

```
            Single codebase                      Many codebases
        ┌─────────────────────┐            ┌──────────────────────┐
 One    │  Monolithic SPA     │            │  Polyrepo, one app    │ (rare)
 deploy │  (one repo, one app)│            │                       │
        ├─────────────────────┤            ├──────────────────────┤
 Many   │  Monorepo with many │            │  Micro-frontends      │
 deploys│  apps/packages      │            │  (polyrepo, each team │
        │  (Nx, Turborepo)    │            │   deploys alone)      │
        └─────────────────────┘            └──────────────────────┘
```

**Key distinction (say this early):**
- **Monorepo** = *how code is stored* (one repository, many projects).
- **Micro-frontends** = *how the app is composed and deployed* (independent pieces, assembled at runtime or build time).
- They're orthogonal. You can run micro-frontends **inside** a monorepo.

---

## 2. Monolithic Frontend

One React app, one repo, one build, one deploy.

✅ Simple setup, easy refactors, one dependency version, easy shared state, simple testing
❌ Slow builds/tests as it grows, every team ships together (release coupling), merge conflicts, a bug anywhere can block the release, tech stack locked in

> **Default choice.** Most apps should be a **well-modularised monolith** (feature folders, see [05](05-Design-Principles-Component-Design.md)) until team or org scale forces a change.

---

## 3. Monorepo

**One repository containing multiple apps and shared packages**, with tooling that understands the dependency graph.

```
my-org/
├── apps/
│   ├── web/              # customer Next.js app
│   ├── admin/            # internal React admin
│   └── mobile/           # React Native
├── packages/
│   ├── ui/               # shared design system (Button, Modal…)
│   ├── utils/            # formatDate, validators
│   ├── api-client/       # typed API SDK
│   ├── config-eslint/    # shared lint config
│   └── config-tsconfig/
├── package.json          # workspaces: ["apps/*", "packages/*"]
├── turbo.json / nx.json
└── pnpm-workspace.yaml
```

```json
// apps/web/package.json
{ "dependencies": { "@my-org/ui": "workspace:*", "@my-org/utils": "workspace:*" } }
```

### Tools
| Tool | Role |
|---|---|
| **npm / yarn / pnpm workspaces** | Link local packages, single install |
| **Turborepo** | Task runner: caching + parallel builds, simple |
| **Nx** | Full-featured: graph, generators, `affected` commands, module boundary lint rules |
| **Lerna / Changesets** | Versioning and publishing packages |

### Key features to mention
- **Affected builds:** only build/test projects touched by a change (`nx affected -t test`, `turbo run build --filter=...[origin/main]`).
- **Remote caching:** if someone already built this exact input hash, download the output instead of rebuilding (CI goes from minutes to seconds).
- **Module boundaries:** lint rules like "apps can import packages, packages can't import apps", "feature A can't import feature B internals".
- **Atomic commits:** change the API client and every consumer in **one PR**.

✅ Code sharing without publishing to npm, consistent tooling/versions, atomic cross-project changes, easy refactoring, single source of truth
❌ Repo gets large (needs good tooling), CI must be smart (affected/caching), access control is coarse, one shared dependency upgrade can affect everyone

### Monorepo vs Polyrepo
| | Monorepo | Polyrepo |
|---|---|---|
| Code sharing | Direct imports | Publish versioned npm packages |
| Cross-project change | 1 PR | N PRs + version bumps |
| Team autonomy | Lower (shared rules) | Higher |
| Tooling needs | Nx/Turbo needed at scale | Simple per repo |
| Used by | Google, Meta, Microsoft, Vercel | Many orgs with independent teams |

---

## 4. Micro-Frontends (MFE)

**"Microservices for the frontend":** split a web app into **independently developed, tested, and deployed** pieces, each owned by an autonomous team, ideally end to end (UI + its backend).

```
                   ┌──────────────── Shell / Host / Container App ─────────────────┐
                   │  routing · auth · layout · shared deps · global error handling │
                   └──────┬───────────────────┬────────────────────┬────────────────┘
                          │                   │                    │
                ┌─────────▼──────┐   ┌────────▼───────┐   ┌────────▼───────┐
                │ Product MFE    │   │ Cart MFE       │   │ Account MFE    │
                │ Team A (React) │   │ Team B (React) │   │ Team C (Vue?)  │
                │ own repo+CI/CD │   │ own repo+CI/CD │   │ own repo+CI/CD │
                └───────┬────────┘   └───────┬────────┘   └───────┬────────┘
                        ▼                    ▼                    ▼
                  Product service       Cart service        User service    (microservices / BFFs)
```

### When to use MFEs ✅
- **Many teams** (often 5+) working on one product, stepping on each other
- Need **independent deployments** (team A ships without waiting for team B)
- **Incremental migration** of a legacy app (e.g. AngularJS → React, page by page) using the **Strangler Fig pattern**
- Different business domains with clear boundaries

### When NOT to ❌
- Small team or small app: overhead is much greater than the benefit
- Domains are tightly coupled (constant cross-MFE communication)

### Splitting strategies
- **Vertical (by route/page):** `/products` → Product MFE, `/cart` → Cart MFE. **Simplest, recommended.**
- **Horizontal (by widget on the same page):** header, recommendations widget, and cart widget from different teams on one page. More flexible, more complex.

### Integration approaches

| Approach | How | Pros | Cons |
|---|---|---|---|
| **Build-time** (npm packages) | Each MFE published as a package, host installs it | Simple, type-safe | **Not independent deploy**: host must rebuild |
| **Server-side composition** | Server/edge stitches HTML fragments (SSI, ESI, Podium, Next.js Multi-Zones) | SEO, fast first load | Infra complexity |
| **Run-time via iframes** | Each MFE in an `<iframe>` | Strong isolation (CSS/JS) | Bad UX, a11y, routing, SEO; heavy; awkward communication |
| **Run-time via JS** (**Module Federation**) | Host loads remote bundles at runtime | Independent deploy, shared deps, best DX | Version mismatch risks, runtime failures |
| **Web Components** | Each MFE is a custom element `<cart-widget>` | Framework-agnostic, Shadow DOM style isolation | SSR is harder, props are strings/attributes |
| **single-spa** | Framework that mounts/unmounts apps per route | Mix frameworks (React + Angular + Vue) | Learning curve |

### Webpack Module Federation (most asked)
```js
// cart-app/webpack.config.js: REMOTE (exposes)
new ModuleFederationPlugin({
  name: "cart",
  filename: "remoteEntry.js",
  exposes: { "./CartWidget": "./src/CartWidget" },
  shared: { react: { singleton: true, requiredVersion: "^18.0.0" },
            "react-dom": { singleton: true, requiredVersion: "^18.0.0" } },
});

// shell/webpack.config.js: HOST (consumes)
new ModuleFederationPlugin({
  name: "shell",
  remotes: { cart: "cart@https://cart.example.com/remoteEntry.js" },
  shared: { react: { singleton: true }, "react-dom": { singleton: true } },
});
```
```jsx
// shell/src/App.jsx
const CartWidget = React.lazy(() => import("cart/CartWidget"));
<ErrorBoundary fallback={<p>Cart unavailable</p>}>
  <Suspense fallback={<Spinner />}><CartWidget /></Suspense>
</ErrorBoundary>
```
- `remoteEntry.js` = a manifest the host fetches **at runtime**. When the cart team deploys a new version, the shell picks it up **without a rebuild**.
- `shared` + `singleton` → only **one copy of React** (two Reacts break hooks).
- Vite: `@originjs/vite-plugin-federation` / `@module-federation/vite`. Rspack supports it natively. **Module Federation 2.0** adds type hints and a manifest.

### Cross-cutting concerns (the deep-dive questions)

| Concern | Solutions |
|---|---|
| **Communication between MFEs** | Keep it minimal. **Custom browser events** (`window.dispatchEvent(new CustomEvent("cart:add", { detail }))`), URL/query params, a tiny shared pub/sub, props from the shell. **Avoid a shared global Redux store** (couples teams). |
| **Routing** | Shell owns top-level routes; each MFE owns its sub-routes. Sync via the browser History API. |
| **Auth** | Shell handles login; token shared via HttpOnly cookie or a shell-provided `getToken()` function. |
| **Shared dependencies** | Module Federation `shared` singletons; agree on major versions. |
| **Design consistency** | Shared **design system** package (`@org/ui`) + design tokens. |
| **CSS isolation** | CSS Modules, CSS-in-JS with prefixes, Tailwind prefixes, Shadow DOM, BEM namespaces per team. |
| **Failure isolation** | Error Boundary + fallback per MFE. One MFE down ≠ whole site down. |
| **Performance** | Risk of duplicate libraries and a larger total JS. Share deps, lazy-load remotes, monitor the bundle budget. |
| **Testing** | Unit/integration per MFE + **contract tests** + E2E on the composed app. |
| **Versioning/deploy** | Each MFE has its own CI/CD; the shell reads a manifest of remote URLs (allows instant rollback). |

### MFE pros & cons summary
✅ Independent deploys, team autonomy, smaller codebases, incremental upgrades/migrations, tech diversity, fault isolation
❌ Operational complexity, duplicate deps/bigger payloads, inconsistent UX risk, harder cross-app state, harder local dev and E2E, governance overhead

---

## 5. Microservice Architecture & the Frontend

**Microservices** = backend split into small, independently deployable services per business capability (User, Product, Order, Payment), each with **its own database**, communicating over HTTP/gRPC or events (Kafka).

### Monolith vs Microservices (backend)
| | Monolith | Microservices |
|---|---|---|
| Deploy | All together | Each independently |
| Scale | Whole app | Per service (scale Search only) |
| Data | One DB | DB per service |
| Failure | Can take down everything | Isolated (with circuit breakers) |
| Complexity | Low | High: network, observability, distributed transactions |

### How the frontend talks to many services

**❌ Direct client → each service:** many round trips, CORS everywhere, client knows the internal topology, chatty on mobile.

**✅ API Gateway:** single entry point → routing, auth, rate limiting, SSL termination, aggregation.
```
Browser ──▶ API Gateway (Kong / AWS API Gateway / NGINX) ──▶ user-svc / product-svc / order-svc
```

**✅ BFF (Backend For Frontend):** a **dedicated backend per client type**, owned by the frontend team. It aggregates and shapes data exactly for that UI.
```
Web app    ──▶ Web BFF    ──┐
Mobile app ──▶ Mobile BFF ──┼──▶ microservices
Partner    ──▶ Public API ──┘
```
```js
// Web BFF (Node/Express): one call for the dashboard instead of 3 from the browser
app.get("/bff/dashboard", async (req, res) => {
  const [user, orders, recs] = await Promise.all([
    userSvc.get(req.userId), orderSvc.recent(req.userId), recoSvc.forUser(req.userId),
  ]);
  res.json({ name: user.name, recentOrders: orders.slice(0, 5), recommendations: recs });
});
```
- Next.js API routes / Server Actions / RSC often **act as the BFF**.
- **GraphQL Federation** (Apollo) is an alternative: one graph composed from many service subgraphs, and the client asks for exactly what it needs.

### Frontend concerns with microservices
- **Partial failures:** one service down → show the rest of the page (per-section error states, `Promise.allSettled`).
- **Latency:** aggregate in the BFF, cache, parallelise.
- **Eventual consistency:** an order placed may not appear immediately. Use optimistic UI and polling/websocket updates.
- **Auth:** a token (JWT) issued once and validated by the gateway; services trust the gateway or verify the token.
- **Contracts:** OpenAPI/GraphQL schemas → generate typed clients (`openapi-typescript`, GraphQL codegen).

### Full picture: the MFE + microservices "vertical slice"
```
Team Cart owns:  Cart MFE  →  Cart BFF  →  Cart service  →  Cart DB
```
That end-to-end ownership by one team is the ideal both patterns aim for (Conway's Law: system structure mirrors org structure).

---

## 6. Decision Guide (answer template)

> "I'd start with a **modular monolith** (feature folders, clear boundaries). When several apps need to share code, I'd move to a **monorepo** with Nx or Turborepo, a shared UI package, and affected builds plus remote caching. I'd introduce **micro-frontends** only when multiple teams need independent release cycles or we're migrating a legacy app incrementally. Then I'd split vertically by route, integrate with Module Federation, share React as a singleton, communicate via custom events, and isolate failures with error boundaries. On the backend side, a **BFF or API gateway** shields the frontend from microservice sprawl."

---

## 🎤 Interview Questions
1. What is a micro-frontend? When would you use (or avoid) one?
2. Monorepo vs micro-frontends: are they the same?
3. How does Module Federation work? How do you avoid loading React twice?
4. How do micro-frontends communicate? Why not a shared Redux store?
5. How do you keep UI consistent across MFEs? → design system + tokens.
6. How do you handle CSS conflicts between MFEs?
7. What happens if one MFE fails to load? → error boundary + fallback.
8. Benefits of a monorepo? What tooling? → Nx/Turborepo, affected, caching.
9. What is a BFF and why use one?
10. API Gateway vs BFF?
11. How does the frontend deal with microservice partial failures?
12. What is the Strangler Fig pattern?

## ⚠️ Traps
- Calling a monorepo a "micro-frontend": different concepts.
- Recommending MFEs for a 4-person team: interviewers want to hear "it depends on org scale".
- Forgetting `singleton: true` for React → "Invalid hook call" errors.
- Sharing too much global state between MFEs recreates a distributed monolith.
