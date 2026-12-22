# 03 · Work Experience: Senior Software Engineer @ QBurst (Aug 2023 – Present)

> ✅ **Answers:** [08-Answers-Work-Experience.md](08-Answers-Work-Experience.md)

Each bullet → the questions it invites → an answer outline / code to whiteboard.

---

## Bullet 1: "Developed and maintained scalable React applications using Redux and RESTful APIs, ensuring seamless data flow across enterprise platforms."

**Questions**
1. How did you structure the Redux store? What went into Redux vs local state?
2. How did data flow from API → store → UI in your apps?
3. Classic Redux or Redux Toolkit? Thunks or RTK Query?
4. How did you handle loading/error states globally vs per feature?
5. What does "scalable" mean in your context?
6. How did you handle caching / avoid refetching the same data?
7. How did you normalise nested API data?
8. Have you faced performance issues with Redux? How did you fix them?
9. Would you choose Redux again today? Why or why not?

**Answer outline**
- Feature-based slices (`authSlice`, `rfpSlice`, …) created with `createSlice`.
- API calls live in a **service layer** (Axios), thunks call services, reducers handle `pending/fulfilled/rejected`.
- Components use typed hooks `useAppSelector` / `useAppDispatch`, and memoised selectors with `createSelector`.
- Global: auth/user, permissions, feature flags, shared lookups. Local: form inputs, modals, UI toggles.
- "Today I'd keep global client state in RTK/Zustand and move server state to RTK Query/TanStack Query for caching and dedupe."

```ts
// Typed hooks (TS + RTK)
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

---

## Bullet 2: "Built responsive, mobile-first user interfaces featuring chat, image uploads, rich text input, auto-scroll, and error handling."

**Questions**
1. How did you implement **auto-scroll** in the chat? How do you avoid scrolling when the user is reading older messages?
2. How did you implement **image uploads**? Preview before upload? Validation? Progress?
3. What **rich text editor** did you use? (Draft.js / Slate / Lexical / TipTap / Quill / react-markdown) Why? How do you sanitise output?
4. How did you handle **errors**: network failure, upload failure, server errors?
5. What does mobile-first mean? How did you handle the mobile keyboard pushing the input?
6. How would you handle thousands of chat messages?
7. Real-time: WebSocket, SSE, or polling? (For LLM responses: streaming via SSE / fetch ReadableStream)

**Auto-scroll: smart version (only stick to the bottom if the user is near the bottom)**
```tsx
function MessageList({ messages }: { messages: Message[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [stickToBottom, setStickToBottom] = useState(true);

  const onScroll = () => {
    const el = containerRef.current!;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setStickToBottom(distanceFromBottom < 80);       // user scrolled up → stop auto-scroll
  };

  useEffect(() => {
    if (stickToBottom) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, stickToBottom]);

  return (
    <div ref={containerRef} onScroll={onScroll} className="messages" aria-live="polite">
      {messages.map((m) => <MessageBubble key={m.id} message={m} />)}
      <div ref={bottomRef} />
    </div>
  );
}
```
Extras to mention: a "↓ New messages" button when not at the bottom, preserving scroll position when loading older messages at the top (measure `scrollHeight` before/after the prepend).

**Image upload with preview + validation + progress**
```tsx
function ImageUpload() {
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  const onSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return setError("Invalid type");
    if (file.size > 5 * 1024 * 1024) return setError("Max 5MB");

    const url = URL.createObjectURL(file);               // instant local preview
    setPreview(url);

    const form = new FormData();
    form.append("file", file);
    try {
      await api.post("/upload", form, {
        onUploadProgress: (p) => setProgress(Math.round((p.loaded * 100) / (p.total ?? 1))),
      });
    } catch {
      setError("Upload failed. Retry?");
    }
  };

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]); // avoid memory leak
  return <input type="file" accept="image/*" onChange={onSelect} />;
}
```
Mention: drag-and-drop, client-side compression, direct-to-S3 uploads with **presigned URLs** for large files, server-side validation (never trust the client).

---

## Bullet 3: "Engineered reusable UI components, including sidebars, modals, and tab navigation, adhering to accessibility best practices."

**Questions**
1. How do you design a reusable component API? How do you decide which props to expose?
2. Build a modal: walk me through it. How do you make it accessible?
3. How did you build tabs? Controlled or uncontrolled? Compound components?
4. How does the sidebar handle collapse, responsive behaviour, and active route?
5. How do you avoid "prop explosion" in reusable components?
6. Where do these components live, and how are they documented? (shared folder + Storybook)
7. Portals: why use one for modals?

**Accessible modal: key code**
```tsx
function Modal({ open, onClose, title, children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    triggerRef.current = document.activeElement;           // remember what opened it
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";                // scroll lock
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (triggerRef.current as HTMLElement)?.focus();          // return focus
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}
           ref={dialogRef} onClick={(e) => e.stopPropagation()}>
        <h2 id="modal-title">{title}</h2>
        {children}
        <button onClick={onClose} aria-label="Close">×</button>
      </div>
    </div>,
    document.body
  );
}
```
Also mention the **focus trap** (Tab cycles inside), or using the native `<dialog>` element / MUI `Dialog`, which handle this for you.

**Tabs: compound component pattern** → see [05-Design-Principles](../05-Design-Principles-Component-Design.md#composition-patterns). Keyboard: ←/→ moves between tabs, Home/End, roving `tabIndex`.

---

## Bullet 4: "Established centralized API service layers using Axios interceptors and integrated AWS QuickSight dashboards for embedded analytics."

**Questions**
1. Why a centralised API layer? What problems did it solve?
2. What did your **request interceptor** do? **Response interceptor**?
3. How did you handle token refresh when many requests fail with 401 at once?
4. How did you handle global errors (toasts, logout on 401, retry on network failure)?
5. How did you handle different base URLs per environment?
6. How did you cancel requests on unmount / route change?
7. How did you embed QuickSight? How is the embed URL secured? How do you pass filters/parameters?
8. What happens when the embed URL expires?

**Service layer structure**
```
src/shared/api/
├── httpClient.ts      # axios instance + interceptors
├── endpoints.ts       # URL constants
└── services/
    ├── userService.ts # getUsers(), updateUser()
    └── rfpService.ts
```
```ts
// httpClient.ts
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,       // per environment
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();               // from Keycloak / memory
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers["X-Request-Id"] = crypto.randomUUID();   // tracing
  return config;
});

http.interceptors.response.use(
  (res) => res,
  async (error) => {
    const status = error.response?.status;
    if (status === 401 && !error.config._retry) {
      error.config._retry = true;
      await refreshToken();                      // single shared promise to avoid a refresh storm
      return http(error.config);
    }
    if (status === 403) notify("You don't have permission");
    else if (!error.response) notify("Network error. Check your connection");
    else if (status >= 500) notify("Server error. Please try again");
    return Promise.reject(normalizeError(error));   // consistent error shape for the UI
  }
);

// services/userService.ts
export const userService = {
  getAll: (params?: UserQuery) => http.get<User[]>("/users", { params }).then((r) => r.data),
  update: (id: string, body: Partial<User>) => http.patch<User>(`/users/${id}`, body).then((r) => r.data),
};
```
**Benefits to say:** one place for auth headers, error handling, logging, base URL and timeouts; components never call Axios directly; easy to mock in tests; easy to swap implementations.

**QuickSight embedding**
```ts
import { createEmbeddingContext } from "amazon-quicksight-embedding-sdk";

const { embedUrl } = await http.get("/analytics/embed-url").then(r => r.data); // backend calls AWS SDK
const ctx = await createEmbeddingContext();
await ctx.embedDashboard(
  { url: embedUrl, container: containerRef.current!, height: "700px" },
  { parameters: [{ Name: "Region", Values: ["APAC"] }] }
);
```
- The **backend** generates the embed URL with IAM credentials (`GenerateEmbedUrlForRegisteredUser`), so AWS credentials never reach the browser.
- Embed URLs are short-lived and single-use → regenerate on expiry or reload.
- Row-level security (RLS) ensures users only see their own data.
- The domain must be allow-listed in QuickSight.

---

## Bullet 5: "Authored unit and integration tests with Jest and RTL, maintaining over 80% coverage; promoted to Senior…"

**Questions**
1. What do you unit test vs integration test?
2. What does 80% coverage mean: line, branch, function, statement? Is 80% enough? Can coverage be misleading?
3. How did you enforce coverage? (Jest `coverageThreshold` in CI)
4. How do you mock API calls? (jest.mock Axios / MSW)
5. Show me a test you'd write for a component that fetches data.
6. How do you test components connected to Redux?
7. What's hard to test? How did you handle it? (timers, QuickSight iframe, file uploads, scroll)
8. Do you write tests before or after code? (TDD?)

**Answer points**
- Coverage measures **what was executed**, not whether behaviour is correct. **Branch coverage** is the most meaningful number. I focus on critical paths and edge cases, not on chasing the percentage.
- Unit: utils, reducers, hooks, small components. Integration: a feature with store + router + mocked API (user flow).

```js
// jest.config.js
coverageThreshold: { global: { branches: 80, functions: 80, lines: 80, statements: 80 } }
```
```tsx
// Integration-style test with RTL + mocked service
jest.mock("../services/userService");
test("shows users after loading", async () => {
  (userService.getAll as jest.Mock).mockResolvedValue([{ id: "1", name: "Asha" }]);
  renderWithProviders(<UserList />);              // wraps Redux Provider, Router, Theme
  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  expect(await screen.findByText("Asha")).toBeInTheDocument();
});

test("shows error state", async () => {
  (userService.getAll as jest.Mock).mockRejectedValue(new Error("fail"));
  renderWithProviders(<UserList />);
  expect(await screen.findByRole("alert")).toHaveTextContent(/something went wrong/i);
});

test("submits form", async () => {
  const user = userEvent.setup();
  render(<LoginForm onSubmit={mockSubmit} />);
  await user.type(screen.getByLabelText(/email/i), "a@b.com");
  await user.click(screen.getByRole("button", { name: /sign in/i }));
  expect(mockSubmit).toHaveBeenCalledWith({ email: "a@b.com" });
});
```

**"Promoted to Senior"** → see [01-Intro](01-Intro-Summary-Behavioral.md#3-career--promotion-questions).
