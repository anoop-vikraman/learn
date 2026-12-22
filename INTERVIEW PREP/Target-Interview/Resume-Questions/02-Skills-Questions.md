# 02 · Skills Section: Questions for Every Listed Skill

> ✅ **Answers:** [07-Answers-Skills.md](07-Answers-Skills.md) (questions answered inline below aren't repeated there)

> Rule: **anything in the skills section can be tested in depth.** If you can't answer basic questions on a skill, consider whether it should stay on the resume.

---

## Languages

### JavaScript (ES6+)
- What ES6+ features do you use daily? (destructuring, spread, optional chaining, async/await, modules)
- Explain closures, the event loop, hoisting, `this`, prototypes. → see [01](../01-JS-In-Depth.md), [02](../02-Closures-EventLoop-Engine-Async.md)
- `==` vs `===`, `let/const/var`, shallow vs deep copy.
- Write debounce / throttle / Promise.all polyfill. → see [08](../08-JS-Coding-Questions.md)

### TypeScript
- Why did you move the procurement codebase to TypeScript? What benefits did you see?
- `interface` vs `type`?
  > Both describe shapes. `interface` can be extended/merged (declaration merging) and is good for object/public APIs. `type` handles unions, intersections, mapped and conditional types.
- `any` vs `unknown` vs `never`?
  > `any` disables checking. `unknown` is the safe "anything", so you must narrow it before use. `never` is a value that can't occur (exhaustive switch checks).
- What are generics? Write a generic function/component.
  ```ts
  function first<T>(arr: T[]): T | undefined { return arr[0]; }
  type ApiResponse<T> = { data: T; error?: string };
  ```
- Utility types you use: `Partial`, `Required`, `Pick`, `Omit`, `Record`, `ReturnType`, `Readonly`, `NonNullable`.
- How do you type props, `children`, events, refs, and `useState` in React?
  ```tsx
  type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };
  const [user, setUser] = useState<User | null>(null);
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {};
  const ref = useRef<HTMLDivElement>(null);
  ```
- Type narrowing: `typeof`, `in`, `instanceof`, discriminated unions, type guards (`x is User`).
- How do you type API responses from Axios? (`axios.get<User[]>(...)`)
- How did you migrate JS → TS incrementally? (`allowJs`, file by file, `strict` gradually, types for API models first)
- What is `strict` mode in tsconfig?

### HTML5 / CSS3
- Semantic HTML: why does it matter? (a11y, SEO) Examples: `header, nav, main, article, section, button vs div`.
- Box model, `box-sizing: border-box`.
- Flexbox vs Grid: when to use each?
- Positioning (`relative, absolute, fixed, sticky`), z-index and stacking context.
- Specificity order; why avoid `!important`.
- How do you make layouts responsive? (mobile-first media queries, `rem`, `clamp()`, flex/grid, container queries)
- CSS units: `px, em, rem, %, vw/vh, dvh`.
- How do you center a div? (flex/grid)
- How to truncate text with ellipsis? Multi-line clamp?

---

## Frontend

### React
- Everything in [03-React-Basics-Hooks](../03-React-Basics-Hooks.md).
- What's the most complex component you built? (chat window, infinite dropdown)
- How do you structure a React project? (feature-based, see [05](../05-Design-Principles-Component-Design.md))
- How do you avoid unnecessary re-renders? How do you debug them? (React DevTools Profiler, "Highlight updates")
- Class vs function components? Lifecycle mapping to hooks.
- Error boundaries: did you use them? (error modals in the LLM project)

### React Native (CLI & Expo)
⚠️ Listed in skills but not in any project, so expect "**Where did you use React Native?**"
- Expo vs React Native CLI?
  > Expo: managed workflow, fast setup, OTA updates, EAS build, many built-in APIs. Since development builds and config plugins, most native modules work too. CLI (bare): full native control (Xcode/Android Studio), custom native modules, more setup.
- How is RN different from React web? (`View/Text` instead of `div/span`, StyleSheet + Flexbox defaults to column, no CSS cascade, native components)
- How does RN render? (JS thread + native UI; New Architecture: JSI, Fabric renderer, TurboModules, no bridge serialisation)
- Navigation library? (React Navigation: stack, tab, drawer; or Expo Router)
- `FlatList` vs `ScrollView`? (FlatList virtualises long lists)
- How do you handle platform differences? (`Platform.OS`, `.ios.js/.android.js`)
- Storage in RN? (AsyncStorage, MMKV, SecureStore/Keychain for tokens)
- Debugging/performance in RN? (Flipper/React Native DevTools, Hermes engine, memoising list items)

### Redux
- Why Redux in your projects instead of Context?
- Explain the Redux data flow, reducers, actions, middleware. → [04](../04-Redux-Context.md)
- Redux Toolkit or classic Redux? What did RTK improve?
- How did you handle async API calls with Redux? (`createAsyncThunk` / thunks / RTK Query)
- How did you structure slices? Normalised state?
- How do you avoid re-renders with `useSelector`? (`createSelector`, select primitives)
- What did you keep in Redux vs local state?

### Zustand
- Where did you use Zustand? Why over Redux?
- Zustand basics:
  ```ts
  const useCart = create<CartState>()((set, get) => ({
    items: [],
    add: (item) => set((s) => ({ items: [...s.items, item] })),
    total: () => get().items.reduce((a, i) => a + i.price, 0),
  }));
  const items = useCart((s) => s.items);   // selector → re-render only when items change
  ```
- How does Zustand avoid the Context re-render problem? (subscription + selectors, no Provider needed)
- Middleware: `persist` (localStorage), `devtools`, `immer`.

### TanStack (Query / Table / Virtual)
- Which TanStack libraries have you used? (Query? Table? Virtual?)
- **TanStack Query:** why use it for server state instead of Redux?
  > Caching, background refetch, dedupe, retries, pagination/infinite queries, stale-while-revalidate, less boilerplate.
- `staleTime` vs `gcTime` (formerly `cacheTime`)?
  > `staleTime`: how long data counts as fresh (no refetch). `gcTime`: how long unused cached data stays in memory.
- `useQuery` vs `useMutation`; `invalidateQueries` after a mutation; optimistic updates.
- `useInfiniteQuery` for infinite scroll (relevant to your infinite dropdown!).
- Query keys: why include params? (`["users", page, search]`)

### Next.js
- Used in the Secret Santa project. Expect: **App Router or Pages Router? Why?**
- SSR vs SSG vs ISR vs CSR; Server vs Client Components; hydration. → [11](../11-SSR-Rendering-Strategies.md)
- How did you handle data fetching, routing, layouts, loading/error states?
- API routes / Route Handlers / Server Actions: did you use them?
- `next/image`, `next/font`, `next/link` benefits.
- Middleware for auth/role-based redirects (admin/creator/company consoles!).
- Where did you deploy? (Vercel?) Environment variables: `NEXT_PUBLIC_` prefix meaning.

### Material UI (MUI)
- Why MUI for the procurement project? Pros and cons?
  > ✅ Mature, accessible components, theming, fast development. ❌ Bundle size, styling overrides can get complex, look can feel generic.
- How do you customise MUI? (`createTheme`, `ThemeProvider`, `sx` prop, `styled()`, component `styleOverrides` in the theme)
- How did you build a consistent design system on top of MUI? (wrapper components, theme tokens, Storybook)
- MUI `Autocomplete` with infinite scroll: did you use it for the searchable dropdown? (`ListboxProps` + `onScroll`, or a custom listbox)
- How do you keep MUI's bundle small? (named imports / path imports, tree shaking)

### Bootstrap / React Bootstrap
- Bootstrap grid system (12 columns, breakpoints).
- Bootstrap vs Tailwind vs MUI?

### Storybook
- Why did you introduce Storybook? What value did it bring?
  > Isolated component development, living documentation, visual review for designers/QA, catching UI regressions, encourages reusable APIs.
- What is a story? CSF format:
  ```tsx
  const meta: Meta<typeof Button> = { component: Button, title: "UI/Button" };
  export default meta;
  export const Primary: StoryObj<typeof Button> = { args: { variant: "primary", children: "Save" } };
  ```
- Args/controls, decorators (wrapping with ThemeProvider), addons (a11y, interactions, docs).
- Did you use visual regression (Chromatic) or interaction tests?

### Tailwind CSS
- Utility-first CSS: pros/cons?
- How do you handle conditional classes? (`clsx` / `cn` + `tailwind-merge`)
- Customising the theme (`tailwind.config` / v4 `@theme`), responsive prefixes (`md:`), dark mode.
- How does Tailwind keep CSS small? (scans content, generates only used classes)

### Responsive Design
- Mobile-first approach: what does it mean? (base styles for mobile, `min-width` media queries for larger screens)
- How did you make the chat UI mobile-friendly? (flex column, sticky input, `dvh` for mobile keyboards, touch targets ≥ 44px)
- Responsive images (`srcset`, `sizes`).

### Accessibility ⭐ (you claim it twice: expect depth)
- What accessibility standard do you follow? (WCAG 2.1/2.2 AA)
- How did you make the modal accessible?
  > `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, **focus trap**, focus the first element on open, **return focus** to the trigger on close, close on `Esc`, background inert / scroll lock.
- How did you make tabs accessible?
  > `role="tablist"`, `role="tab"` with `aria-selected` + `aria-controls`, `role="tabpanel"`, arrow-key navigation, roving `tabindex`.
- Sidebar/navigation a11y: `<nav>`, `aria-expanded` for collapsible sections, `aria-current="page"`.
- Tooltips: `aria-describedby`, show on focus as well as hover.
- Chat a11y: `aria-live="polite"` region for new messages.
- How do you test a11y? (axe DevTools, Lighthouse, Storybook a11y addon, keyboard-only testing, screen reader such as VoiceOver/NVDA, `jest-axe`)
- Colour contrast ratio for AA (4.5:1 normal text, 3:1 large).
- `div` with onClick vs `button`: why does it matter?

### Performance Optimization
- What performance optimisations have you done? Give a concrete example with numbers.
- Code splitting / lazy loading, memoisation, virtualisation, debouncing search, image optimisation. → [06](../06-Lazy-Loading-Performance.md), [13](../13-Tree-Shaking-Dead-Code-Bundling.md)
- How do you measure performance? (Lighthouse, Core Web Vitals, React Profiler, Performance tab)
- Large chat histories: how do you keep them fast? (virtualisation, pagination of old messages, memoised message components)

---

## Testing

### Jest & React Testing Library
- Unit vs integration vs E2E tests?
- RTL philosophy: "test behaviour, not implementation". Query priority: `getByRole` > `getByLabelText` > `getByText` > `getByTestId`.
- `getBy` vs `queryBy` vs `findBy`?
  > `getBy` throws if not found. `queryBy` returns null (use it to assert absence). `findBy` is async (waits, returns a Promise).
- `fireEvent` vs `userEvent`? (`userEvent` simulates real interactions: typing, focus, and more)
- How do you test async code / API calls? (mock Axios / **MSW**, `findBy`, `waitFor`)
- How do you mock modules, timers, and functions? (`jest.mock`, `jest.fn`, `jest.useFakeTimers`, `jest.spyOn`)
- How do you test components that use Redux / Router / Theme? (custom `render` wrapper with providers)
- How do you test a custom hook? (`renderHook`)
- Snapshot tests: pros/cons.
- See [03-Work-Experience](03-Work-Experience-Questions.md) for the 80% coverage deep dive.

---

## APIs & Integrations

### REST API & Axios
- REST principles, HTTP methods, status codes, idempotency (GET/PUT/DELETE idempotent, POST not).
- Axios vs fetch?
  > Axios: interceptors, auto JSON parsing, rejects on non-2xx, request cancellation, timeouts, upload progress (`onUploadProgress`). fetch: native, no dependency, needs manual `res.ok` checks and JSON parsing.
- Interceptors deep dive → [03-Work-Experience](03-Work-Experience-Questions.md).
- How do you cancel requests? (`AbortController` signal)
- How do you handle upload progress for images/videos? (`onUploadProgress`)
- CORS: what is it, and how did you handle it?

### Keycloak SSO → full deep dive in [04-Projects](04-Project-Deep-Dives.md#3-enterprise-procurement--financial-upgrade-)
- What is Keycloak? What is SSO? OIDC vs OAuth 2.0 vs SAML?
- Which flow did you use? (Authorization Code + PKCE)
- Where are tokens stored? How is refresh handled? How does logout work?

### AWS (S3, QuickSight) + AWS Cloud Practitioner cert
- What is S3? How did you load JSON config from S3? (public bucket vs presigned URL vs CloudFront; CORS config on the bucket)
- How did you embed QuickSight securely? (backend generates the embed URL via `GenerateEmbedUrlForRegisteredUser`/`AnonymousUser`, frontend uses `amazon-quicksight-embedding-sdk`)
- Cloud Practitioner questions: shared responsibility model, regions vs AZs, EC2 vs Lambda, S3 storage classes, IAM (users, roles, policies, least privilege), CloudFront (CDN), pricing models.
- How would you deploy a React app on AWS? (build → S3 static hosting + CloudFront + Route 53 + ACM certificate; or Amplify)

---

## Tools & Practices

### Git
- Merge vs rebase? When do you use each?
- Your branching strategy? (Git Flow / trunk-based / feature branches + PRs)
- How do you resolve merge conflicts?
- `git cherry-pick`, `git stash`, `git reset --soft/--hard`, `git revert`: what does each do?
- Conventional commits?

### Vite vs Webpack
- Why is Vite faster in dev?
  > Serves native ES modules, pre-bundles deps with esbuild, no full bundling in dev, instant HMR. Production uses Rollup (Rolldown in newer versions).
- Webpack concepts: entry, output, loaders, plugins, code splitting, Module Federation.
- How did you set up multi-environment builds? (Vite `mode` + `.env.[mode]`, `import.meta.env.VITE_*`; Webpack `DefinePlugin`)
- Tree shaking, chunk splitting → [13](../13-Tree-Shaking-Dead-Code-Bundling.md)
- Full Webpack deep dive (config, loaders vs plugins, internals, HMR, hashing, Vite comparison) → [14-Webpack](../14-Webpack.md)

### CI/CD
- What did your pipeline do? (install → lint → type-check → test with coverage threshold → build → deploy to staging/prod)
- Tools? (GitHub Actions / GitLab CI / Jenkins / AWS CodePipeline)
- How were the environment-specific builds deployed? How do you roll back?

### JIRA / Agile
- Sprint length, ceremonies, how you estimate, story points vs hours, definition of done.

### Figma
- How do you translate Figma designs into components? (inspect spacing/tokens, map to theme, identify reusable parts, ask about states: hover/disabled/error/empty/loading)
- How do you handle designs missing edge cases?

### AI-Assisted Development
- How do you use Claude/Kiro in your workflow? (scaffolding, refactors, tests, docs, explaining unfamiliar code, spec-driven development)
- What is Kiro? (AWS's agentic IDE with spec-driven development: requirements → design → tasks, steering files, hooks, sub-agents)
- What are the risks of AI-generated code? How do you validate it?
  > Hallucinated APIs, subtle bugs, security issues, licence concerns, over-confidence. I review every line, run tests/types/lint, keep PRs small, and never paste secrets or client data.
- What are sub-agents / steering files / specs?
