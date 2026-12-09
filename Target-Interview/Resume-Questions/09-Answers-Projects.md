# 09 · ANSWERS: Project Deep Dives

> Answers to [04-Project-Deep-Dives](04-Project-Deep-Dives.md). Code is already in that file; these are the **spoken answers**.
> ⚠️ Project specifics (team size, exact flows, where data is stored) are only known to you. Every `[bracket]` must be replaced with the truth. The technical explanations are accurate general answers you can rely on.

---

## Generic Answers (any project)

**What would you do differently now?** (good default)
> "Use TanStack Query or RTK Query for server state from day one, TypeScript and Storybook from the start, a few Playwright E2E tests for critical flows, and runtime config instead of build-time env so one build can be promoted through every environment."

**How did you test it?**
> "Unit and integration tests with Jest and RTL for components, hooks and reducers, with mocked APIs; Storybook for visual review; manual QA on staging; and accessibility checks with axe."

---

## 1. AI-Powered Workbook App Builder (Kiro)

**1. What is a "workbook"? What does the generated app look like?**
> "Clients run business processes in complex Excel workbooks: multiple sheets, formulas, lookups and manual approval steps. The template reads a workbook and generates a web app with login, role-based access, data entry screens per sheet, calculations moved into proper business logic, dashboards, and an audit trail. [Adjust to the real output.]"

**2. What is Kiro? How is it different from Copilot/Cursor/Claude Code?**
> "Kiro is AWS's agentic IDE. What makes it different is **spec-driven development**: instead of prompting ad hoc, you go from requirements to a design document to a task list, and the agent implements the tasks. It also has **steering files** for persistent project rules, **hooks** that trigger agents on events like file saves, MCP support, and sub-agents. Copilot is mostly inline completion and chat. Kiro is built for structured, multi-step generation, which suited a repeatable template."

**3. What sub-agents did you write?**
> "[Describe your real ones.] Example structure: a **workbook analyser** that extracts sheets, columns, formulas and relationships into a structured spec; a **data model agent** that generates the schema and types; an **API agent** that generates CRUD endpoints and business logic from the formulas; a **UI agent** that generates screens and forms using our component library; a **test agent**; and a **review agent** that checks the output against our conventions. Each has one narrow responsibility and its own instructions, which keeps the output consistent."

**4. What configuration files?**
> "Steering files that encode our stack, folder structure, naming, auth pattern and 'never do X' rules; spec templates; sub-agent definitions; hook configs; and [MCP server config if used]. They make every generated app follow the same architecture."

**5. Getting consistent output / handling hallucinations?**
> "Narrow agents with explicit inputs and outputs, concrete examples in the steering files, structured specs instead of free text, and automated gates: type-check, lint and tests must pass. There are human review checkpoints after the spec and before merge. When an agent produced something wrong, I fixed the instructions rather than just the output, so the same mistake didn't recur."

**6. How did you measure 60%?**
> "[Use your real method.] Example: 'A comparable workbook app previously took about [N] person-days manually. With the template it took about [M] days including review and fixes, roughly a 60% reduction. We saw a similar ratio across [N] workbooks.' If it was an estimate: 'It's based on comparing estimates against actuals on similar workbooks, so it's approximate, but consistent.'"

**7. What is the change management module?**
> "[Describe the real design.] Typically: every change to business data is tracked (who changed what, old vs new value, when). Changes can require approval, moving through states like Draft → Submitted → Approved/Rejected, with approvers determined by role. There's a full audit history per record, and in some cases changes can be reverted. In regulated or financial contexts that traceability is essential."

**8. How is auth/RBAC done in generated apps?**
> "[Real answer, e.g. Keycloak/JWT.] Authentication through [Keycloak/OIDC], roles mapped from the token, a permission matrix (role × module × action) enforced on the backend, and the UI hides or disables actions the user can't perform."

**9. Generated stack?** → "[e.g. React + TypeScript + MUI frontend, Node/Python backend, PostgreSQL]."

**10. Validating AI-generated code?**
> "The same as human code: it must pass types, lint and tests, and it goes through code review. I review generated code especially carefully for security (auth checks, input validation) and edge cases."

**11. Complex Excel formulas?**
> "Business-critical calculations go to the **backend**, so there's a single source of truth and nobody can tamper with them from the client. Simple display calculations can stay on the frontend. The analyser agent maps formulas into documented functions with tests that compare results against the original workbook values."

**12. Data security with AI?**
> "We use [company-approved tools/accounts]. We avoid sending real client data. We work with structure and sample or anonymised data, and secrets never go into prompts or steering files."

**13. Limitations?**
> "Very unusual workbooks (macros/VBA, circular references, heavily manual processes) still need significant human work. The template accelerates the 70–80% that's standard; it doesn't replace engineering judgment."

---

## 2. Secret Santa Gaming Platform (Next.js, personal)

**1. What does it do? User flow?**
> "[Adjust.] Companies or groups create a Secret Santa game. A creator sets up the event (budget, date, rules), invites participants, and the system draws names. Each participant sees only who they're gifting, can chat anonymously with their recipient, and there's a reveal at the end. Admins manage the platform, creators manage their games, and companies manage events for their employees."

**2. Why Next.js? Rendering choices?**
> "Next.js gave me routing, layouts, server logic and a fast landing page in one framework. The landing page is static/SSG for speed and SEO. Consoles and game screens are dynamic and authenticated, using Server Components for data with client components for interactive parts. Chat is fully client-side and real-time."

**3. Role-based consoles?**
> "Separate route groups with their own layouts for admin, creator and company. Next.js middleware checks the session and role before the request reaches those routes and redirects unauthorised users. The server-side handlers check the role again, because middleware is a convenience, not the only security layer."

**4. Draw algorithm / no self-match / exclusions?**
> "Shuffle the participants with Fisher–Yates, then each person gives to the next person in the shuffled list, and the last gives to the first. That forms one cycle, so nobody can draw themselves, and the draw is uniformly random over single-cycle arrangements. For exclusions like couples, I validate the result and reshuffle if it breaks a rule (fine for small groups), or use backtracking for heavily constrained groups. The draw runs **on the server** and results are stored server-side, so nobody can inspect or manipulate it from the browser."

**5. Anonymity in chat?**
> "The server knows the giver–receiver mapping. The client only ever receives a pseudonym like 'Your Secret Santa' for the giver, never their user ID. Messages are sent to a conversation ID, and the server enforces who can read it. Nothing in the client payload reveals identity until the reveal phase."

**6. Chat implementation?** → "[Real: WebSocket / Pusher / Supabase Realtime / Firebase / polling.] Messages appear optimistically, then are confirmed by the server. Auto-scroll, unread indicators."

**7. Backend / DB / auth: who did what?**
> "I built most of the frontend: landing page, game screens, chat UI and the three consoles. [Name who built the backend or which BaaS was used, plus what you contributed there.]"

**8. Deployment / SEO?** → "[Vercel?] Landing page metadata via the Metadata API, Open Graph images for sharing, fully static landing page."

**9. Tailwind at scale?**
> "Design tokens in the Tailwind config, a `cn()` helper with `tailwind-merge`, and reusable UI components [shadcn/ui?] so the class lists don't repeat across pages."

**10. Company console / multi-tenancy?**
> "Each company is a tenant. Every record carries a `companyId`, and every query is scoped by the logged-in user's company on the server, so one company can never see another's data."

**11. AI usage?** → be honest: "I used [Claude/Kiro] for scaffolding and boilerplate, and I designed the architecture and reviewed or rewrote the code myself."

**12. Live? Link?** → "[Yes/No + link / repo]."

---

## 3. Enterprise Procurement & Financial Upgrade ⭐

### 3a. Restructure with TS, MUI, Storybook

**1. What was wrong with the old codebase?**
> "[Adjust.] Plain JavaScript with no types, so API shape changes broke things at runtime. Components were duplicated with slightly different styles, the folder structure was by file type rather than feature, there was no component documentation, and onboarding was slow."

**2. Restructuring without stopping delivery?**
> "Incrementally, using the strangler approach. New code went into the new structure in TypeScript using the new components. Old modules were migrated when we touched them for features or fixes. TypeScript ran with `allowJs`, so both coexisted. There was no freeze and no big-bang rewrite."

**3. New folder structure?**
> "Feature-based: `features/<module>/{components,hooks,api,types}` with a public `index.ts`, a `shared/` folder for the component library, hooks, utilities and the HTTP client, and `app/` for providers, routing and the store."

**4. JS → TS migration?** → see [07-Answers-Skills](07-Answers-Skills.md#typescript).

**5. MUI theme / tokens?**
> "One `createTheme` with our palette, typography, spacing and shape, plus component default props and style overrides, so every MUI component matches the design without per-component styling. Wrapper components sit on top for our common patterns."

**6. What did Storybook add? Who uses it?**
> "Developers use it to find and reuse existing components instead of rebuilding them. QA and designers review components and their states in isolation before integration. It also catches accessibility issues per component through the a11y addon."

**7. Team buy-in?**
> "I didn't push it as a big proposal. I migrated one module as a proof, showed the before and after (types catching bugs, reusable components, documented stories), wrote a short guide, and helped others with their first migrated files."

**8. Measurable improvement?** → "[e.g. new screens built in X days instead of Y, fewer UI bugs reported, faster onboarding.]"

### 3b. Keycloak SSO

**1. What is Keycloak/SSO?** → in the question file.

**2. Login flow?** → the flow diagram in the question file. Say it in one breath:
> "The app initialises keycloak-js before rendering. If there's no session, the user is redirected to Keycloak's login page. After authentication, Keycloak redirects back with an authorisation code, which keycloak-js exchanges, using the PKCE verifier, for an access token, a refresh token and an ID token. The app then renders, the Axios interceptor attaches the access token, and the backend validates the JWT signature against Keycloak's public keys and checks roles."

**3. Realm vs client vs roles vs groups?**
> "A **realm** is an isolated tenant with its own users, roles and settings (often one per environment or organisation). A **client** is an application registered in the realm (our React app is a public client with PKCE; the backend API is a separate client). **Realm roles** apply across all clients. **Client roles** are specific to one app. **Groups** bundle users and assign roles to all members, e.g. a 'Finance Approvers' group."

**4. Token refresh?**
> "Before each API call, the request interceptor calls `keycloak.updateToken(30)`, which refreshes only if the token expires within 30 seconds. I also handle `onTokenExpired`. If the refresh fails because the session ended, I redirect to login. Long forms don't lose work, because the token refreshes silently in the background."

**5. Token storage?**
> "keycloak-js keeps the tokens in memory, not in localStorage, which reduces exposure to XSS. On a page reload, the session is restored by checking the Keycloak SSO session (`check-sso` / redirect) rather than reading stored tokens."

**6. Custom auth flows?** → **only you know this.** Possible real items to describe:
> "[e.g.] 'Role-based post-login redirection, so approvers land on the approvals dashboard and requesters on their requests; handling users with no assigned role by sending them to an access-request page; a custom-themed login page; forced password update on first login; and session timeout warnings before logout.'"

**7. Logout / single logout?**
> "`keycloak.logout({ redirectUri })` ends the Keycloak SSO session, so the user is logged out of every app sharing that session, not just ours. Before that I clear the Redux store and cached data. If one app logs out, the others detect the expired session on their next token refresh and redirect to login."

**8. Role-based UI?**
> "I read roles from the parsed token (realm roles and `resource_access[clientId].roles`) into a `usePermissions` hook. Routes are wrapped in a `RequireRole` guard, menu items are filtered by role, and action buttons are hidden or disabled. The backend enforces the same roles on every endpoint, because the UI checks are only for user experience."

**9–10. Multi-env configs; build-time vs runtime?**
> "Each environment has its own Keycloak URL, realm and client ID, plus its own API URL. [Real: we used `.env.dev`/`.env.staging`/`.env.prod` with `vite build --mode <env>` / we loaded a `config.json` at runtime.] Build-time is simple, but you need a separate build per environment. Runtime config means you build once and promote the same artifact, which is safer because what you tested is exactly what you deploy."

**11. Problems hit?** (pick the real ones)
> "Double initialisation in React StrictMode, fixed by initialising outside the component tree or guarding with a ref. Redirect loops from mismatched redirect URIs in the client config. CORS errors until we configured Web Origins. Silent SSO iframes blocked by third-party cookie restrictions in some browsers, so we fell back to a redirect-based check."

**12. Why Code + PKCE, not Implicit?**
> "The Implicit flow returns tokens in the URL fragment, where they can leak through history, logs or referrers, and it can't safely use refresh tokens. It's deprecated. The Authorization Code flow returns a one-time code. PKCE proves the same app that started the login is the one exchanging the code, so an intercepted code is useless without the verifier, even for public clients with no secret."

**13. XSS protection for tokens?**
> "Tokens are kept in memory, not localStorage. React's default escaping, no unsanitised `dangerouslySetInnerHTML`, a Content Security Policy, short-lived access tokens, and dependency audits."

### 3c. PDF viewer & infinite-scroll dropdown

**PDF 1. Which library, why?**
> "[e.g. react-pdf, built on Mozilla's PDF.js.] It's widely used and renders pages to canvas with a text layer, so text is selectable and searchable, and it gives control over page rendering and zoom."

**PDF 2. Large PDFs?**
> "Render pages lazily as they scroll into view, not all at once. PDF.js parses in a web worker so the UI thread stays responsive, and I show page placeholders with the correct dimensions."

**PDF 3. Features?** → "[What you built: zoom in/out, fit to width, page navigation, search, download, print.]"

**PDF 4. Loading securely?**
> "Fetch the PDF through our authenticated API (the token is attached by the interceptor) as a blob, then create an object URL to pass to the viewer, and revoke it when the viewer closes. No public file URLs."

**PDF 5. Worker config?**
> "PDF.js needs its worker file. I set `pdfjs.GlobalWorkerOptions.workerSrc` to the bundled worker URL (`new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url)`), and the worker version must match the library version, otherwise it errors."

**Dropdown 1. Why needed?**
> "Fields like vendor or item code had thousands of records. Loading them all made the dropdown slow and the page heavy, and MUI's client-side filtering lagged."

**Dropdown 2. How does it work?**
> "The user types, and the input is debounced by 300ms. We call the API with the search term plus page and limit, show the first page, and when the user scrolls near the bottom of the list we fetch the next page and append it. A new search resets the list. Filtering happens on the server."

**Dropdown 3. Detecting scroll end?**
> "An `onScroll` handler on the listbox checks `scrollTop + clientHeight >= scrollHeight - threshold`. The alternative is an IntersectionObserver on a sentinel element as the last option."

**Dropdown 4. New search while loading?**
> "Abort the in-flight request with AbortController, reset the options and page to 1, and ignore late responses. This prevents results from an older search appearing under a newer query."

**Dropdown 5. Offset or cursor?** → "[Real.] Offset with page and limit, because the backend supported it and the lists were fairly stable. Cursor would be better if records were inserted frequently."

**Dropdown 6. MUI Autocomplete?**
> "Yes. Autocomplete with `filterOptions={(x) => x}` to disable client filtering, the `loading` prop, `onInputChange` for the search term, and a scroll handler on the listbox. [Adjust if custom.]"

**Dropdown 7. Accessibility?**
> "MUI Autocomplete implements the ARIA combobox pattern: keyboard up/down, Enter, Esc and screen-reader announcements. I added a loading indicator with `aria-busy`, and a 'No results' message."

**Dropdown 8. Virtualisation?**
> "If users scroll through hundreds of loaded options, the DOM grows, so you can plug `react-window` into the listbox. For our usage pagination plus search was enough, [or: we added it]."

### 3d. Feature flags

**1. Why needed?**
> "Several modules were developed in parallel, but they reached production readiness at different times. We needed to merge code continuously, show modules in staging for testing, and keep them hidden in production until sign-off, without maintaining long-lived branches."

**2. Where are flags stored?** → **only you know.** Pick the real one:
> "[Per-environment config file (e.g. `flags.staging.json` / env variables) / JSON on S3 / a backend endpoint returning flags for the environment and user.]"

**3. Static or dynamic?**
> "[If env-based] Build-time per environment: simple and safe, but changing a flag needs a rebuild. [If runtime JSON/API] Runtime: flags load at startup, so we can toggle a module without redeploying."

**4. How are flags consumed?**
> "A `FeatureFlagProvider` loads the flags once at startup. A typed `useFeatureFlag('invoiceModule')` hook and a `<Feature flag='...'>` component are used in three places: the navigation config (hide menu items), route definitions (disabled routes aren't registered, so the URL 404s), and inside components for smaller features."

**5. Flags vs roles?**
> "They're two separate checks combined. Flags decide whether a module exists in this environment. Roles decide whether this user can use it. A menu item shows only if the flag is on AND the user has the required role."

**6. What makes it scalable?**
> "One central, typed list of flag keys (TypeScript catches typos), one hook used everywhere, and configuration per environment. A new module just adds a key and wraps its route and nav item. Combined with lazy loading, a disabled module's code isn't even downloaded."

**7. Cleaning up old flags?**
> "Once a module is live and stable everywhere, we remove the flag and the dead branch in a follow-up ticket. Old flags are tech debt and confusing dead code."

**8. Flags vs branching?**
> "Long-lived feature branches cause painful merges and drift. Flags allow trunk-based development: merge small changes continuously, and **decouple deploying code from releasing a feature**. They also act as a kill switch if something goes wrong in production."

**9. Vendor tools?**
> "LaunchDarkly, Unleash or Flagsmith add a dashboard, per-user targeting, percentage rollouts, A/B testing and audit logs. For our needs (module on or off per environment) a simple in-house solution was enough and free. If we needed gradual rollouts or per-client targeting, I'd consider Unleash (open source) or LaunchDarkly."

**10. Security?**
> "A hidden module isn't a secure module. Anyone can tweak the client. The backend must also reject requests to disabled or unauthorised modules."

---

## 4. Multimodal LLM Knowledge Platform

**1. What did it do?**
> "[Adjust.] An internal knowledge assistant: users ask questions by typing, uploading images, recording voice or sharing video and documents, and the LLM answers using the organisation's knowledge base. I built the whole conversational frontend."

**2. End-to-end chat flow?**
> "The user composes a message with optional attachments. Attachments upload first and return file IDs. Then the message is sent with the conversation ID and file IDs. The assistant response streams back and renders as Markdown. Each message has an ID and a parent ID for threading, so follow-ups and branches stay organised."

**3. Streaming?** → code in the question file. "A `fetch` with a `ReadableStream` reader and a TextDecoder, appending each chunk to the last assistant message. A Stop button calls `abort()`."

**4. Voice input?**
> "`getUserMedia({ audio: true })` asks for microphone permission. `MediaRecorder` records chunks, and on stop I combine them into a Blob, show a playback preview, and upload it. The UI shows recording state, a timer and a cancel button, and if permission is denied I show clear instructions. I stop the media tracks after recording so the microphone indicator turns off."

**5. Video?** → "[File upload and/or webcam recording via MediaRecorder with video.] Size and type validation, a thumbnail or preview with the `<video>` tag, and upload progress."

**6. Image zoom?**
> "CSS `transform: scale()` controlled by zoom buttons or the mouse wheel, with panning by dragging (`translate`). [Or a library.] It opens in a modal lightbox with keyboard support."

**7. Markdown & XSS?**
> "react-markdown with remark-gfm for tables and lists, plus syntax highlighting for code blocks. react-markdown builds React elements and doesn't render raw HTML by default, so injected `<script>` tags are just text. If HTML had to be supported, I'd add rehype-sanitize. That matters because LLM output and user files are untrusted."

**8. Threading data model?**
> "Messages are stored flat with `{ id, parentId, role, content, attachments, createdAt }`. The UI either builds a tree for branching threads or follows the active path from root to leaf. Flat storage keeps updates simple."

**9. Upload/preview architecture?**
> "One generic upload component handles selection, drag-and-drop, validation and progress, and the strategy pattern picks the preview renderer by type from a map: image, video, audio, Markdown, with a generic file fallback. Adding a new type just means adding one component to the map."

**10. Large files / slow networks?** → "Progress bars, cancel, retry, client-side size limits, [chunked/presigned uploads if used]."

**11. Why plain CSS? Organisation?**
> "That was the existing project's stack. I organised styles per component with BEM naming [or CSS Modules] and CSS variables for colours and spacing, so theming stayed consistent without a framework."

**12. Error modals?**
> "A reusable error modal for blocking failures: LLM timeouts, rate limiting (429, with a 'try again in a moment' message), server errors, and unsupported files. Non-blocking errors show inline on the specific message or file with a retry option. An error boundary protects against render crashes."

**13. Long conversations?** → "Paginate the history, virtualise the list, memoise bubbles."

**14. Stop/regenerate?** → "Stop calls AbortController on the stream. Regenerate re-sends the previous user message and creates a sibling response."

**15. Memory leaks?**
> "Revoke object URLs when previews unmount, stop all MediaStream tracks after recording, abort streams on unmount, and remove event listeners in cleanups."

**16. Chat accessibility?**
> "The message list is an `aria-live='polite'` region so new answers are announced. Enter sends and Shift+Enter adds a newline. Buttons have labels (record, attach, stop), focus returns to the input after sending, and there's visible focus and keyboard access to every action."

---

## 5. Internal Team Social Platform

**1. Threaded comments model?**
> "The API returns comments flat with a `parentId`. On the client I build a tree in O(n) with a Map (code in the question file) and render it recursively. Flat storage makes adding, editing and deleting simple. The tree is just a view."

**2. Deep nesting on mobile?**
> "Cap the visual indent at about 3–4 levels. Deeper replies render at the max indent, or behind a 'Continue thread →' link that opens that sub-thread. Long threads collapse with a 'View N replies' button."

**3. Reactions / optimistic updates?**
> "Toggle the reaction in the UI immediately, send the request, and roll back with a toast if it fails. I debounce rapid toggles so spamming the button doesn't send many requests."

**4. Feed pagination; loading comments?**
> "[Real.] The feed is paginated with infinite scroll using an IntersectionObserver sentinel. Each post shows a comment count and the top comments. The full thread loads lazily when expanded, so the feed stays light."

**5. Real-time?** → "[Polling every N seconds / WebSocket.] Show a 'New posts' banner instead of inserting them, so the scroll position doesn't jump."

**6. Mentions / attachments?** → "[If built: @mention autocomplete querying users, image attachments with previews.]"

**7. State management?**
> "Posts and comments are normalised by ID, so updating a reaction on a post updates it everywhere it appears. [Redux/TanStack Query, whichever was used.]"

**8. Tech stack?** → "**[Have this ready: e.g. React, Redux Toolkit, Axios, MUI/CSS, Jest.]**"

---

## 6. Cloud-Based RFP & Process Collaboration

**1. What's the platform?**
> "RFP means Request for Proposal. Organisations create RFPs, collaborate on requirements and process steps, collect vendor responses and evaluate them. [Adjust.] Analytics dashboards show the process status."

**2. jQuery + React?**
> "It was a legacy app moving toward React gradually, so some jQuery widgets remained. The risk is that both libraries manipulate the same DOM. React doesn't know about jQuery's changes, so things can break on re-render. I isolated any remaining jQuery inside a `useEffect` with a ref and cleaned it up on unmount, and replaced the problematic pieces with React, like Tether."

**3. Tether replacement?**
> "Tether positioned dropdowns relative to table cells, but it was unmaintained, misbehaved inside scrollable tables and fixed headers, and depended on the old approach. I built a React dropdown rendered in a portal, positioned with `getBoundingClientRect()` of the cell, recalculated on scroll and resize, and flipped upward when there wasn't space below. It closes on outside click and Esc, and supports keyboard navigation. Today I'd use Floating UI for the positioning maths."

**4. Inline editing?**
> "Clicking a cell switches it into edit mode with the right editor (text, the custom dropdown, a date picker) based on the column config. Enter or blur saves, Esc cancels, and validation runs before saving. The update is optimistic with rollback on API failure, and only one cell edits at a time."

**5. JSON config from S3?**
> "The table columns, field types, options and labels were defined in JSON configs per [client/process], stored in S3. The app fetched the right config at runtime and rendered the table from it, so business users could change the configuration without a code deploy. I cached it, validated its shape before use, and fell back gracefully if it was missing or invalid."

**6. Rewrote tests and schemas?**
> "[Real.] When we added real-time analytics, the data structures changed, so the [JSON schemas used for validating config and data] were updated and the existing unit tests had to be rewritten to match the new shapes and the analytics behaviour."

**7. Data into QuickSight / how real-time?**
> "[Real.] QuickSight read from [Athena over S3 / RDS / Redshift]. With SPICE, data is imported and refreshed on a schedule (near real time, depending on the refresh interval). Direct query hits the source live. We used [which one]."

**8. Learnings from the first project?**
> "How enterprise codebases are organised, the value of tests when changing legacy code, working with AWS services, and communicating with clients. It's also where I learned to incrementally replace legacy pieces instead of rewriting everything."

---

## 7. Certifications & Education

**AWS CP: how applied?** → "S3 for runtime configs, QuickSight embedding with server-side embed URLs, understanding IAM least privilege when working with the backend team, and knowing the S3 + CloudFront hosting pattern."

**Course takeaway?** → "Next.js App Router and Server Components, which I applied in the Secret Santa project. From the React course, deeper patterns like Redux Toolkit and performance."

**Kiro / AI Dev Day takeaway?** → "Spec-driven development: making AI output predictable by giving it structured requirements and design first, which is exactly what made the workbook template reliable."

**Final year project / DSA?** → "[Your project.] Comfortable with arrays, hash maps, stacks/queues, trees and Big-O. I use them daily in frontend work: maps for O(1) lookups, trees for threaded comments, stacks for parsing."
