# 04 · Project Deep Dives

> ✅ **Answers:** [09-Answers-Projects.md](09-Answers-Projects.md)

For **every** project, expect these 8 generic questions first:
1. What was the project, and who were the users?
2. What was your role? Team size?
3. What was the tech stack, and why?
4. What was the architecture (component structure, state, API)?
5. What was the hardest problem, and how did you solve it?
6. What would you do differently now?
7. How did you test it?
8. What was the impact/result?

---

## 1. AI-Powered Workbook App Builder (Kiro • AI Agents), ongoing

> "Built a reusable Kiro template that turns any complex workbook into an authenticated, role-based web app. Reduced development time and effort by 60%. Owned the change management module and wrote most of the Kiro sub-agents and configuration files."

**Questions**
1. What is a "workbook" here? (Excel sheets with formulas, business logic, multiple tabs?) What does the generated app look like?
2. What is Kiro? How is it different from Copilot/Cursor/Claude Code?
3. What are **sub-agents**? What sub-agents did you write, and what did each do?
4. What are the configuration files: steering files, specs, hooks, MCP config?
5. How do you get consistent, reliable output from AI agents? How do you handle hallucinations?
6. **How did you measure 60%?** (Be ready with the baseline: e.g. a similar workbook took X days manually vs Y days with the template.)
7. What is the **change management module**? What does it do? (approval workflow? audit trail? version history of records?)
8. How is auth/role-based access implemented in the generated apps? (Keycloak? JWT? RBAC matrix?)
9. What's the generated stack? (React + TS + …?)
10. How do you validate and test AI-generated code? Who reviews it?
11. How do you handle complex Excel formulas: translate to backend logic or frontend?
12. Security: what data goes to the AI? Client confidentiality?
13. What are the limitations? When does the template fail?

**Answer framing**
- Template = conventions + steering docs (stack, folder structure, coding standards, auth pattern) + specialised sub-agents (e.g. workbook analyser → data model/schema generator → API generator → UI/page generator → test generator → reviewer) + reusable modules (auth, roles, change management).
- Reliability: narrow, single-purpose agents; explicit specs; templates/examples in context; human review checkpoints; tests and lint as automated gates.
- Change management (fill in your real design): tracks edits to records → who/what/when → approval states (Draft → Pending → Approved/Rejected) → audit log → role-based approve permissions.

---

## 2. Secret Santa Gaming Platform (Personal, Nov–Dec 2026): Next.js • React • TS • Tailwind

> "Built most of the frontend, including the landing page, game screens, chat, and admin, creator and company consoles."

**Questions**
1. What does the app do? Walk me through the user flow (create a game → invite → draw names → reveal → chat).
2. Why Next.js? App Router or Pages Router? Which pages are SSR/SSG/CSR?
3. How did you build **role-based consoles** (admin / creator / company)? How do you protect routes? (Next.js middleware + session/role check, layouts per role)
4. How does the **Secret Santa draw algorithm** work? How do you make sure nobody draws themselves? Exclusion rules (couples)?
   ```ts
   // Simple approach: shuffle, then each person gives to the next (a single cycle → no self-match)
   function draw(people: string[]) {
     const s = [...people];
     for (let i = s.length - 1; i > 0; i--) {             // Fisher–Yates shuffle
       const j = Math.floor(Math.random() * (i + 1));
       [s[i], s[j]] = [s[j], s[i]];
     }
     return s.map((giver, i) => ({ giver, receiver: s[(i + 1) % s.length] }));
   }
   // With exclusions: backtracking or retry until valid. The draw should run on the SERVER so users can't see or cheat.
   ```
5. How is **anonymity** preserved in chat? (the giver is anonymous to the receiver; the server maps identities and never exposes them to the client)
6. How did you implement **chat**: WebSockets, a service such as Pusher/Ably/Supabase Realtime, or polling?
7. Backend / DB / auth? Who built it? ("Built **most** of the frontend": who did the rest?)
8. Deployment? (Vercel?) SEO for the landing page?
9. How did you use Tailwind at scale? Component library (shadcn/ui)?
10. What's the "company console": multi-tenant? How is tenant data isolated?
11. Did you use AI tools to build it? How much? (Be honest.)
12. Any users? Is it live? Can you share the link or repo?

---

## 3. Enterprise Procurement & Financial Upgrade ⭐ (Sep 2025 – Present): React • TS • MUI • Keycloak • Storybook

**This is likely your strongest project. Expect the deepest questions here.**

### 3a. "Restructured the React codebase using TypeScript, MUI, and Storybook"
1. What was wrong with the old codebase? (plain JS, inconsistent UI, duplicate components, no structure?)
2. How did you restructure it without stopping feature delivery? (incremental, feature by feature, strangler approach)
3. What folder structure did you move to? → feature-based ([05](../05-Design-Principles-Component-Design.md))
4. How did you migrate JS → TS? (`allowJs`, typed API models first, then shared components, `strict` gradually)
5. How did you set up the MUI theme / design tokens?
6. What did Storybook add? Who uses it (devs, QA, designers)?
7. How did you get team buy-in?
8. What measurable improvement came from it? (fewer UI bugs, faster feature dev, onboarding)

### 3b. "Implemented Keycloak-based SSO, managing custom authentication flows and multi-environment build configurations" ⭐
1. What is Keycloak? What is SSO?
   > Keycloak: an open-source Identity and Access Management server (Red Hat) supporting OIDC, OAuth 2.0 and SAML. SSO: log in once, access multiple apps.
2. Explain the **login flow** step by step.
   ```
   1. User opens the app → keycloak.init({ onLoad: "login-required", pkceMethod: "S256" })
   2. Not logged in → redirect to the Keycloak login page (realm/client)
   3. User authenticates (password / MFA / identity provider)
   4. Keycloak redirects back with an authorization code
   5. keycloak-js exchanges code + PKCE verifier for tokens: access token (JWT), refresh token, ID token
   6. App renders; Axios attaches "Authorization: Bearer <access token>"
   7. Backend validates the JWT signature against Keycloak's public keys (JWKS) and checks roles
   ```
3. Realm vs client vs roles (realm roles vs client roles) vs groups?
4. **Token refresh**: how? (`keycloak.updateToken(30)` before requests, or `onTokenExpired` → `updateToken`)
   ```ts
   keycloak.onTokenExpired = () => keycloak.updateToken(30).catch(() => keycloak.login());
   http.interceptors.request.use(async (config) => {
     await keycloak.updateToken(30);           // refresh if expiring within 30s
     config.headers.Authorization = `Bearer ${keycloak.token}`;
     return config;
   });
   ```
5. **Where are tokens stored?** (keycloak-js keeps them in memory; silent SSO check via iframe / `check-sso` on reload)
6. What "**custom authentication flows**" did you build? (custom login theme? first-login flows? role-based redirects? forced password reset? MFA? identity provider brokering? custom post-login routing?) → **Know exactly what you did.**
7. **Logout**: how? Single logout across apps? (`keycloak.logout({ redirectUri })` ends the Keycloak session, clear app state)
8. How did you do **role-based access** in the UI? (`keycloak.hasRealmRole("approver")`, `tokenParsed.resource_access[client].roles`, `<RequireRole>` guard, hide menu items) and why the backend must enforce it too.
9. **Multi-environment build configs**: how? (separate `.env.dev/.env.staging/.env.prod` with `VITE_KEYCLOAK_URL`, `VITE_KEYCLOAK_REALM`, `VITE_KEYCLOAK_CLIENT_ID`; or runtime config loaded from `/config.json` so one build can be deployed to every environment)
10. Build-time vs runtime config: trade-offs?
   > Build-time: simple, but needs a rebuild per environment. Runtime (`config.json` fetched at startup): **build once, deploy anywhere**, better for Docker/CI promotion.
11. What problems did you hit? (redirect loops, CORS with Keycloak, token expiry during long forms, third-party cookies blocking silent SSO iframes, StrictMode double-init)
12. Why Authorization Code + PKCE and not Implicit flow?
13. How do you protect against XSS stealing tokens?

### 3c. "Integrated a PDF viewer library and built infinite-scroll searchable dropdowns"
**PDF viewer**
1. Which library? (react-pdf (PDF.js), PDF.js directly, @react-pdf-viewer) Why?
2. How do you handle large PDFs? (lazy page rendering, render only visible pages, web worker for PDF.js)
3. Zoom, page navigation, search inside the PDF, download, print?
4. How do you load PDFs securely? (blob from an authenticated API → `URL.createObjectURL`, revoke after use)
5. Worker configuration issues with bundlers? (setting `pdfjs.GlobalWorkerOptions.workerSrc`)

**Infinite-scroll searchable dropdown** ⭐ (likely to be asked to code)
1. Why was it needed? (thousands of vendors/items → can't load all at once)
2. How does it work? → server-side search + pagination + load more on scroll + debounce.
3. How did you detect scroll end? (`onScroll` on the listbox, or an IntersectionObserver sentinel)
4. How do you handle a new search while pages are loading? (reset the list, cancel stale requests)
5. Offset or cursor pagination?
6. Did you build it on MUI `Autocomplete`?
7. Accessibility: keyboard navigation, `aria-busy` while loading.
8. Would virtualisation help? (if thousands of items get loaded, yes: react-window inside the listbox)

```tsx
function InfiniteSearchSelect({ onSelect }: { onSelect: (v: Option) => void }) {
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  const [options, setOptions] = useState<Option[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  // reset when the search changes
  useEffect(() => { setOptions([]); setPage(1); setHasMore(true); }, [debounced]);

  useEffect(() => {
    if (!hasMore) return;
    const ctrl = new AbortController();
    setLoading(true);
    vendorService.search({ q: debounced, page, limit: 20 }, ctrl.signal)
      .then(({ items, total }) => {
        setOptions(prev => (page === 1 ? items : [...prev, ...items]));
        setHasMore(page * 20 < total);
      })
      .catch(e => { if (e.name !== "CanceledError") console.error(e); })
      .finally(() => setLoading(false));
    return () => ctrl.abort();
  }, [debounced, page, hasMore]);

  const onListScroll = (e: React.UIEvent<HTMLElement>) => {
    const el = e.currentTarget;
    if (!loading && hasMore && el.scrollTop + el.clientHeight >= el.scrollHeight - 40) setPage(p => p + 1);
  };

  return (
    <Autocomplete
      options={options}
      loading={loading}
      filterOptions={(x) => x}                      // filtering is done on the server
      onInputChange={(_, v) => setQuery(v)}
      onChange={(_, v) => v && onSelect(v)}
      getOptionLabel={(o) => o.label}
      slotProps={{ listbox: { onScroll: onListScroll } }}   // older MUI: ListboxProps
      renderInput={(params) => <TextField {...params} label="Vendor" />}
    />
  );
}
```
With TanStack Query you'd use `useInfiniteQuery({ queryKey: ["vendors", debounced], getNextPageParam })`, which is cleaner and caches each search.

### 3d. "Built a scalable feature-flagging system to dynamically manage module access across production and staging branches" ⭐
1. Why did you need feature flags? (release modules to staging before prod, hide unfinished work, per-client module access)
2. Where are flags stored? (env config per branch/environment? JSON on S3? backend API? database?) → **know your real answer**
3. Static (build-time) or dynamic (runtime)? Can you toggle without redeploying?
4. How are flags consumed in the UI? (Context/Redux + `useFeatureFlag` hook + `<Feature>` component + route guards)
5. How do flags interact with roles/permissions?
6. What makes it "scalable"? (central config, typed flag names, one hook everywhere, new modules register a key)
7. How do you clean up old flags? (tech debt)
8. Feature flags vs branching: why flags? (trunk-based development, decouple deploy from release)
9. Would you use a vendor? (LaunchDarkly, Unleash, Flagsmith, ConfigCat) Trade-offs?
10. Security: hiding a module in the UI isn't access control. The backend must check too.

```tsx
// flags.ts: typed keys
export type FlagKey = "procurementV2" | "invoiceModule" | "pdfViewer" | "budgetApprovals";

// Provider: load flags at startup (from API / S3 JSON / env)
const FlagContext = createContext<Record<FlagKey, boolean>>({} as any);
export function FeatureFlagProvider({ children }: { children: React.ReactNode }) {
  const [flags, setFlags] = useState<Record<FlagKey, boolean> | null>(null);
  useEffect(() => {
    fetch(`${import.meta.env.VITE_CONFIG_URL}/flags.${import.meta.env.MODE}.json`)
      .then(r => r.json()).then(setFlags);
  }, []);
  if (!flags) return <FullPageSpinner />;
  return <FlagContext.Provider value={flags}>{children}</FlagContext.Provider>;
}

export const useFeatureFlag = (key: FlagKey) => useContext(FlagContext)[key] ?? false;

export function Feature({ flag, children, fallback = null }: { flag: FlagKey; children: React.ReactNode; fallback?: React.ReactNode }) {
  return useFeatureFlag(flag) ? <>{children}</> : <>{fallback}</>;
}

// Usage: menu, routes, components
<Feature flag="invoiceModule"><SidebarItem to="/invoices" label="Invoices" /></Feature>
{useFeatureFlag("invoiceModule") && <Route path="/invoices" element={<InvoicesPage />} />}
```
Bonus: combine with **lazy loading** so disabled modules are never downloaded.

### 3e. Storybook-specific
- How many components/stories? Did you document variants, states, a11y?
- How do stories stay in sync with code? (CSF next to the component, CI builds Storybook)

---

## 4. Multimodal LLM Knowledge Platform (Apr–Sep 2025): ReactJS • CSS • HTML5

1. What did the platform do? Who were the users?
2. How does the chat UI work end to end (user sends → API → LLM → response rendered)?
3. Did responses **stream** (token by token)? How did you implement streaming? (SSE / `fetch` + `ReadableStream`)
   ```ts
   const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages }), signal });
   const reader = res.body!.getReader();
   const decoder = new TextDecoder();
   while (true) {
     const { done, value } = await reader.read();
     if (done) break;
     const chunk = decoder.decode(value, { stream: true });
     setMessages(prev => appendToLastAssistantMessage(prev, chunk));
   }
   ```
4. **Voice input**: how? (`MediaRecorder` API → audio blob → upload; or the Web Speech API for speech-to-text) Permissions handling?
   ```ts
   const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
   const recorder = new MediaRecorder(stream);
   const chunks: Blob[] = [];
   recorder.ondataavailable = (e) => chunks.push(e.data);
   recorder.onstop = () => upload(new Blob(chunks, { type: "audio/webm" }));
   recorder.start();
   ```
5. **Video input**: file upload or webcam recording? Size limits? Thumbnails?
6. **Image zoom**: how? (CSS `transform: scale()` + pan via mouse drag, wheel zoom, or a library)
7. **Markdown preview**: which library? (react-markdown + remark-gfm + syntax highlighting) **How do you prevent XSS?** (react-markdown doesn't render raw HTML by default; if HTML is enabled, sanitise with rehype-sanitize/DOMPurify)
8. **Message threading**: data model? (`{ id, parentId, role, content, attachments[] }`, a tree, rendered recursively or as flat with a parent reference)
9. **Upload/preview system**: one generic component or per type? (strategy pattern: a preview renderer map by MIME type)
   ```tsx
   const previewers: Record<string, React.FC<{ file: File }>> = {
     image: ImagePreview, video: VideoPreview, audio: AudioPreview, markdown: MarkdownPreview,
   };
   const Previewer = previewers[getKind(file)] ?? GenericFilePreview;
   ```
10. How did you handle large files and slow networks? (progress, chunked upload, cancel, retry)
11. Why plain CSS (no Tailwind/MUI)? How did you organise the CSS? (BEM / CSS Modules / variables)
12. **Error modals**: what errors? (upload failed, LLM timeout, rate limit 429, network offline) Did you use Error Boundaries?
13. How do you handle long conversations? (virtualisation, lazy-load history)
14. Was there a stop/regenerate button? (`AbortController.abort()` stops the stream)
15. Memory leaks from object URLs and media streams? (`URL.revokeObjectURL`, `track.stop()`)
16. Accessibility of a chat UI? (`aria-live`, keyboard send with Enter, Shift+Enter for a newline, focus management)

---

## 5. Internal Team Social Platform (Oct 2024 – Mar 2025)

> "Built the frontend for an internal social app where team members create posts, react and discuss in threaded comments."

1. How did you model **threaded (nested) comments**? Flat list with `parentId` or nested tree?
   ```ts
   // API returns flat: [{ id, parentId, text }] → build the tree on the client
   function buildTree(comments: Comment[]) {
     const map = new Map(comments.map(c => [c.id, { ...c, replies: [] as any[] }]));
     const roots: any[] = [];
     map.forEach(c => (c.parentId ? map.get(c.parentId)?.replies.push(c) : roots.push(c)));
     return roots;
   }
   // Render recursively
   const CommentNode = ({ c, depth = 0 }) => (
     <div style={{ marginLeft: depth * 16 }}>
       <p>{c.text}</p>
       {c.replies.map(r => <CommentNode key={r.id} c={r} depth={depth + 1} />)}
     </div>
   );
   ```
2. How deep can threads go? How do you handle very deep nesting on mobile? (cap the visual depth, "Continue thread →")
3. **Reactions**: how did you implement them? **Optimistic updates** with rollback?
   ```ts
   const toggleLike = async (postId) => {
     setPosts(p => p.map(x => x.id === postId ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x));
     try { await postService.toggleLike(postId); }
     catch { setPosts(p => p.map(x => x.id === postId ? { ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) } : x)); }
   };
   ```
4. Feed: pagination or infinite scroll? How did you load comments: all at once or lazily per post?
5. Real-time updates for new posts/comments? (polling / WebSocket)
6. Rich text/mentions (@user) in posts? Image attachments?
7. How did you manage state for posts, comments and reactions? (normalised by id)
8. Why does this bullet list no tech stack? → **Be ready to name it** (React + Redux/TanStack Query?).

→ Very similar to the "design a news feed" system design question: [09](../09-Frontend-System-Design.md#4-design-infinite-scrolling-news-feed-like-a-social-feed)

---

## 6. Cloud-Based RFP & Process Collaboration (Oct 2023 – Sep 2024): AWS • ReactJS • jQuery • Jest • JIRA

1. What's an RFP platform? What did users do in it?
2. **Why jQuery alongside React?** (legacy code, gradual migration) Problems mixing them?
   > jQuery manipulates the DOM directly; React owns its DOM via the virtual DOM. Both touching the same nodes → bugs. Isolate jQuery widgets in a `useEffect` with a `ref` and clean up on unmount, or replace them (which is what you did with Tether).
3. **What is Tether? Why replace it?** (Tether.js positions floating elements such as dropdowns/tooltips relative to an anchor. It was unmaintained, buggy inside scrollable tables, and jQuery-era.) What did you build instead? How did you handle positioning, overflow and scroll in a data table? (portal + `getBoundingClientRect`, reposition on scroll/resize, or Floating UI / Popper)
4. **Inline editing in data tables**: how? (cell switches to an input/dropdown on click, save on blur/Enter, cancel on Esc, optimistic update, validation)
5. **"Loaded JSON configuration files from S3 dynamically"**: what config? (table columns, form schemas, labels, per-client settings?) Why S3? How did you fetch it (public, CloudFront, presigned)? Caching? What if the config is invalid? (schema validation, e.g. Zod/JSON Schema)
6. **"Rewrote unit tests and schemas to support real-time analytics"**: what schemas? (JSON schemas for data/validation?) Why did tests need rewriting?
7. QuickSight: how did data get from the app into QuickSight? (Athena/S3/RDS datasets; SPICE refresh) How real-time is it?
8. This was your first project: what did you learn?

```tsx
// Config-driven table: columns come from S3 JSON
const { data: config } = useQuery({
  queryKey: ["tableConfig", clientId],
  queryFn: () => fetch(`${S3_CONFIG_URL}/${clientId}/rfp-table.json`).then(r => r.json()),
  staleTime: Infinity,
});
// config.columns = [{ key: "vendor", label: "Vendor", editable: true, type: "select", options: [...] }]
```

---

## 7. Certifications & Events Questions
- **AWS Cloud Practitioner**: shared responsibility model, IAM, S3, EC2, Lambda, CloudFront, regions/AZs, pricing. How have you applied it? (S3 configs, QuickSight, hosting)
- **React / Next.js courses**: what was the most useful thing you learned? Did you apply it?
- **Kiro course / AI Dev Day**: what is spec-driven development? What did you take away?

## 8. Education
- B.Tech CS, graduated May 2023: final year project? Favourite subjects? DSA basics (arrays, hash maps, stacks, trees, Big-O).
