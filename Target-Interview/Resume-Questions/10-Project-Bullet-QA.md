# 10 · Project Bullet Questions & Answers

Every question an interviewer could ask about each **project bullet** on the resume, grouped by project → bullet.

**How to use:** read the question, answer out loud, **then** click "Answer" to check.
Answers are first person. **`[brackets]` = details only you know: fill them in with the truth before the interview.** Longer explanations and code are in [09-Answers-Projects](09-Answers-Projects.md) and [04-Project-Deep-Dives](04-Project-Deep-Dives.md).

---

## Asked About Every Project

**What was the project, and who were the users?**
<details><summary>Answer</summary>

Give 2 sentences: the business problem + who used it + your part. "It was a [domain] app used by [users] to [goal]. I owned [modules]."
</details>

**What was your role, and how big was the team?**
<details><summary>Answer</summary>

"I was the [senior frontend engineer] in a team of [N]: [N] frontend, [N] backend, QA and a PM/lead. I owned [modules], reviewed frontend PRs and worked directly with [client/backend]."
</details>

**Why this tech stack?**
<details><summary>Answer</summary>

Tie each choice to a need: React for a component-based UI, TypeScript for safety at scale, MUI/Tailwind for speed and consistency, Redux/Zustand for shared state, Keycloak for enterprise SSO. Mention it was partly decided by the client or the existing codebase, if true.
</details>

**Explain the architecture.**
<details><summary>Answer</summary>

"Feature-based folders. A shared component library. A centralised Axios service layer with interceptors. Global state only for auth, permissions and shared data, everything else local. Lazy-loaded routes. Role and feature-flag guards on routes and navigation."
</details>

**What was the hardest problem, and how did you solve it?**
<details><summary>Answer</summary>

Pick one per project (Keycloak token/multi-env, infinite dropdown race conditions, chat auto-scroll + streaming, Tether replacement positioning). Use STAR, and end with the result.
</details>

**How did you test it?**
<details><summary>Answer</summary>

"Jest + React Testing Library for unit and integration tests with mocked APIs (jest.mock / MSW), an 80% coverage threshold in CI, Storybook for visual review, axe for accessibility, and QA on staging."
</details>

**What was the impact?**
<details><summary>Answer</summary>

Give a number if you can: time saved, bugs reduced, load-time improvement, users onboarded, modules delivered. "[Metric] went from [X] to [Y]."
</details>

**What would you do differently today?**
<details><summary>Answer</summary>

"Use TanStack Query or RTK Query for server state from the start, TypeScript and Storybook from day one, add Playwright E2E tests for critical flows, and use runtime config so one build can be promoted through every environment."
</details>

---

## 1. AI-Powered Workbook App Builder (Ongoing) · Kiro • AI Agents

### Bullet 1: "Built a reusable Kiro template that turns any complex workbook into an authenticated, role-based web app."

**1. What is a "workbook" in this context? What does a typical one contain?**
<details><summary>Answer</summary>

An Excel/spreadsheet workbook that a business uses to run a process: multiple sheets, input tables, formulas, lookups between sheets, and often manual approval steps. [Give a real example: e.g. a budgeting or procurement workbook.]
</details>

**2. What does the generated web app look like? Which screens and features does it have?**
<details><summary>Answer</summary>

Login, a dashboard, data entry and list screens per sheet/entity, calculations implemented as business logic, role-based menus and actions, the change management (approval + audit) module, and [reports/exports]. [Adjust to the real output.]
</details>

**3. What is Kiro? How is it different from Copilot, Cursor or Claude Code?**
<details><summary>Answer</summary>

Kiro is AWS's agentic IDE. Its key feature is **spec-driven development**: requirements → design → task list, which the agent then implements. It also has steering files (persistent project rules), hooks (event-triggered agents), sub-agents and MCP support. Copilot is mainly inline completion and chat. Kiro is built for structured, repeatable, multi-step generation, which is exactly what a template needs.
</details>

**4. What is spec-driven development?**
<details><summary>Answer</summary>

Instead of prompting ad hoc, you first produce structured documents (requirements with acceptance criteria, then a technical design, then an ordered task list) and the agent implements against them. It makes AI output predictable, reviewable and traceable to requirements.
</details>

**5. What makes the template "reusable"? What changes from one workbook to the next?**
<details><summary>Answer</summary>

**Fixed:** stack, architecture, folder structure, auth/RBAC, change management, UI components, coding conventions (all in steering files). **Changes per workbook:** the domain model, screens, business rules and roles, which the sub-agents derive from the workbook analysis.
</details>

**6. What tech stack do the generated apps use?**
<details><summary>Answer</summary>

[Fill in: e.g. React + TypeScript + MUI frontend, Node/Python API, PostgreSQL, Keycloak/JWT auth.]
</details>

**7. How is authentication implemented in the generated apps?**
<details><summary>Answer</summary>

[Real answer.] Typically OIDC login (e.g. Keycloak) with Authorization Code + PKCE, tokens in memory, an Axios interceptor attaching the Bearer token, and the backend validating the JWT.
</details>

**8. How does role-based access work? Frontend, backend, or both?**
<details><summary>Answer</summary>

A permission matrix (role × module × action) defined in config. The **backend enforces** it on every endpoint. The frontend uses it only for UX: hiding menu items and disabling buttons via a `usePermissions` hook and route guards. Frontend checks alone aren't security.
</details>

**9. How do you convert Excel formulas and business logic into code? Frontend or backend?**
<details><summary>Answer</summary>

The analyser agent extracts the formulas into documented functions. Business-critical calculations go to the **backend** (single source of truth, tamper-proof). Simple display calculations can stay in the UI. We write tests that compare outputs against the original workbook's values.
</details>

**10. How do you handle macros/VBA, circular references or very unusual structures?**
<details><summary>Answer</summary>

Those fall outside the template's automated path. The analyser flags them, and an engineer implements them manually. The template accelerates the standard 70–80% and leaves complex edge cases to humans.
</details>

**11. What does "any" complex workbook really mean? What are the template's limits?**
<details><summary>Answer</summary>

Any workbook that follows tabular data + formulas + roles/approvals patterns. Limits: VBA-heavy logic, highly irregular layouts, real-time external data links, and very custom UI needs. I'd be honest that "any" means "any typical business workbook".
</details>

**12. How do you make sure the generated code is consistent and maintainable?**
<details><summary>Answer</summary>

Steering files define the architecture and conventions, sub-agents are narrow with examples, shared modules are reused rather than regenerated, and type-check, lint and tests are mandatory gates, followed by human code review.
</details>

**13. How is the generated code tested?**
<details><summary>Answer</summary>

A test-generation agent writes unit/integration tests following our patterns. Formula logic is tested against the workbook's expected values. CI runs types, lint and tests, and a human reviews before merging. [Add E2E if you have it.]
</details>

### Bullet 2: "Reduced development time and effort by 60% when turning complex workbooks into working web apps."

**14. How did you measure 60%? What was the baseline?**
<details><summary>Answer</summary>

"[Real method.] A comparable workbook app previously took about [N] person-days to build manually. With the template it took about [M] days including review and fixes. That's roughly 60% less."
</details>

**15. Hours, days or story points? On how many workbooks?**
<details><summary>Answer</summary>

"[Person-days / hours] across [N] workbooks." Be precise and honest.
</details>

**16. Is it an exact figure or an estimate?**
<details><summary>Answer</summary>

"It's [measured on N projects / an estimate based on comparing estimates vs actuals], so it's approximate, but consistent across the workbooks we built."
</details>

**17. Where exactly did the time saving come from?**
<details><summary>Answer</summary>

Not rebuilding the boilerplate every time: auth, RBAC, CRUD screens, the approval/audit module, API scaffolding, tests and project setup. Engineers spend their time on the unique business logic instead.
</details>

**18. Does it include time spent reviewing and fixing AI output?**
<details><summary>Answer</summary>

"Yes. The 60% is end to end, including review and fixes." [Confirm this is true.]
</details>

**19. Did quality suffer? How do you know?**
<details><summary>Answer</summary>

"No. Consistency actually improved, because every app follows the same architecture. We know because the same review and test gates apply, and [defect count / QA feedback] was [similar or better]."
</details>

### Bullet 3: "Owned the change management module and wrote most of the Kiro sub-agents and configuration files behind the template."

**20. What is the change management module, and what does it do?**
<details><summary>Answer</summary>

[Real design.] It tracks and controls changes to business data: every edit is recorded, certain changes require approval before taking effect, and there's a full audit history per record, which matters in financial and regulated processes.
</details>

**21. How does the approval workflow work? What states and transitions are there?**
<details><summary>Answer</summary>

A state machine, e.g. Draft → Submitted → Approved / Rejected (→ back to Draft for rework). Transitions are allowed only for specific roles, and each transition is logged with the user, time and comment. [Adjust.]
</details>

**22. How is the audit trail stored?**
<details><summary>Answer</summary>

An append-only audit table: entity, record ID, field, old value, new value, changed by, timestamp, action, comment. It's never updated or deleted, only inserted.
</details>

**23. Who can approve changes, and how are approvers decided?**
<details><summary>Answer</summary>

Approvers are determined by role (and optionally by module or amount thresholds) from the permission config. A user can't approve their own change. [Adjust.]
</details>

**24. Can changes be reverted?**
<details><summary>Answer</summary>

[Real.] Because the audit trail stores old values, a revert is implemented as a new change that restores the previous value, so history is never rewritten.
</details>

**25. What did "owning" the module involve?**
<details><summary>Answer</summary>

Requirements with stakeholders → data model and state machine design → implementation (and the sub-agent instructions that generate it) → tests → documentation → fixes after feedback.
</details>

**26. What are sub-agents? Which ones did you write?**
<details><summary>Answer</summary>

Specialised agents with a narrow role, their own instructions and tools, which the main agent delegates to. [List your real ones, e.g. workbook analyser, data-model generator, API generator, UI generator, test generator, reviewer.] Narrow agents give more consistent output.
</details>

**27. What are steering files, specs and hooks in Kiro?**
<details><summary>Answer</summary>

**Steering files:** persistent project rules and context (stack, structure, standards) included automatically. **Specs:** requirements, design and task documents the agent implements. **Hooks:** automations triggered by IDE events (on save, on file create) that run an agent task, like updating tests or docs.
</details>

**28. Which configuration files did you write, and what do they control?**
<details><summary>Answer</summary>

[Real.] Steering files for architecture, coding conventions, auth/RBAC patterns, UI component usage, and testing standards; sub-agent definitions; hook configs; [MCP config]. Together they control how every generated app is structured.
</details>

**29. How do you get reliable, consistent output from AI agents?**
<details><summary>Answer</summary>

Narrow responsibilities, explicit structured inputs and outputs, concrete examples, firm conventions in steering files, small tasks, automated validation (types/lint/tests), and human checkpoints after the spec and before merge.
</details>

**30. How do you handle hallucinations or wrong output?**
<details><summary>Answer</summary>

Automated gates catch most of it (non-existent APIs fail type checks). Reviews catch the logic errors. When a mistake repeats, I fix the instruction or example in the steering file rather than just patching the output.
</details>

**31. "Most" of the sub-agents: who wrote the rest?**
<details><summary>Answer</summary>

"[Teammate/role] wrote [which ones]. We agreed on shared conventions and reviewed each other's agent instructions."
</details>

**32. How do you review and validate AI-generated code?**
<details><summary>Answer</summary>

Exactly like human code: it must pass type-check, lint and tests, then line-by-line review, with extra attention to security (auth checks, input validation) and edge cases. I only merge code I understand.
</details>

**33. What data goes into the AI tools? How do you protect client confidentiality?**
<details><summary>Answer</summary>

Only company-approved tools and accounts. We use workbook structure and sample or anonymised data, never real client data or secrets in prompts or steering files.
</details>

**34. Did you use MCP servers or connect external tools?**
<details><summary>Answer</summary>

[Real answer.] MCP (Model Context Protocol) lets agents use external tools and data sources, such as docs, databases and ticketing, through a standard interface. [Mention any you used.]
</details>

---

## 2. Secret Santa Gaming Platform (Personal, Nov–Dec 2026) · Next.js • React • TypeScript • Tailwind

### Bullet: "Built most of the frontend, including the landing page, game screens, chat, and admin, creator and company consoles."

**1. What does it do? Walk me through the user flow.**
<details><summary>Answer</summary>

[Adjust.] A creator (or a company) sets up a Secret Santa event with a budget, date and rules, then invites participants. Participants join, and the system draws names. Each participant sees only their recipient, can chat anonymously with them, and there's a reveal at the end. Admins manage the whole platform.
</details>

**2. Why did you build it? Is it live? Can you share it?**
<details><summary>Answer</summary>

"To build a complete product with Next.js App Router and Tailwind, and for [friends/company event]. [Live at … / repo at …]."
</details>

**3. "Most of the frontend": who built the rest and the backend?**
<details><summary>Answer</summary>

"[Name/role] built [the backend / some screens]. I built the landing page, game screens, chat UI and all three consoles."
</details>

**4. How much did you use AI tools?**
<details><summary>Answer</summary>

Be honest: "I used [Claude/Kiro] for scaffolding and boilerplate. The architecture, routing and role design were mine, and I reviewed and adjusted all the code."
</details>

**5. Why Next.js instead of a Vite SPA?**
<details><summary>Answer</summary>

A public landing page needs SEO and a fast first load (SSG). It also gave me built-in routing and layouts for multiple consoles, server-side logic (Route Handlers/Server Actions) and middleware for role-based protection, all in one framework.
</details>

**6. App Router or Pages Router? Why?**
<details><summary>Answer</summary>

[Likely App Router.] Nested layouts fit the separate consoles, Server Components reduce client JS, and `loading.tsx` / `error.tsx` give per-route Suspense and error boundaries.
</details>

**7. Which pages use SSR, SSG or CSR?**
<details><summary>Answer</summary>

Landing page: static (SSG) for speed and SEO. Consoles and game pages: dynamic, per-user (server-rendered with client components for interactivity). Chat: client-side real-time.
</details>

**8. Server vs Client Components: where?**
<details><summary>Answer</summary>

Server Components for data-loading pages and layouts (no JS shipped). `"use client"` only for interactive leaves: forms, chat, buttons, modals. I kept the client boundary as low in the tree as possible.
</details>

**9. Route Handlers / API routes / Server Actions?**
<details><summary>Answer</summary>

[Real.] Route Handlers for endpoints like the draw or the chat API. Server Actions for form mutations (create a game, join a game). Both keep secrets and sensitive logic on the server.
</details>

**10. Loading and error states?**
<details><summary>Answer</summary>

`loading.tsx` shows skeletons through Suspense while server data loads. `error.tsx` is a route-level error boundary with a retry option. Client components show inline loading and error states.
</details>

**11. Deployment and env vars?**
<details><summary>Answer</summary>

[Vercel?] Env vars are server-only by default. Only `NEXT_PUBLIC_` variables go into the client bundle, so secrets never get that prefix.
</details>

**12. Landing page performance and SEO?**
<details><summary>Answer</summary>

Static generation, `next/image` (sizing, lazy loading, modern formats), `next/font` (no layout shift), minimal client JS, semantic HTML, the Metadata API and Open Graph tags for sharing.
</details>

**13. next/image, next/font, Metadata API?**
<details><summary>Answer</summary>

Yes. `next/image` prevents CLS and optimises formats, `next/font` self-hosts fonts with no layout shift, and the Metadata API sets title, description and OG images per page. [Confirm.]
</details>

**14. How does the draw algorithm work?**
<details><summary>Answer</summary>

Shuffle the participants with Fisher–Yates, then each person gives to the next one in the shuffled list, and the last gives to the first. That forms one cycle.
</details>

**15. How do you ensure nobody draws themselves?**
<details><summary>Answer</summary>

The single-cycle approach guarantees it: person i always gives to person i+1, which is a different person whenever there are at least 2 participants.
</details>

**16. Exclusions (couples)?**
<details><summary>Answer</summary>

Validate the result against the exclusion rules and reshuffle if it breaks one (fast enough for small groups), or use backtracking for heavily constrained groups. If no valid assignment exists, show an error to the creator.
</details>

**17. Client or server for the draw? Why?**
<details><summary>Answer</summary>

**Server.** If it ran in the browser, users could inspect or manipulate the results. The server runs it once, stores the pairs, and each user can only fetch their own recipient.
</details>

**18. How do you stop users finding out or tampering with who they drew?**
<details><summary>Answer</summary>

Pairs live only in the DB. The API returns only the logged-in user's own recipient, authorisation is checked on every request, and no other pairing data is ever in the client payload.
</details>

**19. Game state management?**
<details><summary>Answer</summary>

A status field on the game (created → open for joining → drawn → revealed). The server enforces valid transitions (no joining after the draw), and the UI renders based on the status.
</details>

**20. Chat implementation?**
<details><summary>Answer</summary>

[Real: WebSocket / Pusher / Supabase Realtime / polling.] Messages are sent optimistically and confirmed by the server, with auto-scroll and unread indicators.
</details>

**21. How is the giver kept anonymous?**
<details><summary>Answer</summary>

The server maps conversations to the real users. The client only gets a pseudonym ("Your Secret Santa") for the giver and never their user ID, and identities are revealed only in the reveal phase.
</details>

**22. Only the right people can read a conversation?**
<details><summary>Answer</summary>

Every read or write checks on the server that the user is one of the two participants of that conversation. A conversation ID alone grants nothing.
</details>

**23. Auto-scroll, unread, optimistic sending?**
<details><summary>Answer</summary>

Scroll to the bottom only if the user is already near the bottom, otherwise show a "new messages" button. Unread counts come from a last-read timestamp. Sent messages appear immediately as "sending" and are reconciled with the server copy by a client ID.
</details>

**24. Three role-based consoles?**
<details><summary>Answer</summary>

Route groups (`/admin`, `/creator`, `/company`), each with its own layout and navigation, sharing the UI component library. The role decides which console a user lands on after login.
</details>

**25. Protecting routes by role?**
<details><summary>Answer</summary>

Next.js middleware checks the session and role and redirects early. Layouts and Server Components check again, and every server action/API checks the role again. Middleware is a convenience, not the only layer.
</details>

**26. Where are roles stored and checked?**
<details><summary>Answer</summary>

In the user record or session [real: DB / auth provider], included in the session token, and verified server-side on every request.
</details>

**27. Multi-tenant company console?**
<details><summary>Answer</summary>

Each company is a tenant. Every record has a `companyId`, and every query is scoped by the logged-in user's company on the server, so cross-tenant access is impossible even with a guessed ID.
</details>

**28. Sharing components across consoles?**
<details><summary>Answer</summary>

A shared `components/ui` library (buttons, tables, forms, modals). Console-specific layouts and pages compose those shared pieces.
</details>

**29. Tailwind at scale?**
<details><summary>Answer</summary>

Design tokens in the Tailwind config, a `cn()` helper (clsx + tailwind-merge) for conditional classes, and repeated patterns extracted into components so class strings aren't duplicated.
</details>

**30. shadcn/ui or own components?**
<details><summary>Answer</summary>

[Real.] shadcn/ui gives accessible Radix-based components copied into the repo, fully customisable with Tailwind.
</details>

**31. Typing API responses and models?**
<details><summary>Answer</summary>

Shared TypeScript types for entities (Game, Participant, Message). Route Handlers and fetch helpers return typed data, and [Zod] validates inputs at the server boundary.
</details>

---

## 3. Enterprise Procurement & Financial Upgrade (Sep 2025 – Present) · React • TypeScript • MUI • Keycloak • Storybook

### Bullet 1: "Restructured the React codebase using TypeScript, MUI, and Storybook to ensure long-term scalability and code quality."

**1. What was wrong with the old codebase?**
<details><summary>Answer</summary>

[Adjust.] Plain JS with frequent runtime errors from wrong API shapes, duplicated and inconsistent components, folders organised by file type, no component documentation, and slow onboarding.
</details>

**2. Restructure without stopping feature delivery?**
<details><summary>Answer</summary>

Incrementally, using the strangler approach. New code went into the new structure in TS. Old modules were migrated when touched for features or fixes. JS and TS coexisted with `allowJs`, so there was never a big-bang rewrite or a freeze.
</details>

**3. New folder structure, and why?**
<details><summary>Answer</summary>

Feature-based: `features/<module>/{components,hooks,api,types,index.ts}`, plus `shared/` (UI library, hooks, utils, HTTP client) and `app/` (providers, router, store). Code that changes together lives together, and features expose a public API.
</details>

**4. JS → TS migration?**
<details><summary>Answer</summary>

`allowJs` on. Migrated shared types and API models first, then utils, then shared components, then features as we touched them. Small PRs, no rewrite.
</details>

**5. Strict mode and existing `any`?**
<details><summary>Answer</summary>

We started non-strict, then enabled `noImplicitAny` and later `strictNullChecks`, fixing errors module by module. A lint rule blocks new `any`, and existing ones are tracked and reduced over time.
</details>

**6. Typing API responses?**
<details><summary>Answer</summary>

Interfaces for each API model, and services return typed promises (`http.get<Vendor[]>`). [Optionally Zod for runtime validation, or types generated from OpenAPI.]
</details>

**7. Why MUI? Pros/cons?**
<details><summary>Answer</summary>

Complex, accessible components out of the box (data grid, autocomplete, dialogs, date pickers) and strong theming. Ideal for enterprise forms and tables. Cons: bundle size, a generic look unless themed, and override complexity.
</details>

**8. Theme and design tokens?**
<details><summary>Answer</summary>

A single `createTheme` defining palette, typography, spacing, shape and breakpoints, plus component `defaultProps` and `styleOverrides`. No hardcoded colours: everything references the theme.
</details>

**9. Customising MUI?**
<details><summary>Answer</summary>

Global look in theme overrides, one-off tweaks with the `sx` prop, and reusable styled variants with `styled()`.
</details>

**10. Wrapper components? Why?**
<details><summary>Answer</summary>

Yes: `AppButton`, `AppTextField`, `AppDialog`, `DataTable`. They give a smaller, consistent API with our defaults and a11y built in, and if the design or library changes we update one place.
</details>

**11. Why Storybook? Who uses it?**
<details><summary>Answer</summary>

Isolated component development, living documentation, and visual review. Developers use it to find and reuse components, QA and designers review states before integration, and the a11y addon catches issues early.
</details>

**12. What does a story look like? Addons?**
<details><summary>Answer</summary>

A CSF file: default export `meta` with the component, plus named exports per variant with `args`. Addons: Docs, Controls, a11y, Interactions, Viewport. Decorators wrap stories with the ThemeProvider.
</details>

**13. Visual regression testing?**
<details><summary>Answer</summary>

[Real.] If not: "We reviewed visually. Chromatic or Playwright screenshots would be the next step."
</details>

**14. Team adoption?**
<details><summary>Answer</summary>

I migrated one module as a proof and showed the benefits (types catching bugs, reusable documented components), wrote a short guide, and paired with teammates on their first migrations.
</details>

**15. Measurable improvement?**
<details><summary>Answer</summary>

"[e.g. new screens built in X days instead of Y, fewer UI bugs, faster onboarding, fewer runtime type errors.]"
</details>

**16. MUI bundle size?**
<details><summary>Answer</summary>

Named imports tree-shake in production builds. I lazy-load heavy components (DataGrid, date pickers, the PDF viewer) and check the result with the bundle analyzer.
</details>

### Bullet 2: "Implemented Keycloak-based SSO, managing custom authentication flows and multi-environment build configurations."

**17. What is Keycloak? What is SSO?**
<details><summary>Answer</summary>

Keycloak is an open-source identity and access management server supporting OIDC, OAuth 2.0 and SAML. SSO means logging in once and accessing multiple applications without logging in again.
</details>

**18. OAuth 2.0 vs OIDC vs SAML?**
<details><summary>Answer</summary>

OAuth 2.0 is authorization (access tokens for APIs). OIDC is an identity layer on top that adds an ID token (JWT) to identify the user. SAML is an older XML-based enterprise SSO protocol. For SPAs we use OIDC.
</details>

**19. Login flow step by step?**
<details><summary>Answer</summary>

The app initialises keycloak-js before rendering. No session means a redirect to the Keycloak login page. The user authenticates and Keycloak redirects back with an authorization code. keycloak-js exchanges code + PKCE verifier for access, refresh and ID tokens. The app renders, the Axios interceptor attaches the Bearer token, and the backend validates the JWT and roles.
</details>

**20. Which flow? Why not Implicit?**
<details><summary>Answer</summary>

Authorization Code + PKCE. Implicit returns tokens in the URL (they leak via history, logs and referrers) with no refresh tokens, and it's deprecated. PKCE makes a stolen code useless without the verifier, even for public clients without a secret.
</details>

**21. Realms, clients, roles, groups?**
<details><summary>Answer</summary>

**Realm:** an isolated space of users, roles and settings. **Client:** an app registered in a realm (our SPA as a public client with PKCE, the API as another). **Realm roles:** global. **Client roles:** app-specific. **Groups:** collections of users that inherit roles.
</details>

**22. Where are tokens stored? Why?**
<details><summary>Answer</summary>

In memory (keycloak-js). Not in localStorage, to reduce exposure to XSS. On reload, the session is restored through Keycloak's SSO session (`check-sso` / redirect).
</details>

**23. Token refresh, including mid-session and long forms?**
<details><summary>Answer</summary>

Before each request, the interceptor calls `keycloak.updateToken(30)`, which refreshes if the token expires within 30 seconds. There's also an `onTokenExpired` handler. Refresh happens silently, so long forms aren't interrupted. If the refresh fails because the session ended, the user is redirected to login.
</details>

**24. Attaching the token to API calls?**
<details><summary>Answer</summary>

An Axios request interceptor: `await keycloak.updateToken(30)`, then set `Authorization: Bearer ${keycloak.token}`.
</details>

**25. Logout / single logout?**
<details><summary>Answer</summary>

Clear the app state (Redux and caches), then `keycloak.logout({ redirectUri })`, which ends the Keycloak SSO session, so all apps sharing it are logged out. Other apps notice on their next refresh and redirect to login.
</details>

**26. Which "custom authentication flows" did you build?**
<details><summary>Answer</summary>

[Only you know. Examples:] Role-based post-login redirects, handling users with no role (sent to an access-request page), a custom-themed login page, forced password update on first login, session-timeout warnings, [MFA / identity provider brokering].
</details>

**27. Role-based access in the UI?**
<details><summary>Answer</summary>

A `usePermissions` hook reads realm and client roles from `keycloak.tokenParsed`. `<RequireRole>` guards routes, the navigation config filters menu items, and buttons are hidden or disabled.
</details>

**28. Why must the backend enforce roles as well?**
<details><summary>Answer</summary>

Anyone can modify the client JS or call the API directly. UI checks are for UX only, so the backend must validate the token and permissions on every request.
</details>

**29. Multiple environments?**
<details><summary>Answer</summary>

Each environment has its own Keycloak URL, realm, client ID and API URL. [Real: `.env.dev/.env.staging/.env.prod` + `vite build --mode`, or a runtime `config.json`.] Redirect URIs and web origins are registered per environment in Keycloak.
</details>

**30. Build-time vs runtime config?**
<details><summary>Answer</summary>

Build-time is simple, but needs one build per environment. Runtime (`config.json` fetched at startup) means you build once and deploy anywhere, so the artifact you tested in staging is exactly what goes to production. [Say which you used and why.]
</details>

**31. Backend token validation?**
<details><summary>Answer</summary>

Verify the JWT signature with Keycloak's public keys (JWKS endpoint, cached), and check `iss`, `aud`/`azp`, `exp`, then the roles for the endpoint.
</details>

**32. Problems hit?**
<details><summary>Answer</summary>

[Pick the real ones.] Double init in StrictMode (fixed by initialising outside React or guarding with a ref), redirect loops from mismatched redirect URIs, CORS until Web Origins were configured, and silent SSO iframes blocked by third-party cookie restrictions (fell back to a redirect check).
</details>

**33. Protecting tokens from XSS?**
<details><summary>Answer</summary>

In-memory tokens, React's escaping, no unsanitised `dangerouslySetInnerHTML`, a CSP, short-lived access tokens, and dependency audits.
</details>

**34. Google/Microsoft login via Keycloak?**
<details><summary>Answer</summary>

Identity brokering: add Google or Microsoft as an Identity Provider in the realm. Users click it on the Keycloak login page, Keycloak handles the external login, maps the user, and issues Keycloak tokens with our roles. No frontend changes are needed.
</details>

### Bullet 3: "Integrated a PDF viewer library and built infinite-scroll searchable dropdowns."

**35. Which PDF library, why?**
<details><summary>Answer</summary>

[e.g. react-pdf (PDF.js).] Mature, renders to canvas with a selectable text layer, and gives control over pages, zoom and loading.
</details>

**36. How does PDF.js work? Why a worker?**
<details><summary>Answer</summary>

It parses the PDF and renders pages to canvas (plus a text layer). Parsing is heavy, so it runs in a **web worker** to keep the main thread and UI responsive.
</details>

**37. Large PDFs?**
<details><summary>Answer</summary>

Render pages lazily as they come into view, use placeholders with the correct dimensions, keep parsing in the worker, and avoid re-rendering pages unnecessarily.
</details>

**38. Features built?**
<details><summary>Answer</summary>

[Real list: zoom in/out, fit to width, page navigation, search, download, print, rotation.]
</details>

**39. Secure loading?**
<details><summary>Answer</summary>

Fetch the PDF through the authenticated API (the interceptor adds the token) as a blob, create an object URL for the viewer, and revoke it on close. No public file URLs.
</details>

**40. Memory leaks with object URLs?**
<details><summary>Answer</summary>

Call `URL.revokeObjectURL` in the `useEffect` cleanup or on close, and destroy the PDF document instance when unmounting.
</details>

**41. Worker/bundler issues?**
<details><summary>Answer</summary>

PDF.js needs `GlobalWorkerOptions.workerSrc` set to the bundled worker (`new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)`), and the worker version must match the library version.
</details>

**42. Why an infinite-scroll dropdown?**
<details><summary>Answer</summary>

Fields like vendor or item code had thousands of records. Loading all of them was slow, made the page heavy, and client-side filtering lagged.
</details>

**43. How does it work end to end?**
<details><summary>Answer</summary>

The user types, the input is debounced, and the API is called with search + page + limit. The first page shows, and scrolling near the bottom fetches the next page and appends it. A new search resets the list, and filtering happens on the server.
</details>

**44. Detecting the bottom?**
<details><summary>Answer</summary>

An `onScroll` on the listbox: `scrollTop + clientHeight >= scrollHeight - threshold`. Alternatively, an IntersectionObserver on a sentinel element as the last item.
</details>

**45. Debounce? Delay?**
<details><summary>Answer</summary>

A `useDebounce` hook with about 300ms [real value]: the API is called only after the user pauses typing.
</details>

**46. Race conditions when the search changes mid-load?**
<details><summary>Answer</summary>

Abort the in-flight request with AbortController, reset the options and page, and ignore stale responses, so results from an old query never appear under a new one.
</details>

**47. Offset or cursor?**
<details><summary>Answer</summary>

[Real.] Offset (page/limit) because the backend supported it and the data was fairly stable. Cursor is better if items are inserted often (no duplicates or skips).
</details>

**48. MUI Autocomplete or from scratch?**
<details><summary>Answer</summary>

[Real.] MUI Autocomplete, with a scroll handler on the listbox and the `loading` prop. It already implements the accessible combobox pattern.
</details>

**49. Disabling client-side filtering?**
<details><summary>Answer</summary>

`filterOptions={(x) => x}`, so MUI shows exactly what the server returned.
</details>

**50. Accessibility and states?**
<details><summary>Answer</summary>

ARIA combobox from MUI (arrow keys, Enter, Esc, screen-reader announcements), a loading indicator at the bottom while fetching, and "No results" / error messages.
</details>

**51. Virtualisation: when?**
<details><summary>Answer</summary>

If users load hundreds of options, the DOM grows, so plug `react-window` into the listbox. With search + pagination it [wasn't needed / was added].
</details>

**52. With TanStack Query?**
<details><summary>Answer</summary>

`useInfiniteQuery({ queryKey: ['vendors', search], queryFn: ({ pageParam }) => fetchPage(search, pageParam), getNextPageParam: (last) => last.nextPage })`, then `fetchNextPage()` on scroll. It caches each search and handles dedupe and stale requests.
</details>

**53. Code it live.**
<details><summary>Answer</summary>

See the full component in [04-Project-Deep-Dives § 3c](04-Project-Deep-Dives.md#3c-integrated-a-pdf-viewer-library-and-built-infinite-scroll-searchable-dropdowns). Key parts: debounced query, reset on query change, AbortController, append pages, `hasMore`, scroll handler, server-side filtering.
</details>

### Bullet 4: "Built a scalable feature-flagging system to dynamically manage module access across production and staging branches."

**54. Why feature flags?**
<details><summary>Answer</summary>

Modules were developed in parallel but became production-ready at different times. Flags let us merge continuously, enable modules in staging for testing, and keep them hidden in production until sign-off, without long-lived branches.
</details>

**55. Where are flags stored?**
<details><summary>Answer</summary>

[Real: per-environment config / JSON on S3 / backend API.]
</details>

**56. Build-time or runtime? Toggle without redeploy?**
<details><summary>Answer</summary>

[If runtime:] Loaded at startup from [source], so we can toggle without redeploying. [If build-time:] Baked in per environment build: simple and safe, but a toggle needs a rebuild.
</details>

**57. How are flags consumed?**
<details><summary>Answer</summary>

A `FeatureFlagProvider` loads them once. A typed `useFeatureFlag(key)` hook and a `<Feature flag>` component are used in the navigation config, route registration (disabled routes don't exist) and inside components.
</details>

**58. Flags + roles?**
<details><summary>Answer</summary>

Two independent checks combined. The flag decides whether the module exists in this environment, and the role decides whether this user can use it. Both must pass.
</details>

**59. What makes it scalable?**
<details><summary>Answer</summary>

A central typed list of flag keys (no typos), one hook and component used everywhere, and config per environment. A new module just adds a key and wraps its route and nav item, with no changes to the system itself.
</details>

**60. What does "dynamically" mean?**
<details><summary>Answer</summary>

Module access is decided at runtime from config rather than hardcoded in components. [If runtime-loaded, also: it can change without a code change or redeploy.]
</details>

**61. Production vs staging branches?**
<details><summary>Answer</summary>

Each environment/branch deploy reads its own flag config, e.g. a module is on in staging and off in production until approved. The same code runs in both; only the config differs.
</details>

**62. Flags vs feature branches?**
<details><summary>Answer</summary>

Long-lived branches cause merge conflicts and drift. Flags enable trunk-based development, **decouple deploy from release**, and give a kill switch in production.
</details>

**63. Cleaning up old flags?**
<details><summary>Answer</summary>

Once a module is stable everywhere, a follow-up ticket removes the flag and the dead branch. Stale flags are tech debt.
</details>

**64. Does hiding a module secure it?**
<details><summary>Answer</summary>

No. The UI can be bypassed. The backend must also reject requests for disabled or unauthorised modules.
</details>

**65. Flags + lazy loading?**
<details><summary>Answer</summary>

Yes [if true]. Module routes are lazy-loaded and only registered when the flag is on, so disabled modules' code is never downloaded.
</details>

**66. Why not LaunchDarkly/Unleash/Flagsmith?**
<details><summary>Answer</summary>

Our need was simple (a module on or off per environment), so a lightweight in-house solution was free and enough. For per-user targeting, percentage rollouts or A/B testing I'd adopt Unleash (open source) or LaunchDarkly.
</details>

**67. Gradual rollouts / per-client targeting?**
<details><summary>Answer</summary>

Make flags rule-based: evaluate on the server per user/tenant (client ID, role, or a hash of the user ID for a percentage), and return the resolved flags to the frontend at login.
</details>

**68. Code `useFeatureFlag` + `<Feature>` live.**
<details><summary>Answer</summary>

See the code in [04-Project-Deep-Dives § 3d](04-Project-Deep-Dives.md#3d-built-a-scalable-feature-flagging-system-to-dynamically-manage-module-access-across-production-and-staging-branches-). Provider loads the flags → context → `useFeatureFlag = key => useContext(Ctx)[key] ?? false` → `<Feature>` renders children or a fallback.
</details>

---

## 4. Multimodal LLM Knowledge Platform (Apr–Sep 2025) · ReactJS • CSS • HTML5 • Git • JSON

### Bullet 1: "Developed a responsive conversational chat interface supporting text, image, voice, and video input with message threading and auto-scroll."

**1. What did it do? Users?**
<details><summary>Answer</summary>

[Adjust.] An internal knowledge assistant: users ask questions by typing or by attaching images, voice, video and documents, and the LLM answers from the organisation's knowledge. I built the entire conversational frontend.
</details>

**2. Chat flow end to end?**
<details><summary>Answer</summary>

Compose → attachments upload first and return IDs → send the message with conversation ID, parent ID and attachment IDs → the response streams back → render it as Markdown → update the thread.
</details>

**3. Streaming implementation?**
<details><summary>Answer</summary>

[Real.] `fetch` POST with a `ReadableStream` reader + TextDecoder (SSE-formatted chunks), appending each chunk to the last assistant message. I used fetch instead of `EventSource` because it needs POST and an Authorization header.
</details>

**4. Why not WebSockets?**
<details><summary>Answer</summary>

The data flow is request → streamed response, one way per message. SSE/fetch streaming is simpler, plain HTTP, and easier to authenticate and scale. WebSockets suit continuous two-way traffic like typing indicators.
</details>

**5. Stop and regenerate?**
<details><summary>Answer</summary>

Stop: `AbortController.abort()` on the stream, keeping the partial text. Regenerate: re-send the previous user message and create a new sibling response in the thread.
</details>

**6. Voice input?**
<details><summary>Answer</summary>

`getUserMedia({ audio: true })` → `MediaRecorder` collects chunks → on stop, combine them into a Blob → preview playback → upload. [Or the Web Speech API for live transcription.] I stop the tracks afterwards so the mic indicator turns off.
</details>

**7. Permission denied?**
<details><summary>Answer</summary>

Catch `NotAllowedError` and show clear instructions on enabling the mic or camera in browser settings. Text input always remains available.
</details>

**8. Video input?**
<details><summary>Answer</summary>

[Real: file upload and/or webcam recording with MediaRecorder.] Type and size validation, a `<video>` preview, upload progress and cancel.
</details>

**9. Threading data model?**
<details><summary>Answer</summary>

Flat messages: `{ id, parentId, role, content, attachments, createdAt }`. The parent ID links replies and branches (e.g. regenerated answers are siblings).
</details>

**10. Tree or flat rendering?**
<details><summary>Answer</summary>

Stored flat. For display, either build a tree (O(n) with a Map) for branching threads, or follow the active path from root to leaf for a linear chat view.
</details>

**11. Auto-scroll without jumping?**
<details><summary>Answer</summary>

Track "near bottom" in `onScroll` (distance < ~80px). On new messages or streamed chunks, scroll only if the user was near the bottom, otherwise show a "↓ New messages" button.
</details>

**12. Keeping the position when loading older messages?**
<details><summary>Answer</summary>

Record `scrollHeight` before prepending, then after rendering set `scrollTop += newScrollHeight - oldScrollHeight` (in `useLayoutEffect` to avoid a flicker).
</details>

**13. Mobile, keyboard, dvh?**
<details><summary>Answer</summary>

A full-height flex column using `100dvh` so toolbars and the keyboard don't break the layout, a scrollable message list with `flex: 1`, a composer pinned to the bottom with safe-area padding, an auto-growing textarea, and 44px touch targets.
</details>

**14. Long conversations?**
<details><summary>Answer</summary>

Paginate the history (load older on scroll up), virtualise the list, memoise `MessageBubble`, and lazy-load media.
</details>

**15. State without a library?**
<details><summary>Answer</summary>

`useReducer` + Context for the conversation state (messages, streaming status, attachments) with clear actions, and local state for UI bits. It was enough for this scope. [Adjust if different.]
</details>

**16. Accessibility?**
<details><summary>Answer</summary>

`aria-live="polite"` on the message list, labelled icon buttons (record, attach, stop), Enter to send and Shift+Enter for a newline, focus returned to the input after sending, and visible focus states.
</details>

**17. LLM errors?**
<details><summary>Answer</summary>

Timeouts and failed streams mark the message as failed with a retry, 429s show a "please wait" message (with backoff on retry), and network loss shows an offline banner. The error modal is reserved for blocking failures.
</details>

### Bullet 2: "Implemented comprehensive upload/preview systems for video, voice, image (with zoom), and Markdown files."

**18. One upload system for many types?**
<details><summary>Answer</summary>

A generic uploader handles selection, drag-and-drop, validation, progress, cancel and retry, independent of file type. Type-specific behaviour lives only in the preview layer.
</details>

**19. Choosing the preview component?**
<details><summary>Answer</summary>

The strategy pattern: a map from file kind (by MIME type) to a preview component (Image, Video, Audio, Markdown), with a generic fallback. Adding a type means adding one entry.
</details>

**20. Validating type and size?**
<details><summary>Answer</summary>

Check the MIME type and extension against an allow-list and enforce per-type size limits before uploading, with clear error messages. The server validates again.
</details>

**21. Progress, cancel, retry?**
<details><summary>Answer</summary>

Axios `onUploadProgress` for the progress bar, AbortController to cancel, and keeping the File object in state so retry can re-send it.
</details>

**22. Large files?**
<details><summary>Answer</summary>

[Real.] Size limits, plus presigned URLs for direct-to-storage upload or chunked/multipart upload for big videos, so they don't go through the app server.
</details>

**23. Image zoom and pan?**
<details><summary>Answer</summary>

A lightbox modal with CSS `transform: scale() translate()`, wheel and button zoom, drag to pan, reset, and keyboard support (+/−/Esc). [Or the library used.]
</details>

**24. Markdown rendering?**
<details><summary>Answer</summary>

[e.g. react-markdown + remark-gfm (tables, lists) + syntax highlighting for code blocks.]
</details>

**25. Preventing XSS?**
<details><summary>Answer</summary>

react-markdown builds React elements and doesn't render raw HTML by default, so `<script>` tags become text. If HTML is enabled, sanitise it with rehype-sanitize or DOMPurify. User files and LLM output are always treated as untrusted.
</details>

**26. Audio/video preview?**
<details><summary>Answer</summary>

Native `<audio controls>` / `<video controls>` with object URLs, showing duration and size. For video, a thumbnail from the first frame (or a poster).
</details>

**27. Memory leaks?**
<details><summary>Answer</summary>

`URL.revokeObjectURL` on unmount or removal, stopping MediaStream tracks after recording, and aborting uploads and streams in cleanups.
</details>

**28. Drag-and-drop / paste?**
<details><summary>Answer</summary>

[Real.] `onDragOver`/`onDrop` on the composer reading `dataTransfer.files`, and an `onPaste` handler reading `clipboardData.files` for screenshots.
</details>

**29. Server validation?**
<details><summary>Answer</summary>

The server re-checks type (magic bytes, not just the extension), size and count, and scans or rejects disallowed files. Client checks are only for UX.
</details>

### Bullet 3: "Built a suite of reusable UI components including sidebars, header controls, tooltips, and error modals."

**30. Why plain CSS? Organisation?**
<details><summary>Answer</summary>

It was the project's existing stack. I organised it per component with [BEM / CSS Modules] and CSS variables for colours, spacing and themes, so it stays consistent without a framework.
</details>

**31. Sidebar design?**
<details><summary>Answer</summary>

A conversation list with new-chat, search and [rename/delete] actions. It collapses on desktop and becomes an overlay drawer on mobile, highlights the active conversation, and is keyboard accessible with `aria-expanded`.
</details>

**32. Header controls?**
<details><summary>Answer</summary>

[Real: model selector, conversation title, share/export, settings, user menu, theme toggle.]
</details>

**33. Tooltips: positioning and a11y?**
<details><summary>Answer</summary>

Shown on hover **and** focus, with `role="tooltip"` and `aria-describedby` on the trigger, closed with Esc, and positioned to stay inside the viewport (flip when there's no space), rendered in a portal.
</details>

**34. Error modal: which errors, how triggered?**
<details><summary>Answer</summary>

Blocking errors such as session expiry, server failure, unsupported uploads and rate limits. Triggered globally through an error context/store that API layers dispatch to, with one modal instance at the app root.
</details>

**35. Error boundaries?**
<details><summary>Answer</summary>

Yes [if true]. One at the root plus ones around risky widgets (previews, Markdown rendering), so a render crash shows a fallback instead of a blank screen.
</details>

**36. Accessible modal?**
<details><summary>Answer</summary>

A portal, `role="dialog"` + `aria-modal` + `aria-labelledby`, focus moved in on open, a focus trap, Esc to close, scroll lock, and focus returned to the trigger on close.
</details>

**37. Keeping components reusable?**
<details><summary>Answer</summary>

Small prop APIs, composition through `children`, `className` and `...rest` forwarding, no data fetching inside UI components, and consistent tokens via CSS variables.
</details>

---

## 5. Internal Team Social Platform (Oct 2024 – Mar 2025)

### Bullet: "Built the frontend for an internal social app where team members create posts, react and discuss in threaded comments."

**1. Tech stack?**
<details><summary>Answer</summary>

**[Have this ready: e.g. React, Redux Toolkit / TanStack Query, Axios, MUI/CSS, Jest + RTL.]**
</details>

**2. Main features and screens?**
<details><summary>Answer</summary>

Feed, post composer, post detail with threaded comments, reactions, user profile, [notifications, search, mentions].
</details>

**3. Post creation?**
<details><summary>Answer</summary>

[Real.] A composer with [rich text / Markdown], image attachments with previews, @mention autocomplete [if built], validation, and optimistic insertion into the feed.
</details>

**4. Feed: pagination or infinite scroll?**
<details><summary>Answer</summary>

[Real.] Infinite scroll with an IntersectionObserver sentinel and cursor/offset pagination, with skeleton loaders while fetching.
</details>

**5. Reactions with optimistic updates?**
<details><summary>Answer</summary>

Toggle the count and state in the UI immediately, send the request, and on failure roll back to the previous state and show a toast.
</details>

**6. Spam clicks?**
<details><summary>Answer</summary>

Debounce the API call or disable the button while a request is in flight. The final state is what's sent, and the server is idempotent (set, not toggle).
</details>

**7. Comment model?**
<details><summary>Answer</summary>

Flat list with `parentId`. It's simple to add, edit and delete, and the tree is only a view built on the client.
</details>

**8. Build a tree from a flat list (code).**
<details><summary>Answer</summary>

Create a Map of id → `{...comment, replies: []}`, then loop: if `parentId`, push to the parent's replies, else push to roots. O(n). Code is in [04 § 5](04-Project-Deep-Dives.md#5-internal-team-social-platform-oct-2024--mar-2025).
</details>

**9. Rendering recursively?**
<details><summary>Answer</summary>

A `CommentNode` renders the comment, then maps its `replies` to `<CommentNode depth={depth + 1} />`, with indentation based on depth. Memoise nodes for large threads.
</details>

**10. Deep nesting on mobile?**
<details><summary>Answer</summary>

Cap the visual indent at about 3–4 levels, then show "Continue thread →" to open the sub-thread. Collapse long threads behind "View N replies".
</details>

**11. Comments with the post or lazily?**
<details><summary>Answer</summary>

[Real.] The feed shows counts and the top comments, and the full thread loads lazily when expanded, which keeps the feed payload small.
</details>

**12. Real-time updates?**
<details><summary>Answer</summary>

[Real: polling / WebSocket.] Show a "New posts" banner instead of inserting them, so the user's scroll position doesn't jump.
</details>

**13. State management, normalised?**
<details><summary>Answer</summary>

Posts and comments stored by ID (`{ byId, allIds }`), so a reaction update changes one entity and every view of it updates. [Redux / TanStack Query cache.]
</details>

**14. Edit/delete and permissions?**
<details><summary>Answer</summary>

Only the author (or an admin) sees edit and delete, and the server enforces it. Deleted comments that have replies show "[deleted]" so the thread structure stays intact.
</details>

**15. Testing the feed and comments?**
<details><summary>Answer</summary>

Unit tests for tree building, integration tests with RTL + mocked API for posting, reacting (including rollback on error) and replying, and an IntersectionObserver mock for infinite scroll.
</details>

**16. Design a feed at scale?**
<details><summary>Answer</summary>

Cursor pagination, virtualised list, lazy media, normalised client cache, optimistic updates, a new-posts banner via polling/SSE, and per-section error handling. See [09-System-Design § Feed](../09-Frontend-System-Design.md#4-design-infinite-scrolling-news-feed-like-a-social-feed).
</details>

---

## 6. Cloud-Based RFP & Process Collaboration (Oct 2023 – Sep 2024) · AWS • ReactJS • jQuery • Jest • JIRA

### Bullet 1: "Integrated AWS QuickSight dashboards and rewrote unit tests and schemas to support real-time analytics."

**1. What is an RFP platform?**
<details><summary>Answer</summary>

RFP means Request for Proposal. Organisations create RFPs, collaborate on requirements and process steps, collect vendor responses and evaluate them, with analytics on the process status. [Adjust.]
</details>

**2. What is QuickSight?**
<details><summary>Answer</summary>

AWS's managed business intelligence service for building dashboards and visualisations, which can be embedded in web apps.
</details>

**3. Embedding in React?**
<details><summary>Answer</summary>

The backend returns an embed URL, and the frontend uses `amazon-quicksight-embedding-sdk` (`createEmbeddingContext` → `embedDashboard({ url, container })`) inside a component with a ref container.
</details>

**4. Why generate the embed URL on the backend?**
<details><summary>Answer</summary>

It needs AWS credentials (IAM) to call `GenerateEmbedUrlForRegisteredUser`/`AnonymousUser`. Credentials must never reach the browser.
</details>

**5. Security?**
<details><summary>Answer</summary>

IAM least privilege on the backend, row-level security so users see only their own data, short-lived single-use URLs, and our domain allow-listed in QuickSight.
</details>

**6. Passing filters?**
<details><summary>Answer</summary>

Dashboard parameters passed at embed time and updated later with `setParameters` when the app's filters change.
</details>

**7. URL expiry?**
<details><summary>Answer</summary>

URLs are short-lived and single-use, so I fetch a fresh one on every mount and on an expiry/error event. Never cached.
</details>

**8. Data source?**
<details><summary>Answer</summary>

[Real: S3 + Athena / RDS / Redshift] as QuickSight datasets.
</details>

**9. How real-time is it?**
<details><summary>Answer</summary>

Be precise: with **SPICE**, data is imported and refreshed on a schedule (near real time). **Direct query** hits the source live. "We used [which], so the data was [live / refreshed every X]."
</details>

**10. Which schemas did you rewrite, and why?**
<details><summary>Answer</summary>

[Real.] The [JSON schemas for config/data validation] changed when we added the analytics data structures, so I updated them to match the new fields and formats.
</details>

**11. Why rewrite unit tests? What was tested?**
<details><summary>Answer</summary>

The data shapes and component behaviour changed, so the old tests were outdated. I rewrote them for the new schemas, the dashboard integration (SDK called with the right URL and parameters) and the error states.
</details>

**12. Testing a component with a third-party dashboard?**
<details><summary>Answer</summary>

Mock the embedding SDK module with `jest.mock` and the embed-URL service, then assert the SDK was called with the right container, URL and parameters, and that the loading and error states render.
</details>

### Bullet 2: "Loaded JSON configuration files from S3 dynamically and replaced Tether with a custom dropdown for inline editing in data tables."

**13. What did the configs control?**
<details><summary>Answer</summary>

[Real.] Table columns, field types, editable flags, dropdown options, labels and per-client settings.
</details>

**14. Why S3 instead of code?**
<details><summary>Answer</summary>

Configuration can change without a code deploy, and it can be per client or per process. Business teams can update the setup by uploading new JSON.
</details>

**15. How did you fetch it?**
<details><summary>Answer</summary>

[Real: CloudFront URL / public-read bucket / presigned URL from the backend], fetched at runtime by client or environment.
</details>

**16. CORS on S3?**
<details><summary>Answer</summary>

Added a bucket CORS configuration allowing our origins and GET. Without it, the browser blocks the fetch.
</details>

**17. Caching and propagating changes?**
<details><summary>Answer</summary>

Cache the config in memory for the session [and HTTP Cache-Control / a versioned filename]. Changes appear on the next load, or after CloudFront invalidation if it's cached at the edge.
</details>

**18. Missing or invalid config?**
<details><summary>Answer</summary>

Validate the shape (schema check) before use. If it's invalid or missing, fall back to a default config or show a clear error state instead of crashing, and log it.
</details>

**19. Rendering from config?**
<details><summary>Answer</summary>

Map `config.columns` to table columns. Each column's `type` selects the cell renderer and editor (text, select, date), and `editable` controls inline editing.
</details>

**20. What is Tether? Why replace it?**
<details><summary>Answer</summary>

A library that positions floating elements (dropdowns, tooltips) relative to an anchor. It was unmaintained, buggy inside scrollable tables and sticky headers, and part of the old jQuery-era code.
</details>

**21. jQuery in React: problems?**
<details><summary>Answer</summary>

Legacy code was being migrated gradually. Both libraries manipulating the same DOM causes bugs, because React doesn't know about jQuery's changes. I isolated jQuery in `useEffect` + a ref with cleanup, and replaced pieces like Tether.
</details>

**22. Building the custom dropdown?**
<details><summary>Answer</summary>

A React component with an option list, selection and keyboard handling, rendered in a portal and positioned relative to the cell.
</details>

**23. Positioning in a scrollable table?**
<details><summary>Answer</summary>

Use the cell's `getBoundingClientRect()` to set `position: fixed` coordinates for the portal dropdown, recalculated on scroll (capture phase) and resize.
</details>

**24. Scroll, resize, flipping?**
<details><summary>Answer</summary>

Recalculate on scroll and resize (throttled with rAF). If the space below is smaller than the dropdown's height, open it above. Close it if the anchor scrolls out of view.
</details>

**25. Why a portal?**
<details><summary>Answer</summary>

So it isn't clipped by the table's `overflow: hidden/auto` or trapped under stacking contexts.
</details>

**26. Inline editing flow?**
<details><summary>Answer</summary>

Click (or Enter) on an editable cell switches it to the editor from the config. Enter or blur saves, Esc cancels, and only one cell edits at a time.
</details>

**27. Validation and failed saves?**
<details><summary>Answer</summary>

Validate before saving and show an inline error. Update optimistically, and on API failure restore the old value and show an error.
</details>

**28. Keyboard accessibility?**
<details><summary>Answer</summary>

Arrow keys move through options, Enter selects, Esc closes, and focus returns to the cell. Uses `role="listbox"`/`option` with `aria-activedescendant` or `aria-selected`.
</details>

**29. Floating UI/Popper today?**
<details><summary>Answer</summary>

Yes. Floating UI handles flipping, shifting, collision detection and scroll containers robustly and is small. A custom implementation made sense then to remove the legacy dependency with minimal scope.
</details>

**30. Lessons from your first project?**
<details><summary>Answer</summary>

How enterprise codebases are organised, the value of tests when changing legacy code, working with AWS services, communicating with clients, and replacing legacy pieces incrementally instead of rewriting.
</details>
