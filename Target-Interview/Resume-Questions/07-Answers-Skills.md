# 07 · ANSWERS: Skills Section

> Answers to [02-Skills-Questions](02-Skills-Questions.md). Questions already answered inline there are not repeated. Concept-heavy JS/React answers are in the main files ([01](../01-JS-In-Depth.md), [02](../02-Closures-EventLoop-Engine-Async.md), [03](../03-React-Basics-Hooks.md)).

---

## JavaScript

**Q: Which ES6+ features do you use daily?**
> "Destructuring and default values for props, spread for immutable state updates, optional chaining and nullish coalescing for API data (`user?.address?.city ?? '-'`), template literals, arrow functions, `async/await` with `Promise.all` for parallel calls, ES modules, array methods like `map/filter/reduce/find`, and `Map`/`Set` when I need keyed lookups or uniqueness."

---

## TypeScript

**Q: Why did you move the procurement codebase to TypeScript? Benefits?**
> "The codebase was growing, with many modules and many developers, and we kept hitting runtime bugs like undefined properties and wrong API shapes. TypeScript gave us compile-time safety, autocomplete and self-documenting component props, and made refactoring much safer: rename a field and the compiler shows every place to fix. We typed the API models first, so mismatches with the backend surfaced immediately. Onboarding also got easier because types explain the code."

**Q: How do you type props, children, events, refs and useState?** (code in the question file). Say:
> "I define a `Props` type, extend native element props when wrapping HTML elements (`React.ButtonHTMLAttributes<HTMLButtonElement>`), use `React.ReactNode` for children, `React.ChangeEvent<HTMLInputElement>` for events, `useRef<HTMLDivElement>(null)` for DOM refs, and pass a generic to `useState` when the initial value doesn't show the full type, like `useState<User | null>(null)`."

**Q: Type narrowing?**
```ts
type Result = { status: "success"; data: User } | { status: "error"; error: string };   // discriminated union
function handle(r: Result) {
  if (r.status === "success") r.data.name;   // TS knows it's the success branch
  else r.error;
}
function isUser(x: unknown): x is User {      // custom type guard
  return typeof x === "object" && x !== null && "id" in x;
}
```
> "I narrow with `typeof`, `in`, `instanceof`, equality checks on a discriminant field, and custom type guards. Discriminated unions are great for request states and Redux actions, and a `never` check in the `default` case makes switches exhaustive."

**Q: How do you type Axios responses?**
> "`http.get<User[]>('/users')` types `response.data`. In the service layer I return `r.data` so components get `Promise<User[]>`. For untrusted data I can also validate at runtime with Zod and infer the type from the schema."

**Q: How did you migrate JS → TS incrementally?**
> "Added `tsconfig` with `allowJs: true` and `checkJs: false`, so JS and TS files can live together. Then I renamed files gradually, starting with shared types and API models, then utilities, then shared components, and then features as we touched them. We started with `strict: false`, then enabled strict flags one by one (`noImplicitAny`, then `strictNullChecks`). We added a lint rule against new `any`. No big-bang rewrite."

**Q: What is `strict` mode?**
> "A tsconfig flag that turns on a family of strict checks: `noImplicitAny`, `strictNullChecks` (`null`/`undefined` must be handled), `strictFunctionTypes`, `strictPropertyInitialization`, `noImplicitThis`, `alwaysStrict`, and more. It catches the most bugs, so I enable it for new projects."

---

## HTML / CSS

**Q: Semantic HTML: why?**
> "Elements like `header`, `nav`, `main`, `article`, `button` and `label` describe meaning. Screen readers use them for navigation, search engines understand the page better, and you get built-in behaviour for free: a `<button>` is focusable, works with Enter and Space, and announces itself as a button. A `div` with `onClick` has none of that."

**Q: Box model / box-sizing?**
> "Every element is content + padding + border + margin. With the default `content-box`, `width` covers only the content, so padding and border add to it. With `border-box`, `width` includes padding and border, which is far easier to reason about. I set `*, *::before, *::after { box-sizing: border-box; }` globally."

**Q: Flexbox vs Grid?**
> "Flexbox is one-dimensional, for a row OR a column: navbars, aligning items, toolbars. Grid is two-dimensional, rows AND columns: page layouts, card galleries, dashboards. I often use Grid for the page skeleton and Flexbox inside components."

**Q: Positioning, z-index & stacking context?**
> "`relative` offsets from the normal position and becomes the anchor for absolute children. `absolute` positions relative to the nearest positioned ancestor. `fixed` positions relative to the viewport. `sticky` acts like relative until a scroll threshold, then sticks. `z-index` only works on positioned elements (and flex/grid children), and it's compared **within a stacking context**. Things like `transform`, `opacity < 1` and `position + z-index` create new contexts. That's why a modal with z-index 9999 can still be behind something, and why I render modals in a portal."

**Q: Specificity / !important?**
> "Inline styles > IDs > classes/attributes/pseudo-classes > elements. With equal specificity, the later rule wins. `!important` overrides everything and leads to specificity wars, so I avoid it and use lower-specificity patterns like single classes, CSS Modules or the MUI `sx` prop instead."

**Q: How do you make layouts responsive?**
> "Mobile-first: base styles for small screens, then `min-width` media queries for larger ones. Flex/Grid with `wrap` and `auto-fit/minmax`, relative units (`rem`, `%`), fluid type with `clamp()`, responsive images with `srcset`, and container queries for components that depend on their container rather than the viewport. With MUI I use the breakpoint system (`sx={{ display: { xs: 'none', md: 'block' } }}`)."

**Q: CSS units?**
> "`px` absolute; `em` relative to the parent's font size (compounds); `rem` relative to the root font size (predictable, respects user font settings); `%` relative to the parent; `vw/vh` relative to the viewport; `dvh` is the dynamic viewport height, which accounts for mobile browser toolbars. I use it for full-height chat layouts on mobile."

**Q: Center a div?**
```css
.parent { display: grid; place-items: center; }
/* or */ .parent { display: flex; justify-content: center; align-items: center; }
```

**Q: Ellipsis?**
```css
.one-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.multi-line { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
```

---

## React

**Q: Most complex component you built?**
> "The chat window in the multimodal LLM platform. It handled text, image, voice and video input, previews for each file type, upload progress and errors, message threading, streamed responses, and smart auto-scroll that sticks to the bottom only when the user is already at the bottom. I split it into a `MessageList`, `MessageBubble` (memoised), a `Composer` with an attachment tray, and a preview system built on the strategy pattern, a map from file type to preview component."

**Q: How do you avoid and debug unnecessary re-renders?**
> "To find them: React DevTools Profiler with 'Highlight updates' and 'why did this render'. To fix them: colocate state closer to where it's used, split big components, memoise expensive children with `React.memo` plus stable props via `useCallback`/`useMemo`, use selectors that return primitives (Redux/Zustand), split Context, and virtualise long lists. I only optimise after measuring."

**Q: Error boundaries: did you use them?**
> "Yes. A top-level boundary shows a friendly fallback instead of a blank screen, and smaller boundaries around risky widgets (the PDF viewer, embedded dashboards, file previews) so one failure doesn't break the page. Boundaries don't catch errors in event handlers or async code, so API errors go through the Axios interceptor and show an error modal or toast."

---

## React Native

**Q: Where did you use React Native?**
> "[Be honest. Options:] 'In a [personal project / internal POC / course project] where I built [X] with Expo: navigation, forms, API integration. My production experience is web React, but the concepts carry over, and I'm comfortable picking up mobile work.'"

**Q: How is RN different from React web?**
> "Same React model (components, hooks, state), but no DOM. You use native primitives like `View`, `Text`, `Image`, `Pressable` and `FlatList`. Styling is JS objects via `StyleSheet`, with Flexbox as the only layout system, `flexDirection` defaulting to `column`, and no cascade. Navigation, storage, permissions and gestures come from libraries. The output is real native UI, not a WebView."

**Q: How does RN render?**
> "JavaScript runs on a JS engine (Hermes). Under the old architecture, JS and native talked over an async JSON bridge. The **New Architecture** replaces that with **JSI** for direct synchronous calls from C++, **Fabric** as the new renderer, and **TurboModules** for lazy-loaded native modules. That makes it faster and enables concurrent React features."

**Q: Navigation?**
> "React Navigation (stack, tab and drawer navigators) or Expo Router for file-based routing, similar to Next.js."

**Q: FlatList vs ScrollView?**
> "`ScrollView` renders all children at once, which is fine for short content. `FlatList` virtualises, rendering only visible items, so it's the right choice for long or dynamic lists. Give it a stable `keyExtractor` and memoised `renderItem`."

**Q: Platform differences?**
> "`Platform.OS === 'ios'` checks, `Platform.select({...})`, or platform-specific files `Button.ios.tsx` / `Button.android.tsx`. Plus `SafeAreaView` for notches."

**Q: Storage in RN?**
> "AsyncStorage for simple key-value data, MMKV for fast synchronous storage, and **SecureStore/Keychain/Keystore** for tokens and secrets, never plain AsyncStorage for those."

**Q: Debugging & performance?**
> "React Native DevTools / Flipper, Hermes profiling, memoising list items, avoiding inline functions in big lists, using the native driver for animations (Reanimated), and optimising images."

---

## Redux

**Q: Why Redux instead of Context?**
> "The apps had lots of shared state used across many screens: user and permissions, lookups, multi-step workflow data. Context would re-render every consumer on any change and has no tooling. Redux gave us selector-based subscriptions, so components re-render only when their slice changes. It also gave us DevTools for debugging, a predictable action-based flow that's easy for a team to follow, and middleware for async work."

**Q: RTK or classic?**
> "Redux Toolkit. `createSlice` removes action-type and action-creator boilerplate, Immer lets us write simple 'mutating' reducer code that stays immutable, and `configureStore` sets up thunk and DevTools with good defaults. [If the RFP project used classic Redux, say so and mention you've used both.]"

**Q: Async API calls with Redux?**
> "`createAsyncThunk` calling the service layer, with `extraReducers` handling `pending/fulfilled/rejected` to set status and error. For new work I prefer RTK Query or TanStack Query for server data, because they handle caching, dedupe and refetching automatically."

**Q: How did you structure slices? Normalised state?**
> "One slice per feature domain inside its feature folder. For collections I normalise with `createEntityAdapter` (`{ ids: [], entities: {} }`) so updates and lookups by id are O(1) and there's no duplication."

**Q: Avoid re-renders with useSelector?**
> "Select the smallest value needed, prefer primitives, use `createSelector` for derived arrays/objects so the reference stays stable, and use `shallowEqual` when returning a small object."

**Q: What went in Redux vs local state?**
> "Redux: auth user, roles and permissions, feature flags, shared reference data, and cross-screen workflow state. Local: form inputs, modal open/close, hover, tab index. Anything only one component cares about stays local."

---

## Zustand

**Q: Where did you use Zustand? Why over Redux?**
> "[Real project, e.g. Secret Santa or a smaller module.] For a smaller app Zustand gives global state with almost no boilerplate: no Provider, no actions or reducers, just a hook. It still supports selectors for fine-grained re-renders and middleware such as persist and devtools. For a large enterprise app with many developers I'd still consider Redux Toolkit for its conventions and tooling."

**Q: How does Zustand avoid the Context re-render problem?**
> "The store lives outside React. Components subscribe with a selector (`useStore(s => s.items)`), and Zustand only re-renders a component when its selected value changes (by `Object.is`). Context re-renders every consumer when the value changes."

---

## TanStack

**Q: Which TanStack libraries have you used?**
> "[Fill in: e.g. TanStack Query for server state; TanStack Table for data grids; TanStack Virtual for long lists.]"

**Q: TanStack Query vs Redux for server state?**
> "Server state is a cache of data owned by the backend, with different problems from client state: caching, staleness, background refetching, deduping identical requests, retries, pagination, and invalidation after mutations. TanStack Query solves all of that with `useQuery` and `useMutation`, removing a lot of hand-written thunks and loading flags. Redux stays for real client state."

**Q: Query keys: why include params?**
> "The key identifies the cache entry. `['vendors', search, page]` caches each search and page separately and refetches automatically when a param changes. If params aren't in the key, different requests overwrite each other in the cache."

**Q: useMutation + invalidation + optimistic updates?**
```ts
const qc = useQueryClient();
const mutation = useMutation({
  mutationFn: postService.like,
  onMutate: async (id) => {                       // optimistic
    await qc.cancelQueries({ queryKey: ["posts"] });
    const prev = qc.getQueryData(["posts"]);
    qc.setQueryData(["posts"], (old) => toggleLike(old, id));
    return { prev };
  },
  onError: (_e, _id, ctx) => qc.setQueryData(["posts"], ctx.prev),   // rollback
  onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),     // resync
});
```

---

## Next.js

**Q: App Router or Pages Router? Why?** (Secret Santa)
> "[Likely the App Router.] App Router, because it's the current direction: nested layouts suit separate consoles (admin, creator, company each have their own layout), Server Components reduce client JS, and `loading.tsx` / `error.tsx` give built-in Suspense and error boundaries per route."

**Q: Data fetching, routing, layouts, loading/error states?**
> "File-based routing under `app/`, route groups like `(admin)` and `(creator)` with their own `layout.tsx`. Data fetching in Server Components where possible, client components with hooks for interactive parts like chat. `loading.tsx` for skeletons and `error.tsx` for per-route error boundaries."

**Q: API routes / Route Handlers / Server Actions?**
> "[What you used.] Route Handlers (`app/api/.../route.ts`) for endpoints like the draw or chat, and Server Actions for form mutations such as creating a game or joining. They keep secrets and sensitive logic on the server."

**Q: next/image, next/font, next/link?**
> "`next/image` gives automatic resizing, modern formats, lazy loading and reserved dimensions to prevent layout shift. `next/font` self-hosts fonts with no layout shift and no extra network request to Google. `next/link` does client-side navigation and prefetches routes in the viewport."

**Q: Middleware for role-based consoles?**
```ts
// middleware.ts
export function middleware(req: NextRequest) {
  const session = req.cookies.get("session")?.value;
  const role = decodeRole(session);                    // verify signature in a real app
  if (req.nextUrl.pathname.startsWith("/admin") && role !== "admin")
    return NextResponse.redirect(new URL("/login", req.url));
}
export const config = { matcher: ["/admin/:path*", "/creator/:path*", "/company/:path*"] };
```
> "Middleware runs at the edge before the request reaches the route, so unauthorised users get redirected before any page renders. The server actions and APIs still check the role again."

**Q: Deployment / env vars?**
> "[Vercel?] Environment variables are server-only by default. Only variables prefixed with `NEXT_PUBLIC_` get inlined into the client bundle, so secrets must never have that prefix."

---

## MUI

**Q: Why MUI? Pros/cons?** (pros/cons are in the question file). Add:
> "For an enterprise procurement app we needed many complex, accessible components quickly: data grids, autocomplete, dialogs, date pickers, plus a consistent theme. MUI covers all of that and is well maintained."

**Q: How do you customise MUI?**
```ts
const theme = createTheme({
  palette: { primary: { main: "#1F4E79" } },
  typography: { fontFamily: "Inter, sans-serif" },
  shape: { borderRadius: 8 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { textTransform: "none" } } },
  },
});
```
> "Global decisions go in the theme (palette, typography, spacing, component defaults and overrides). One-off tweaks use the `sx` prop. Reusable styled variants use `styled()`. Hardcoded colours are not allowed: everything references theme tokens."

**Q: Design system on top of MUI?**
> "Thin wrapper components (`AppButton`, `AppTextField`, `AppDialog`, `DataTable`) that pre-apply our theme, variants and accessibility defaults, with a smaller API than raw MUI. Each has Storybook stories. Teams use the wrappers, so if we change the design or even the library, we change one place."

**Q: Keep MUI bundle small?**
> "Named imports from `@mui/material` are tree-shakable in production with modern bundlers. Path imports (`@mui/material/Button`) can speed up dev builds. Lazy-load heavy parts like the DataGrid and date pickers. Check with the bundle analyzer."

---

## Bootstrap

**Q: Bootstrap grid?**
> "12-column flexbox grid: `.container > .row > .col-md-6`. Breakpoints are `sm` 576, `md` 768, `lg` 992, `xl` 1200 and `xxl` 1400, and it's mobile-first, so `col-md-6` means half width from md upwards and full width below."

**Q: Bootstrap vs Tailwind vs MUI?**
> "Bootstrap: prebuilt CSS components and grid, quick to start, sites tend to look alike. Tailwind: utility classes, fully custom design, no prebuilt components (pair it with shadcn/ui). MUI: full React component library with behaviour and accessibility built in, themeable, heavier. Enterprise apps with complex components suit MUI. Custom-designed products suit Tailwind."

---

## Storybook

**Q: Args, decorators, addons?**
> "**Args** are a story's props, editable live through **Controls**. **Decorators** wrap stories with context like `ThemeProvider`, Router or a Redux store. **Addons** I use: Docs (auto-generated documentation from props), a11y (runs axe checks per story), Interactions (play functions that simulate user actions), and Viewport (responsive checks)."

**Q: Visual regression?**
> "[If used] Chromatic snapshots each story and flags visual diffs in PRs. [If not] We reviewed visually. Chromatic or Playwright screenshot tests would be my next step."

---

## Tailwind

**Q: Utility-first: pros/cons?**
> "Pros: very fast to build, no naming or context switching, consistent spacing and colour scales, tiny production CSS, and styles live next to the markup. Cons: long class strings, a learning curve, and a less readable JSX for complex components. I handle that by extracting components and using `cn()` helpers."

**Q: Conditional classes?**
```ts
import { clsx } from "clsx"; import { twMerge } from "tailwind-merge";
export const cn = (...inputs) => twMerge(clsx(inputs));
<button className={cn("px-4 py-2 rounded", isActive && "bg-blue-600 text-white", className)} />
```
> "`clsx` handles the conditions, and `tailwind-merge` resolves conflicts, so `p-2` passed from outside overrides an internal `p-4`."

**Q: Theme, responsive, dark mode?**
> "Customise colours, fonts and spacing in the config (or with `@theme` in v4). Responsive prefixes are mobile-first (`md:flex`). Dark mode uses the `dark:` variant, toggled by a class on `<html>`."

---

## Responsive Design

**Q: Mobile-first?**
> "Write the base styles for the smallest screen, then add `min-width` media queries to enhance for bigger screens. It forces you to prioritise content and usually results in less CSS than overriding desktop styles."

**Q: Chat UI on mobile?**
> "Full-height flex column using `100dvh` so the browser toolbar and keyboard don't break the layout. The message list is `flex: 1; overflow-y: auto`, and the composer is pinned to the bottom with safe-area padding. Touch targets are at least 44px, the attachment preview tray scrolls horizontally, and the sidebar becomes a drawer below the `md` breakpoint."

---

## Accessibility

**Q: Colour contrast for AA?** → 4.5:1 for normal text, 3:1 for large text (≥ 24px, or ≥ 18.66px bold) and UI components.

**Q: div with onClick vs button?**
> "A `div` isn't focusable, doesn't respond to Enter or Space, and isn't announced as interactive to screen readers. You'd have to add `role`, `tabIndex` and key handlers yourself. A `<button>` gives you all of that for free."

**Q: How do you test accessibility?**
> "Automated: axe DevTools, Lighthouse, the Storybook a11y addon, `jest-axe` in tests, and `eslint-plugin-jsx-a11y`. Manual: tab through the whole flow with the keyboard only, check visible focus, and try VoiceOver or NVDA on key screens. Automated tools only catch about a third of issues, so manual testing matters."

---

## Performance

**Q: Concrete performance example with numbers?**
> "[Use your real one.] Template: 'The procurement app's initial load was slow because every module was in one bundle. I added route-level lazy loading, lazy-loaded the PDF viewer only when a document is opened, and switched the vendor dropdown to server-side paginated search. Initial JS went from [X] to [Y] KB and load time from [A] to [B] seconds on our test profile.'"

**Q: Large chat histories?**
> "Virtualise the message list, load older messages in pages when scrolling up (keeping the scroll position), memoise `MessageBubble` so new messages don't re-render old ones, and lazy-load media inside messages."

---

## Testing

**Q: Unit vs integration vs E2E?**
> "Unit: one function, hook or component in isolation, with dependencies mocked. Fast and many. Integration: several pieces together, like a feature with its store, router and a mocked API, testing a user flow. E2E: the real app in a real browser against a real or staging backend (Playwright/Cypress). Slow and few, covering critical journeys. The testing trophy puts most weight on integration tests for frontends."

**Q: fireEvent vs userEvent?**
> "`fireEvent` dispatches one DOM event. `userEvent` simulates what a real user does: typing fires keydown, keypress, input and keyup, and clicking includes pointer and focus events. It's more realistic, so I use `userEvent` by default. It's async in v14, so I `await` it."

**Q: Testing async / API calls?**
> "Mock the service module with `jest.mock`, or better, use **MSW** to intercept network requests so the component code runs unchanged. Then use `findBy*` or `waitFor` to wait for the UI to update, and test the loading, success, empty and error states."

**Q: Mocking modules, timers, functions?**
> "`jest.fn()` for callbacks (assert with `toHaveBeenCalledWith`), `jest.mock('./module')` for whole modules, `jest.spyOn(obj, 'method')` to watch or override one method, and `jest.useFakeTimers()` + `jest.advanceTimersByTime(300)` for debounce and timeouts."

**Q: Testing with Redux / Router / Theme?**
```tsx
export function renderWithProviders(ui, { preloadedState = {}, route = "/" } = {}) {
  const store = setupStore(preloadedState);
  return render(
    <Provider store={store}><ThemeProvider theme={theme}><MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter></ThemeProvider></Provider>
  );
}
```
> "A custom render with a fresh real store per test (not a mocked store), so tests exercise real reducers and selectors."

**Q: Test a custom hook?**
```ts
const { result } = renderHook(() => useCounter());
act(() => result.current.increment());
expect(result.current.count).toBe(1);
```

**Q: Snapshot tests: pros/cons?**
> "Easy to write and they catch unintended markup changes. But they're brittle, people blindly update them, and they don't verify behaviour. I use them sparingly, for small stable components, and prefer explicit assertions."

---

## REST & Axios

**Q: REST principles, idempotency?**
> "Resources identified by URLs, standard HTTP methods, stateless requests, and representations in JSON. GET reads, POST creates, PUT replaces, PATCH partially updates, DELETE removes. GET, PUT and DELETE are idempotent, meaning repeating them gives the same result. POST isn't, which is why retrying a POST can create duplicates unless you use idempotency keys."

**Q: Cancel requests?**
> "Pass an `AbortController` signal (`http.get(url, { signal })`) and call `controller.abort()` in the `useEffect` cleanup or when a new search starts. Axios rejects with a `CanceledError`, which I ignore in error handling."

**Q: Upload progress?** → `onUploadProgress` (code in [03](03-Work-Experience-Questions.md)).

**Q: CORS, and how did you handle it?**
> "CORS is a browser rule: JavaScript can only read cross-origin responses if the server allows that origin with `Access-Control-Allow-Origin`. Non-simple requests (custom headers like `Authorization`, JSON bodies) trigger a preflight `OPTIONS` request. The fix is on the **server** (allow our origins and headers). In dev I used the dev-server proxy to avoid it. For S3 configs we added a CORS configuration on the bucket, and for Keycloak we set Web Origins on the client."

---

## Keycloak (basics; deep dive in [09-Answers-Projects](09-Answers-Projects.md))

**Q: OIDC vs OAuth 2.0 vs SAML?**
> "OAuth 2.0 is for **authorisation**: it issues access tokens so an app can call APIs on the user's behalf. OIDC is an **identity layer on top of OAuth 2.0** that adds an ID token (JWT) with user information, so it's used for login. SAML is an older XML-based SSO standard, common in legacy enterprise systems. Keycloak supports all three. For SPAs we use OIDC with Authorization Code + PKCE."

---

## AWS

**Q: What is S3? How did you load JSON from S3?**
> "S3 is AWS object storage: files (objects) in buckets, highly durable and cheap. Our configuration JSON files lived in a bucket [served via CloudFront / presigned URLs / public read]. The frontend fetched the right file at runtime based on client or environment, with CORS configured on the bucket. That meant we could change table columns or labels by uploading a new JSON, with no redeploy."

**Q: Cloud Practitioner questions?**
- **Shared responsibility:** AWS secures the cloud itself (hardware, facilities, managed service infrastructure). You secure what you put in it (data, IAM, configs, encryption, OS patching on EC2).
- **Region vs AZ:** a region is a geographic area. Availability Zones are isolated data centres inside a region. Deploy across AZs for high availability.
- **EC2 vs Lambda:** EC2 is a virtual server you manage, billed while running. Lambda is serverless functions, billed per invocation and duration, and scales automatically.
- **S3 storage classes:** Standard, Intelligent-Tiering, Standard-IA, One Zone-IA, Glacier (Instant/Flexible/Deep Archive) for archival.
- **IAM:** users, groups, roles (temporary credentials for services) and policies (JSON permissions). Follow least privilege, use MFA, and never use the root account day to day.
- **CloudFront:** CDN with edge caching, HTTPS, and protection in front of S3 or an API.
- **Pricing:** on-demand, reserved/savings plans, spot. Free tier. Cost Explorer and Budgets.

**Q: Deploy a React app on AWS?**
> "`npm run build` → upload `dist/` to a private S3 bucket → CloudFront in front with Origin Access Control, an ACM certificate for HTTPS, and Route 53 for the domain. Configure SPA routing so 403/404 errors return `index.html`. Cache hashed assets for a long time and `index.html` with no-cache, and invalidate CloudFront on deploy. Or use AWS Amplify Hosting for a managed version with CI."

---

## Git

**Q: Merge vs rebase?**
> "Merge combines branches with a merge commit and preserves the true history. Rebase replays my commits on top of the target for a linear history. I rebase my own feature branch on `main` to stay up to date and keep history clean, but I never rebase shared or pushed branches others work on. PRs are merged (often squash-merged) into `main`."

**Q: Branching strategy?**
> "Feature branches from `develop`/`main` (`feature/JIRA-123-vendor-dropdown`), PRs with at least one review and passing CI, then merge. Release branches or environment branches for staging and production. That's also why we needed feature flags across branches."

**Q: Merge conflicts?**
> "Pull or rebase the latest target, open the conflicted files, understand both changes (talk to the other author if unclear), resolve, run the app and tests, then continue the rebase or commit."

**Q: cherry-pick, stash, reset, revert?**
> "`cherry-pick` applies a specific commit to the current branch (e.g. a hotfix to a release branch). `stash` shelves uncommitted changes temporarily. `reset --soft` moves HEAD back but keeps the changes staged; `--hard` discards them (dangerous). `revert` creates a new commit that undoes an earlier one, which is the safe way to undo on shared branches."

---

## Vite / Webpack / CI/CD

**Q: Multi-environment builds?**
> "In Vite: `.env.development`, `.env.staging`, `.env.production` with `VITE_API_URL`, `VITE_KEYCLOAK_URL` and so on, built with `vite build --mode staging`, and read via `import.meta.env.VITE_*`. In Webpack: `DefinePlugin` / `dotenv-webpack` with `--env target=staging`. Alternatively, runtime `config.json` so one build artifact is promoted through every environment."

**Q: What did your CI/CD pipeline do?**
> "On every PR: install with a lockfile (`npm ci`), lint, type-check (`tsc --noEmit`), run tests with the coverage threshold, and build. On merge to the staging or main branch: build with that environment's config and deploy [to S3/CloudFront / server / container], then run smoke checks. Tools were [GitHub Actions / GitLab CI / Jenkins / CodePipeline]. Rollback means redeploying the previous artifact, or switching a feature flag off."

---

## JIRA / Figma / AI

**Q: Agile details?** → see [06-Answers-Intro](06-Answers-Intro-Behavioral.md#d-star-stories-ready-answers) (Agile).

**Q: Designs missing edge cases?**
> "I list the missing states (loading, empty, error, long text, permissions, mobile), ask the designer, and if they're blocked I propose something consistent with the design system and get a quick sign-off."

**Q: How do you use Claude/Kiro day to day?**
> "Scaffolding components and tests, refactoring, generating types from API samples, explaining unfamiliar code, writing documentation, and debugging. In Kiro I use spec-driven development, where requirements become a design and then tasks, with steering files encoding our conventions so the output matches our codebase."

**Q: What are sub-agents, steering files and specs?**
> "**Specs**: structured requirements, design and task documents the agent works from. **Steering files**: persistent project instructions, like our stack, folder structure, coding standards and do/don't rules, automatically included as context. **Sub-agents**: specialised agents with a narrow role and their own instructions and tools (e.g. a 'UI generator' or 'test writer'), which the main agent delegates to. Narrow agents give more consistent results. **Hooks**: automations triggered by events like saving a file."
