# 08 · ANSWERS: Work Experience Bullets (QBurst)

> Answers to [03-Work-Experience-Questions](03-Work-Experience-Questions.md). Code samples for the bigger items are already in that file; these are the **spoken answers**.

---

## Bullet 1: Redux + REST APIs

**1. How did you structure the Redux store? Redux vs local state?**
> "Feature-based slices that mirror our feature folders: `auth`, `users`, `rfp`, `notifications` and so on, combined in `configureStore`. Global state only holds what multiple screens need: the logged-in user and permissions, shared lookups, and workflow data that spans pages. Forms, modals and UI toggles stay in local `useState`."

**2. How did data flow from API → store → UI?**
> "A component dispatches a thunk on mount or on an action. The thunk calls the service layer, which uses the Axios instance with interceptors. The reducer sets `status: 'loading'`, then stores the data on `fulfilled` or the error on `rejected`. The component reads the data and status with `useSelector` and renders loading, error, empty or data states. Components never call Axios directly."

**3. Classic Redux or RTK? Thunks or RTK Query?**
> "Redux Toolkit with `createSlice` and `createAsyncThunk`. [Mention if older projects used classic Redux.] For new server-data features I'd pick RTK Query because it removes the manual loading flags and gives caching for free."

**4. Loading/error states: global vs per feature?**
> "Per feature in each slice (`status`, `error`), so one failing section doesn't block the rest of the page. Cross-cutting errors like 401, 403, 500 and network failures are handled globally in the Axios response interceptor, which shows a toast or error modal or redirects to login."

**5. What does "scalable" mean in your context?**
> "The app could keep growing in modules and developers without slowing down: a feature-based structure, a consistent slice pattern, a shared service layer, typed state, and reusable components. A new feature follows the same recipe and doesn't touch other features."

**6. Caching / avoid refetching?**
> "With thunks I check the state before fetching: if the data is already loaded and fresh (`lastFetched` timestamp), I skip the request using the thunk's `condition` option. For lookups that rarely change, I load them once at startup. Today I'd use RTK Query/TanStack Query, which handles caching, staleness and deduping automatically."

**7. Normalising nested data?**
> "`createEntityAdapter`, which stores items as `{ ids, entities }`. Nested relations are stored by id (a comment has a `postId`) instead of deeply nested copies, so updating one entity updates it everywhere and lookups are O(1)."

**8. Performance issues with Redux?**
> "The common one was selectors returning new arrays on each call (`state.items.filter(...)`), which re-rendered components on every store update. I fixed it with memoised `createSelector`. Another was components subscribing to large objects instead of the specific fields they used. Selecting primitives fixed that."

**9. Would you choose Redux again?**
> "For a large enterprise app with many developers and lots of shared client state, yes. Redux Toolkit's conventions and DevTools are valuable. But I'd move server data to RTK Query or TanStack Query, and for smaller apps I'd use Zustand or just Context plus local state. It depends on the size and complexity."

---

## Bullet 2: Chat, Image Uploads, Rich Text, Auto-scroll, Error Handling

**1. Auto-scroll without disturbing a user reading older messages?**
> "I track whether the user is near the bottom in an `onScroll` handler (`scrollHeight - scrollTop - clientHeight < 80px`). When new messages arrive, I only scroll to the bottom sentinel if they were near the bottom. Otherwise I show a 'New messages ↓' button. When loading older messages at the top, I record `scrollHeight` before prepending and adjust `scrollTop` by the difference afterwards, so the view doesn't jump."

**2. Image uploads: preview, validation, progress?**
> "Validate the type and size on the client for fast feedback, show an instant preview with `URL.createObjectURL` (and revoke it on cleanup to avoid leaks), upload with `FormData` and Axios `onUploadProgress` to show a progress bar, and let users cancel with an AbortController or retry on failure. The server validates again, because client checks can be bypassed. For large files, presigned S3 URLs let the browser upload directly to S3."

**3. Which rich text editor? Sanitising?**
> "[Name the one you used: e.g. TipTap/Quill/Draft.js/Lexical, or a Markdown textarea with preview.] I chose it for [ease of customisation / toolbar support / React integration]. Output is stored as [HTML/JSON/Markdown]. Before rendering user HTML, I sanitise it with DOMPurify, or avoid raw HTML entirely, to prevent XSS. React escapes text by default, so the risk is only with `dangerouslySetInnerHTML`."

**4. Error handling?**
> "In layers. The Axios interceptor normalises errors and handles global cases (401 refresh/logout, 403 permission message, network offline, 5xx). Each feature shows contextual errors: failed uploads show a retry on that file, and a failed message shows 'not sent, retry' on that bubble. Error boundaries catch render crashes. Messages are user-friendly, and the details go to the console or logging."

**5. Mobile-first and the mobile keyboard?**
> "I built the layout for small screens first. The chat container uses `100dvh` instead of `100vh`, so the mobile browser toolbar and on-screen keyboard don't push the composer off screen. The composer is pinned at the bottom with safe-area padding, and the textarea auto-grows up to a maximum height."

**6. Thousands of chat messages?**
> "Paginate the history (load the latest N, fetch older ones on scroll up), virtualise the list so only visible bubbles are in the DOM, memoise message components, and lazy-load media inside messages."

**7. Real-time / streaming?**
> "For LLM responses I streamed tokens using [SSE / `fetch` with a `ReadableStream` reader], appending chunks to the last assistant message so text appears as it's generated. A stop button aborts the stream with AbortController. For chat between users, WebSockets are the right choice. [Say which one your project used.]"

---

## Bullet 3: Reusable Sidebars, Modals, Tabs (Accessible)

**1. Designing a reusable component API?**
> "Start from real use cases (at least two), keep the props small and well named, give sensible defaults, support composition through `children`/slots instead of a prop for every variation, forward `className`, `...rest` and `ref`, and support both controlled and uncontrolled usage where it makes sense. Document it in Storybook with every variant and state."

**2. Walk me through building an accessible modal.**
> "Render it in a portal on `document.body` to escape overflow and z-index issues. Use `role='dialog'`, `aria-modal='true'` and `aria-labelledby` pointing to the title. On open, save the element that opened it and move focus into the dialog. Trap Tab focus inside, close on Esc and backdrop click, and lock body scroll. On close, return focus to the trigger. [In MUI projects, the `Dialog` component already handles most of this, and I wrapped it with our defaults.]"

**3. Tabs: controlled or uncontrolled? Compound components?**
> "I built tabs as compound components (`Tabs`, `Tabs.List`, `Tabs.Trigger`, `Tabs.Panel`) sharing state through context. They support uncontrolled mode with `defaultValue` and controlled mode with `value` + `onChange`, for example when the active tab is synced to the URL. Accessibility: `role='tablist'`, `tab` and `tabpanel`, `aria-selected`, `aria-controls`, and arrow-key navigation with roving `tabIndex`."

**4. Sidebar: collapse, responsive, active route?**
> "Collapse state lives in a small context or store and persists in localStorage. On desktop the sidebar collapses to icons with tooltips. Below the md breakpoint it becomes an overlay drawer with a backdrop. The active item comes from the router (`NavLink` / `useLocation`) with `aria-current='page'`. Collapsible groups use buttons with `aria-expanded`. Menu items come from a config array, which is also where feature flags and role checks filter them."

**5. Avoiding prop explosion?**
> "Composition over configuration. Pass `children` or slot props (`header`, `footer`, `actions`) instead of `showHeader`, `headerTitle`, `headerIcon` and so on. Split variants into separate small components, and use the compound component pattern for complex widgets."

**6. Where do they live, how documented?**
> "In `shared/components`, each with its component, styles, test and Storybook story side by side. Storybook is the documentation: props table, variants, states and accessibility checks."

**7. Why portals for modals?**
> "A modal rendered deep in the tree can be clipped by an ancestor's `overflow: hidden` or trapped below others by stacking contexts. A portal renders it at the body level in the DOM while keeping it in the same React tree, so context and events still work."

---

## Bullet 4: Axios Interceptors + QuickSight

**1. Why a centralised API layer?**
> "Before it, API calls were scattered, with headers, error handling and base URLs duplicated in components. Centralising gave us one place for the auth token, base URL per environment, timeouts, error normalisation and logging. Components call meaningful functions like `vendorService.search()`. It's also easy to mock in tests and to change, for example when an endpoint version changes."

**2. What did the request and response interceptors do?**
> "Request: attach `Authorization: Bearer <token>` (refreshing it first if it's about to expire), plus headers like a request ID or locale. Response: unwrap data, handle 401 (refresh and retry once, otherwise log out), 403 (permission message), network errors (offline message), and 5xx (generic error toast), then reject with a normalised error shape the UI can use consistently."

**3. Many requests failing with 401 at once?**
> "I keep one shared refresh promise. The first 401 starts the refresh, and any other requests that fail meanwhile wait on the same promise and then retry with the new token. That avoids several parallel refresh calls (a refresh storm), which can also invalidate rotated refresh tokens. A `_retry` flag prevents infinite loops. With Keycloak, `updateToken()` before each request means 401s are rare in the first place."

**4. Global errors?**
> "Interceptor + a notification system (toast/snackbar). Specific features can opt out of the global toast with a config flag when they want to handle the error themselves."

**5. Base URLs per environment?**
> "`baseURL: import.meta.env.VITE_API_URL` from environment files, or from the runtime config loaded at startup, so the same code works in dev, staging and prod."

**6. Cancelling on unmount/route change?**
> "Services accept an optional `AbortSignal`. In `useEffect` I create an AbortController and abort it in the cleanup. Search inputs also abort the previous request when a new query starts, which prevents race conditions."

**7. How did you embed QuickSight securely? Filters?**
> "The frontend never has AWS credentials. It calls our backend, which uses the AWS SDK to call `GenerateEmbedUrlForRegisteredUser` (or `AnonymousUser`) for the current user and returns a short-lived embed URL. The frontend uses the `amazon-quicksight-embedding-sdk` to embed the dashboard in a container div, passing parameters like region or date range, and can update them later with `setParameters`. Data visibility is enforced with row-level security in QuickSight, and our domain is allow-listed in the QuickSight settings."

**8. Embed URL expiry?**
> "Embed URLs are short-lived and single-use. I request a fresh URL every time the dashboard component mounts, and on an expiry or load-error event I fetch a new one and re-embed. I never cache it."

---

## Bullet 5: Jest/RTL, 80% Coverage

**1. Unit vs integration?**
> "Unit tests for utils, reducers, selectors, custom hooks and presentational components. Integration tests for features: render the screen with a real store and router, mock only the network, and test a user flow like 'search a vendor, select it, submit the form'."

**2. What does 80% mean? Is it enough? Misleading?**
> "Jest reports statements, branches, functions and lines, and our threshold was 80% globally [on all four / on lines]. Coverage only shows that code *ran*, not that the assertions were meaningful. You can hit 100% with weak tests. I treat branch coverage as the most useful number, and focus on critical paths, edge cases and error states, rather than chasing a percentage on trivial code."

**3. How was it enforced?**
> "`coverageThreshold` in the Jest config, so the CI pipeline fails if coverage drops below 80%. PR reviews also check that new features come with tests."

**4. Mocking API calls?**
> "Either `jest.mock` on the service module (simple, fast) or MSW to intercept HTTP at the network level, so the real Axios and interceptors run. I prefer MSW for integration tests."

**5. Test for a data-fetching component?** → code in [03](03-Work-Experience-Questions.md). Say:
> "Mock the service, render, assert the loading state, then `await findByText` for the data. Separate tests cover the error state (`findByRole('alert')`) and the empty state."

**6. Testing Redux-connected components?**
> "A custom `renderWithProviders` that creates a fresh real store per test (with optional preloaded state) and wraps the Router and Theme. I assert on the UI, not on store internals, and test reducers and selectors separately as pure functions."

**7. Hard-to-test things?**
> "Timers (debounce): fake timers. File uploads: `userEvent.upload` with a `File` object. Scrolling and IntersectionObserver: jsdom doesn't do layout, so I mock `IntersectionObserver` or trigger the scroll handler with mocked `scrollTop`/`scrollHeight`. The QuickSight iframe: mock the embedding SDK module and assert it was called with the right URL and parameters. Browser APIs like `URL.createObjectURL` and `MediaRecorder`: stubs on `global`."

**8. TDD?**
> "Not strict TDD for everything. For logic-heavy code like utilities, reducers and the Secret Santa draw rules, I often write the tests first. For UI I usually write the component, then the tests, but before raising the PR, never 'later'."
