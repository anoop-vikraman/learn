# 03 · React.js Questions

> Questions 1–8 from the LinkedIn interview set. Output-based questions live in [04-React-Output-Questions.md](04-React-Output-Questions.md).

---

## 1. What are Custom Hooks?

### The one-line answer

A custom hook is **a JavaScript function whose name starts with `use` and that calls other hooks**. It exists to extract and share *stateful logic* between components — not markup, not state itself.

### The two rules that make it a hook

1. The name must start with `use` — this is what tells React (and the linter) to apply the Rules of Hooks.
2. It may call other hooks, and only at the top level — no conditions, loops or nested functions.

### What it does and doesn't share

Each component that calls a custom hook gets its **own independent state**. Two components calling `useCounter()` do not share a counter — the hook shares *logic*, not *values*. (To share values, lift state up or use Context.)

### A simple one, fully written

```jsx
import { useState, useCallback } from "react";

export function useCounter(initialValue = 0, step = 1) {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => setCount((c) => c + step), [step]);
  const decrement = useCallback(() => setCount((c) => c - step), [step]);
  const reset = useCallback(() => setCount(initialValue), [initialValue]);

  return { count, increment, decrement, reset };
}
```

```jsx
function Counter() {
  const { count, increment, decrement, reset } = useCounter(0, 2);

  return (
    <>
      <span>{count}</span>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>−</button>
      <button onClick={reset}>Reset</button>
    </>
  );
}
```

### A more realistic one — `useLocalStorage`

```jsx
import { useState, useEffect, useCallback } from "react";

export function useLocalStorage(key, initialValue) {
  // lazy initialiser: reads storage ONCE, not on every render
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setStoredValue = useCallback(
    (newValue) => {
      setValue((prev) => {
        const resolved = newValue instanceof Function ? newValue(prev) : newValue;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch (e) {
          console.error("localStorage write failed", e);
        }
        return resolved;
      });
    },
    [key]
  );

  // keep tabs in sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === key && e.newValue !== null) setValue(JSON.parse(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [key]);

  return [value, setStoredValue];
}

// usage — identical API to useState
const [theme, setTheme] = useLocalStorage("theme", "light");
```

### Other hooks worth having memorised

```jsx
// Debounced value
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// Previous value
export function usePrevious(value) {
  const ref = useRef();
  useEffect(() => { ref.current = value; }, [value]);
  return ref.current;   // returns the value from the previous render
}

// Toggle
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle, setOn];
}

// Click outside (dropdowns, modals)
export function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => {
      if (!ref.current || ref.current.contains(e.target)) return;
      handler(e);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

// Media query
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);
    mql.addEventListener("change", onChange);
    setMatches(mql.matches);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
```

### Why custom hooks instead of HOCs / render props

| | HOC | Render props | Custom hook |
|---|---|---|---|
| Wrapper components in the tree | Yes | Yes | **No** |
| "Wrapper hell" in DevTools | Yes | Yes | No |
| Prop-name collisions | Yes | No | No |
| Composing several | Awkward nesting | Deep nesting | Just call them in a row |
| Typing with TS | Painful | OK | Natural |

```jsx
// Composing is trivial
function SearchPage() {
  const [query, setQuery] = useLocalStorage("q", "");
  const debouncedQuery = useDebounce(query, 400);
  const { data, loading, error } = useFetch(`/api/search?q=${debouncedQuery}`);
  const isMobile = useMediaQuery("(max-width: 768px)");
  // ...
}
```

### Interview follow-ups

- *"Does a custom hook have to return something?"* → No. `useClickOutside` and `useDocumentTitle` return nothing; they just run an effect.
- *"Can a custom hook be called conditionally?"* → No — it calls hooks internally, so it's bound by the same rules.
- *"Why must it start with `use`?"* → It's a convention the `eslint-plugin-react-hooks` linter and the React compiler rely on to verify the Rules of Hooks. Without it, violations go undetected.
- *"Do two components using the same hook share state?"* → No. Each call site gets its own state. Use Context or a store for shared state.

---

## 2. API integration with loading, via a Custom Hook reused in two components

This is the one they usually ask you to **write on the spot**. Here is a complete, production-shaped answer.

### The hook — `useFetch`

```jsx
// hooks/useFetch.js
import { useState, useEffect, useCallback, useRef } from "react";

export function useFetch(url, options = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  // keep options out of the dependency array (a new object literal every render
  // would re-fire the effect forever)
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [reloadFlag, setReloadFlag] = useState(0);
  const refetch = useCallback(() => setReloadFlag((n) => n + 1), []);

  useEffect(() => {
    if (!url) return;

    const controller = new AbortController();
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(url, { ...optionsRef.current, signal: controller.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        const json = await res.json();
        if (!cancelled) setData(json);
      } catch (err) {
        // an aborted request is not an error the UI should show
        if (err.name !== "AbortError" && !cancelled) {
          setError(err.message);
          setData(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    // cleanup: cancels the in-flight request on unmount or when `url` changes
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [url, reloadFlag]);

  return { data, loading, error, refetch };
}
```

**Why each piece is there — say these out loud:**

| Piece | Reason |
|---|---|
| `AbortController` | Cancels the request when the component unmounts or `url` changes — prevents wasted bandwidth and **race conditions** (a slow request for page 1 resolving *after* page 2) |
| `cancelled` flag | Belt and braces against setting state after unmount |
| `if (!res.ok) throw` | `fetch` does **not** reject on 404/500 — you must check `res.ok` yourself |
| `optionsRef` | An object literal passed as a prop is a new reference every render; putting it in the dep array causes an infinite loop |
| `finally` | `loading` is cleared on both success and failure |
| `refetch` | Lets the UI retry without remounting |
| `setLoading(Boolean(url))` | No flash of "loading" when there's nothing to fetch |

### Component 1 — Users list

```jsx
// components/UserList.jsx
import { useFetch } from "../hooks/useFetch";

export default function UserList() {
  const { data: users, loading, error, refetch } = useFetch("/api/users");

  if (loading) return <Spinner label="Loading users…" />;
  if (error)
    return (
      <ErrorState message={error} onRetry={refetch} />
    );
  if (!users?.length) return <EmptyState message="No users yet" />;

  return (
    <ul>
      {users.map((u) => (
        <li key={u.id}>
          {u.name} — <small>{u.email}</small>
        </li>
      ))}
    </ul>
  );
}
```

### Component 2 — Products grid (the *same* hook, different shape of UI)

```jsx
// components/ProductGrid.jsx
import { useState } from "react";
import { useFetch } from "../hooks/useFetch";

export default function ProductGrid({ category }) {
  const [page, setPage] = useState(1);
  const { data, loading, error } = useFetch(
    `/api/products?category=${category}&page=${page}`
  );

  return (
    <section>
      <h2>{category}</h2>

      {loading && <SkeletonGrid count={6} />}
      {error && <p role="alert">Couldn't load products: {error}</p>}

      <div className="grid">
        {data?.items.map((p) => (
          <article key={p.id}>
            <img src={p.image} alt={p.name} loading="lazy" />
            <h3>{p.name}</h3>
            <p>₹{p.price}</p>
          </article>
        ))}
      </div>

      <button disabled={page === 1 || loading} onClick={() => setPage((p) => p - 1)}>
        Previous
      </button>
      <button disabled={loading || !data?.hasMore} onClick={() => setPage((p) => p + 1)}>
        Next
      </button>
    </section>
  );
}
```

**The reuse point to make explicitly:** both components get fetching, loading, error handling, cancellation and race-condition safety from the same 40 lines. Each still renders completely differently — a list vs a paginated grid with skeletons. That's the separation: the hook owns *how data arrives*, the component owns *how it looks*.

### Shared helper components

```jsx
const Spinner = ({ label }) => (
  <div role="status" aria-live="polite">
    <span className="spinner" aria-hidden="true" />
    {label}
  </div>
);

const ErrorState = ({ message, onRetry }) => (
  <div role="alert">
    <p>{message}</p>
    <button onClick={onRetry}>Retry</button>
  </div>
);
```

### The generic version — `useApi` with manual triggering (POST/PUT/DELETE)

```jsx
export function useApi(apiFn) {
  const [state, setState] = useState({ data: null, loading: false, error: null });

  const execute = useCallback(
    async (...args) => {
      setState({ data: null, loading: true, error: null });
      try {
        const data = await apiFn(...args);
        setState({ data, loading: false, error: null });
        return data;
      } catch (error) {
        setState({ data: null, loading: false, error: error.message });
        throw error;
      }
    },
    [apiFn]
  );

  return { ...state, execute };
}

// usage
const { loading, error, execute: createUser } = useApi(api.createUser);

<form onSubmit={async (e) => { e.preventDefault(); await createUser(formData); }}>
  <button disabled={loading}>{loading ? "Saving…" : "Save"}</button>
</form>
```

### What to say at the end (this is what senior candidates add)

> "This is the right answer for an interview and fine for a small app. In production I'd use **TanStack Query** or **RTK Query** instead — they give you caching, request deduplication, stale-while-revalidate, retries with backoff, pagination helpers, optimistic updates and devtools. A hand-rolled `useFetch` re-fetches on every mount and has no cache, so two components asking for the same URL make two requests."

```jsx
// what it becomes with TanStack Query
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ["users"],
  queryFn: () => fetch("/api/users").then((r) => r.json()),
  staleTime: 60_000,
});
```

### Interview follow-ups

- *"What happens if the component unmounts mid-request?"* → Without cleanup, React 17 warned about setting state on an unmounted component; React 18+ no longer warns, but you still waste the request and risk a stale write. `AbortController` + a cancelled flag handles it.
- *"How do you avoid the race condition?"* → Either abort the previous request, or ignore responses that aren't for the latest request (compare a request id / the `url` in a ref).
- *"Why not just `useEffect` inside each component?"* → You'd duplicate the loading/error/cancel logic in every component and fix bugs in N places.

---

## 3. State vs Props

### The one-line answer

**Props** are data passed *into* a component by its parent — read-only. **State** is data a component *owns and manages* — mutable through a setter, and changing it triggers a re-render.

### Comparison table

| | Props | State |
|---|---|---|
| Who owns it | The **parent** | The **component itself** |
| Mutable? | No — read-only inside the child | Yes, via `setState`/the setter |
| Set by | Parent, in JSX | The component, via `useState`/`useReducer` |
| Triggers re-render | When the parent re-renders with new props | When the setter is called with a new value |
| Initial value | Passed in | Set in `useState(initial)` |
| Available in | Every component | Only components that declare it |
| Analogy | Function **arguments** | Function **local variables** that persist |
| Pure functions | Component is pure w.r.t. props | State makes a component stateful |

### Example showing both

```jsx
// Parent OWNS the state
function TodoApp() {
  const [todos, setTodos] = useState([]);       // state
  const [filter, setFilter] = useState("all");  // state

  const toggle = (id) =>
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  return (
    <TodoList
      todos={todos}      // ↓ props
      filter={filter}    // ↓ props
      onToggle={toggle}  // ↓ props (callback — how the child talks UP)
    />
  );
}

// Child RECEIVES props — it can't change `todos` itself
function TodoList({ todos, filter, onToggle }) {
  const [expanded, setExpanded] = useState(null);   // its OWN state, local concern

  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  return visible.map((t) => (
    <TodoItem key={t.id} todo={t} onToggle={onToggle} isExpanded={expanded === t.id} />
  ));
}
```

### Props are read-only — and why

```jsx
function Bad({ count }) {
  count = count + 1;          // ❌ no re-render, and it lies to the parent
  props.count = 5;            // ❌ TypeError in strict mode
  return <p>{count}</p>;
}

function Good({ count, onIncrement }) {
  return <button onClick={onIncrement}>{count}</button>;   // ✅ ask the owner to change it
}
```

React's model is **one-way data flow**: data flows down through props, events flow up through callbacks. This is what makes a bug traceable — you can always find the one component that owns a piece of state.

### Derived state — don't duplicate props into state

```jsx
// ❌ The classic anti-pattern: props copied into state go stale
function Bad({ user }) {
  const [name, setName] = useState(user.name);   // never updates when `user` changes
  return <p>{name}</p>;
}

// ✅ Just use the prop
function Good({ user }) {
  return <p>{user.name}</p>;
}

// ✅ If you genuinely need to reset state when a prop changes, use `key`
<UserForm key={user.id} user={user} />   // changing the key remounts with fresh state
```

### `key` is special

`key` and `ref` are **not** passed through as props — React consumes them itself. `props.key` is `undefined`.

### Where to put state — the decision

Ask: *"who needs this?"*
- One component → local `useState`.
- A component and its children → the common parent (**lift state up**), passed down as props.
- Many components across the tree → Context (low-frequency, e.g. theme, auth) or a store (Zustand / Redux Toolkit) for frequently-changing shared state.
- It came from the server → a server-state library (TanStack Query / RTK Query), not `useState`.

### Interview follow-ups

- *"Can a child change props?"* → No. It can call a callback prop that asks the owner to change its state.
- *"What is `children`?"* → A special prop holding whatever is between the open and close tags: `<Card>hello</Card>` → `props.children === "hello"`.
- *"Are props immutable or just conventionally read-only?"* → React freezes the props object in development, and mutating it in production breaks memoization and `StrictMode` double-invocation assumptions. Treat them as immutable.
- *"State vs ref?"* → `useRef` persists across renders but **does not** trigger one. Use it for DOM nodes, timer ids and any value the UI doesn't display.

---

## 4. What is the Virtual DOM?

### The one-line answer

The Virtual DOM is a **lightweight JavaScript object tree that mirrors the real DOM**. React renders to it, **diffs** the new tree against the previous one, and then applies the **minimum set of real DOM mutations** needed. Batching the changes and avoiding unnecessary DOM reads is what makes it fast.

### What a VDOM node actually looks like

```jsx
// JSX
const el = <div className="box"><span>Hi</span></div>;

// compiles to
React.createElement("div", { className: "box" },
  React.createElement("span", null, "Hi")
);

// which produces a plain object
{
  type: "div",
  props: {
    className: "box",
    children: { type: "span", props: { children: "Hi" } }
  },
  key: null,
  ref: null,
}
```

Creating this object is cheap — it's just allocation. Touching the real DOM is expensive: each property write can invalidate style, trigger layout, and force the browser to recalculate geometry.

### The three phases

1. **Render (trigger)** — state changes, React calls your component function, producing a new VDOM tree.
2. **Reconciliation (diff)** — React compares new tree vs old tree and builds a list of changes ("effects").
3. **Commit** — React applies those changes to the real DOM in one synchronous pass, then runs layout effects and then passive effects.

```
setState()
   │
   ▼
Render phase  → new VDOM tree  →  diff against previous  →  effect list
   │                                                            │
   │  (interruptible in React 18 concurrent mode)               │
   ▼                                                            ▼
Commit phase  →  minimal real-DOM mutations  →  useLayoutEffect  →  paint  →  useEffect
```

### The diffing heuristics (O(n), not O(n³))

A general tree-diff is O(n³). React gets to O(n) with two assumptions:

**1. Different element types produce different trees — tear down and rebuild.**

```jsx
// before
<div><Counter /></div>
// after
<span><Counter /></span>
// → React DESTROYS the whole subtree, including Counter's state, and rebuilds it
```

This is why conditional wrappers destroy state:

```jsx
// ❌ Input loses its value every time isWide flips
{isWide ? <div><input /></div> : <span><input /></span>}
```

**2. Keys tell React which children are the same across renders.**

```jsx
// ❌ index as key — inserting at the top re-associates every item
{items.map((item, i) => <Row key={i} item={item} />)}

// ✅ stable id
{items.map((item) => <Row key={item.id} item={item} />)}
```

With index keys, prepending an item makes React think every row changed its content — so inputs keep the wrong values, checkboxes tick the wrong rows, and animations restart. With stable keys React recognises a single insertion and moves the rest.

### Why it's actually faster (be precise here)

A common mistake is to say "the Virtual DOM is faster than the DOM." It isn't — it's an *extra* step. What it buys you:

1. **Batching** — many `setState` calls in one event become one DOM update, one layout, one paint. (React 18 batches across promises and timeouts too, via automatic batching.)
2. **Minimal mutations** — it writes only what changed, rather than you re-rendering `innerHTML` wholesale.
3. **No layout thrashing** — your code never reads from the DOM between writes.
4. **Declarative code** — you write *what* the UI should be, not *how* to get there from the current state. This is the real win: hand-tuned imperative DOM code can be faster, but it's unmaintainable at scale.
5. **Platform independence** — the same reconciler drives React Native, react-three-fiber, react-pdf. The VDOM is a renderer-agnostic description of UI.

### Virtual DOM vs Shadow DOM vs Incremental DOM

| | What it is |
|---|---|
| **Virtual DOM** | React's in-memory tree + diffing (a library technique) |
| **Shadow DOM** | A browser feature for encapsulating DOM and CSS inside a Web Component — completely unrelated, just a similar name |
| **Incremental DOM** | Angular Ivy's approach — instructions that mutate the DOM directly, less memory, no diff tree |
| **No VDOM at all** | Svelte and SolidJS compile to fine-grained updates that touch exactly the right node — faster still, because there's nothing to diff |

### React Fiber (worth one sentence)

Fiber is the reconciler rewrite (React 16+) that made the render phase **interruptible**. Each node becomes a "fiber" — a unit of work with a pointer to its parent, child and sibling — so React can pause mid-render, let a higher-priority update (like typing) through, and resume. This is what powers `startTransition`, `useDeferredValue`, Suspense and concurrent rendering.

```jsx
const [isPending, startTransition] = useTransition();

const onChange = (e) => {
  setQuery(e.target.value);                       // urgent — must feel instant
  startTransition(() => setResults(search(e.target.value))); // can be interrupted
};
```

### Interview follow-ups

- *"Does React re-render the whole tree on every state change?"* → It re-*renders* (calls the function for) the component and its descendants, but only *commits* the DOM differences. `React.memo`, `useMemo` and `useCallback` reduce the render work itself.
- *"What triggers a re-render?"* → State change, prop change, parent re-render, context value change, or a forced update. Note: React bails out if `Object.is(next, prev)` for the state.
- *"Why do I need `key` on lists?"* → See above — identity across renders.
- *"Is the Virtual DOM in the browser?"* → No, it's plain JS objects on the heap.

---

## 5. How do you optimize images in a React application?

A broad question — answer it in **layers**, from format to delivery to React specifics. This is a strong place to show production experience.

### 1. Format and compression

| Format | Use for | Saving vs JPEG |
|---|---|---|
| **AVIF** | Photos — best compression | ~50% |
| **WebP** | Photos, wide support, the safe default | ~30% |
| **SVG** | Icons, logos, illustrations — vector, infinitely scalable, tiny | — |
| JPEG | Fallback for photos | baseline |
| PNG | Only when you need lossless or transparency and SVG won't do | larger |

```jsx
// Serve modern formats with a fallback — the browser picks the first it supports
<picture>
  <source srcSet="/hero.avif" type="image/avif" />
  <source srcSet="/hero.webp" type="image/webp" />
  <img src="/hero.jpg" alt="Product hero" width={1200} height={600} />
</picture>
```

### 2. Responsive images — don't ship a 2000px image to a phone

```jsx
<img
  src="/photo-800.jpg"
  srcSet="/photo-400.jpg 400w, /photo-800.jpg 800w, /photo-1600.jpg 1600w"
  sizes="(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 600px"
  alt="Landscape"
  width={800}
  height={600}
/>
```
`srcSet` lists the candidates with their real widths; `sizes` tells the browser how wide the image will *display* so it can pick before CSS is applied.

### 3. Lazy loading

```jsx
// Native — one attribute, no JS, no library
<img src="/photo.jpg" loading="lazy" decoding="async" alt="" width={400} height={300} />

// Above-the-fold hero: the OPPOSITE — load it as early as possible
<img src="/hero.jpg" loading="eager" fetchPriority="high" alt="" />
<link rel="preload" as="image" href="/hero.webp" />   // in <head>
```

> Never lazy-load your LCP (Largest Contentful Paint) image — it directly delays the metric Google measures.

For finer control (e.g. a custom placeholder), `IntersectionObserver`:

```jsx
function LazyImage({ src, alt, ...rest }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }   // start loading before it enters the viewport
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={{ aspectRatio: "16 / 9", background: "#eee" }}>
      {isVisible && <img src={src} alt={alt} {...rest} />}
    </div>
  );
}
```

### 4. Prevent layout shift (CLS)

Always set `width` and `height` (or `aspect-ratio`). The browser then reserves the space before the bytes arrive, so content doesn't jump.

```jsx
<img src="/photo.jpg" width={800} height={600} alt="" style={{ width: "100%", height: "auto" }} />
```
A **blur-up placeholder** (a tiny base64 LQIP) makes the wait feel shorter:

```jsx
<img
  src={blurDataUrl}
  data-src={fullSrc}
  style={{ filter: "blur(20px)", transition: "filter .3s" }}
  onLoad={(e) => (e.target.style.filter = "none")}
/>
```

### 5. A CDN / image service — the biggest single win

Cloudinary, imgix, Cloudflare Images or an S3 + CloudFront pipeline will resize, re-format and compress **on the fly** from one source image, and cache it at the edge:

```jsx
const cdn = (src, w, fmt = "auto") =>
  `https://res.cloudinary.com/demo/image/fetch/f_${fmt},q_auto,w_${w}/${src}`;

<img
  src={cdn(src, 800)}
  srcSet={`${cdn(src, 400)} 400w, ${cdn(src, 800)} 800w, ${cdn(src, 1600)} 1600w`}
  sizes="(max-width: 600px) 100vw, 800px"
  alt=""
/>
```

### 6. Build-time optimization

```bash
# Vite
npm i -D vite-plugin-image-optimizer   # or vite-imagetools for ?w=400&format=webp imports
```
```js
// vite.config.js
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
export default { plugins: [ViteImageOptimizer({ jpg: { quality: 80 }, png: { quality: 80 } })] };
```
Also: **don't `import` large images into your JS bundle** unless they're tiny — an inlined base64 image can't be cached separately and bloats the bundle. Keep a sensible `assetsInlineLimit` (Vite's default is 4 KB).

### 7. Next.js — the framework answer

```jsx
import Image from "next/image";

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority                 // preloads; use on the LCP image only
  placeholder="blur"
  blurDataURL={tinyBase64}
  sizes="(max-width: 768px) 100vw, 1200px"
  quality={80}
/>
```
`next/image` gives you automatic AVIF/WebP conversion, responsive `srcSet`, lazy loading, a blur placeholder, and reserved space — all four of the layers above in one component.

### 8. Caching

```
Cache-Control: public, max-age=31536000, immutable
```
Pair long cache lifetimes with **content-hashed filenames** (`photo.a3f9c1.webp`) so a new image gets a new URL rather than needing a cache bust.

### 9. Icons: stop shipping images

Use an SVG sprite or inline SVG React components instead of PNG icons. They're a fraction of the size, scale on retina, and can be recoloured with CSS `currentColor`.

```jsx
const CheckIcon = (props) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
  </svg>
);
```

### 10. Accessibility and measurement (don't forget these)

- A meaningful `alt` for content images, `alt=""` for decorative ones.
- Measure with **Lighthouse**, **WebPageTest** and the **Chrome DevTools Coverage/Network** panels; watch **LCP** and **CLS** in real-user monitoring.

### The 30-second version for the interview

> "Right format (AVIF/WebP, SVG for icons) → right size (`srcSet` + `sizes`, never ship a 2000px image to a phone) → right time (`loading="lazy"` below the fold, `fetchPriority=high` and preload for the LCP image) → right place (a CDN that transforms and caches at the edge) → and always `width`/`height` to avoid layout shift. In Next.js, `next/image` does most of that for you. Then I'd verify with Lighthouse rather than guessing."

---

## 6. How do you prevent code duplication in a React project?

Answer this across **three levels**: code, process, and tooling.

### 1. Component composition

```jsx
// ❌ Five near-identical buttons
function PrimaryButton({ children }) { return <button className="btn primary">{children}</button>; }
function DangerButton({ children }) { return <button className="btn danger">{children}</button>; }

// ✅ One component, driven by props
function Button({ variant = "primary", size = "md", children, ...rest }) {
  return <button className={cn("btn", `btn--${variant}`, `btn--${size}`)} {...rest}>{children}</button>;
}
```

**Compound components** for layout that repeats with different content:

```jsx
function Card({ children, className }) { return <div className={cn("card", className)}>{children}</div>; }
Card.Header = ({ children }) => <div className="card__header">{children}</div>;
Card.Body   = ({ children }) => <div className="card__body">{children}</div>;
Card.Footer = ({ children }) => <div className="card__footer">{children}</div>;

<Card>
  <Card.Header><h3>Title</h3></Card.Header>
  <Card.Body>Anything at all</Card.Body>
  <Card.Footer><Button>Save</Button></Card.Footer>
</Card>
```

**`children` and slot props** beat prop explosion. If a component has 15 boolean props, you probably needed composition.

### 2. Custom hooks for repeated logic

The single biggest source of duplication in React is **stateful logic**, not markup. Every "I've written this `useEffect` before" is a hook waiting to happen: `useFetch`, `useForm`, `useDebounce`, `usePagination`, `useLocalStorage`, `usePermissions`.

```jsx
// Before: fetch + loading + error, copy-pasted into 9 components
// After:
const { data, loading, error } = useFetch("/api/users");
```

### 3. A shared UI library / design system

```
src/
  components/
    ui/            ← Button, Input, Modal, Table, Toast — dumb, reusable, no business logic
    features/      ← UserList, Checkout — composed from ui/, owns business logic
  hooks/
  lib/             ← api client, formatters, validators
  utils/
```
Or adopt **shadcn/ui** / Radix primitives rather than rebuilding a modal for the fourth time. In a multi-app org: publish the library as a versioned package in a **monorepo** (Nx, Turborepo, pnpm workspaces) so apps share one source of truth.

### 4. Generic, data-driven components

```jsx
// One <DataTable /> instead of UserTable, OrderTable, ProductTable
<DataTable
  columns={[
    { key: "name", header: "Name", render: (r) => <strong>{r.name}</strong> },
    { key: "email", header: "Email" },
    { key: "actions", header: "", render: (r) => <RowActions id={r.id} /> },
  ]}
  rows={users}
  onSort={handleSort}
/>

// Config-driven forms instead of ten hand-written forms
<Form schema={userSchema} onSubmit={save} />
```

### 5. Centralise the cross-cutting concerns

```js
// lib/api.js — ONE axios instance, interceptors in one place
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401) redirectToLogin();
  return Promise.reject(error);
});
```
Same for: constants (`constants/routes.js`), formatters (`utils/format.js`), validation schemas (Zod/Yup, shared with the backend if it's TS end-to-end), and types (`types/`).

### 6. Utilities and the DRY line

```js
// utils/format.js
export const formatCurrency = (n, c = "INR") =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: c }).format(n);
export const formatDate = (d) => new Intl.DateTimeFormat("en-IN").format(new Date(d));
```

**But know where DRY stops.** Say this out loud — it's what separates a mid from a senior answer:

> "DRY is about duplicating *knowledge*, not duplicating *characters*. Two pieces of code that look alike but change for different reasons should stay separate — abstracting them creates a component with a dozen flags that nobody can safely change. The rule of thumb I use is **three strikes**: duplicate once, notice the second, abstract on the third, when I can actually see the shape of the variation. Premature abstraction is more expensive than a little duplication."

### 7. Tooling that catches duplication for you

| Tool | What it does |
|---|---|
| **ESLint** (`no-duplicate-imports`, `sonarjs/no-identical-functions`) | Flags duplicated logic at lint time |
| **jscpd** | Copy-paste detector; fail CI above a threshold |
| **SonarQube / CodeClimate** | Duplication % as a tracked metric in the PR |
| **Knip / depcheck** | Finds dead and duplicated exports |
| **TypeScript** | Shared types are a single source of truth; a duplicated interface shows up as a mismatch |
| **Storybook** | Makes the existing components *discoverable*, so people stop rewriting them |
| **Plop / Hygen** | Scaffolds components from one template, so structure doesn't drift |

### 8. Process

- **Code review** — "we already have a `<Modal />`" is the cheapest fix there is.
- **Storybook as the catalogue** — most duplication happens because nobody knew the component existed.
- **A `CONTRIBUTING.md`** describing where things live.
- **Pair/mob on the shared library** so more than one person knows it.

### The 30-second version

> "Extract repeated markup into composable components and repeated logic into custom hooks; keep a shared `ui/` library and a single API client so cross-cutting concerns live in one place; use TypeScript and Storybook so shared code is discoverable; and enforce it with jscpd/Sonar in CI and in code review. But I apply the rule of three — I'd rather have a little duplication than the wrong abstraction."

---

## 7. How do you minimize pipeline issues during deployment?

They want to hear that you've actually run a CI/CD pipeline, not just read about one. Structure the answer as **shift left → gate → deploy safely → observe → recover**.

### 1. Catch it before CI — shift left

```jsx
// .husky/pre-commit → lint-staged
{
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": ["prettier --write"]
  }
}
```
- **Husky + lint-staged** for lint/format on commit; **commitlint** for conventional commits.
- **`tsc --noEmit`** on pre-push — type errors should never reach CI.
- Run the **same commands locally as in CI** (`npm run ci`), so "works on my machine" can't happen.

### 2. A fast, reliable pipeline

```yaml
# .gitlab-ci.yml (or GitHub Actions equivalent)
stages: [install, validate, test, build, deploy]

install:
  script: npm ci                 # NEVER `npm install` in CI — ci respects the lockfile exactly
  cache:
    key:
      files: [package-lock.json] # cache keyed on the lockfile, not the branch
    paths: [node_modules, .npm]

validate:
  parallel:                      # run independent checks concurrently
    matrix:
      - CHECK: [lint, typecheck, format]
  script: npm run $CHECK

test:
  script: npm run test -- --coverage --maxWorkers=2
  coverage: '/All files\s*\|\s*([\d.]+)/'
  artifacts:
    reports: { junit: junit.xml }

build:
  script: npm run build
  artifacts:
    paths: [dist]
    expire_in: 1 week

deploy:
  script: ./scripts/deploy.sh
  environment: { name: production, url: https://app.example.com }
  when: manual                   # a human presses the button for prod
  only: [main]
```

Key points to name:
- **`npm ci`, not `npm install`** — installs exactly the lockfile, deletes `node_modules` first, and is faster. The single most common source of "it built yesterday".
- **Pin versions**: commit the lockfile, pin the Node version (`.nvmrc` / `engines`), pin action/image versions by SHA — not `@latest`.
- **Cache** `node_modules` and the build cache, keyed by the lockfile hash.
- **Parallelise** independent jobs; **fail fast** on lint before paying for the test suite.
- **Artifacts** — build **once**, deploy the *same* artifact to every environment. Never rebuild per environment.

### 3. Gates before anything reaches production

- Branch protection: no direct pushes to `main`, required approvals, required status checks.
- **Preview/ephemeral environments** per PR (Vercel/Netlify previews, or a review app) so reviewers see the change running.
- Automated checks that mirror real risk: unit → integration → a **small** E2E smoke suite (Playwright/Cypress) on the critical paths only. A 400-test E2E suite that's flaky gets ignored; 10 reliable ones get trusted.
- **Bundle-size budgets** — fail the build if the main chunk grows past a threshold (`size-limit`, `bundlesize`).
- **Security**: `npm audit --audit-level=high`, Dependabot/Renovate, secret scanning (gitleaks), SAST.
- **Accessibility**: `axe-core` in CI on key pages.

### 4. Make environment config impossible to get wrong

```js
// config/env.js — validate at BOOT, not at the first 500
import { z } from "zod";

const schema = z.object({
  VITE_API_URL: z.string().url(),
  VITE_AUTH_DOMAIN: z.string().min(1),
  VITE_ENV: z.enum(["local", "dev", "sit", "uat", "prod"]),
});

export const env = schema.parse(import.meta.env);   // fails the BUILD on a missing var
```
- Secrets in the CI secret store / a vault, **never** in the repo and never in a client bundle (anything in `VITE_*` or `NEXT_PUBLIC_*` ships to the browser).
- Keep environments **as identical as possible** — same Docker base image, same Node version, same build command. Drift between dev and prod is where most "pipeline issues" actually come from.

### 5. Deploy safely rather than hopefully

| Strategy | What it gives you |
|---|---|
| **Blue-green** | Deploy to an idle environment, smoke-test it, then flip the router. Rollback = flip back. |
| **Canary** | 5% of traffic → watch metrics → ramp to 100%. Catches issues real users hit that tests don't. |
| **Rolling** | Replace instances a few at a time; no downtime, slower rollback. |
| **Feature flags** | Deploy the code dark, enable the feature separately. **Decouples deploy from release** — the single most effective risk reducer. |

```jsx
// A bad release becomes a config change, not a redeploy
{useFlag("new-checkout") ? <CheckoutV2 /> : <CheckoutV1 />}
```

- **Automated rollback** — if the health check or error rate fails post-deploy, revert automatically.
- **Database migrations are the hard part**: make them backwards-compatible (expand → migrate → contract), never in the same release as the code that depends on them.
- **Cache busting** — hashed filenames + a correct `Cache-Control` on `index.html` (`no-cache`), otherwise users keep a stale shell pointing at deleted chunks. Handle the "new version available, reload" case explicitly; a lazy-loaded chunk 404ing after a deploy is a classic SPA bug.

### 6. Observe

- **Post-deploy smoke test** automatically, against the real environment.
- **Health check endpoint** and a synthetic monitor.
- **Error tracking** (Sentry) with the **release version and sourcemaps uploaded**, so a stack trace is readable and you can see "errors started at release 1.4.2".
- **RUM / Web Vitals** so a performance regression is visible, not just a crash.
- **Alerting** on error rate and latency, not just on "the deploy job turned red".

### 7. Recover

- **Every deploy must be revertible in one step.** Keep the previous artifact; `git revert` + redeploy, or flip blue-green.
- Keep a short **runbook** and do a blameless **post-mortem** that produces one concrete pipeline change.

### The 30-second version

> "Shift checks left so CI isn't where you discover a lint error — husky, lint-staged, `tsc --noEmit`. Make the pipeline deterministic: `npm ci`, a committed lockfile, pinned Node and pinned images, caching keyed on the lockfile, and build the artifact **once** and promote the same one through environments. Gate on lint, types, tests, a small reliable E2E smoke suite, bundle budgets and `npm audit`, with preview environments per PR. Then deploy behind feature flags with blue-green or a canary so a release is reversible in one step, validate env vars at build time, and watch Sentry and Web Vitals with the release tagged. Most 'pipeline issues' are really environment drift or a non-deterministic install, so that's where I'd look first."

---

## 8. What is the purpose of a SIT environment?

### The one-line answer

**SIT = System Integration Testing.** It is the first environment where all the independently-developed pieces — your frontend, every backend service, the database, the auth provider, third-party APIs and message queues — are deployed **together** and tested **as one system**, to verify that the interfaces between them actually work.

### Where it sits in the promotion path

```
Local → DEV → SIT → UAT → (Staging/Pre-prod) → PRODUCTION
```

| Env | Who uses it | What is being verified | Data |
|---|---|---|---|
| **Local** | One developer | My change compiles and works | Mocks / seed |
| **DEV** | Developers | Latest code integrates and deploys | Throwaway, frequently reset |
| **SIT** | QA + devs | **Services talk to each other correctly** — contracts, end-to-end flows | Synthetic test data, controlled |
| **UAT** | Business users / product / client | **Does it meet the requirement?** Acceptance sign-off | Production-like, masked |
| **Staging** | Release engineers | Final rehearsal — prod-identical infra, perf, smoke | Prod-like / masked copy |
| **PROD** | Real users | — | Real |

### What SIT is specifically for

1. **Interface and contract verification** — the API shapes the frontend assumed vs the ones the backend actually returns. Field renamed from `userName` to `user_name`? SIT catches it; unit tests with mocks never will.
2. **End-to-end business flows across services** — register → verify email → log in → browse → add to cart → pay → receive confirmation, touching five services and a queue.
3. **Real third-party integrations** — payment gateway sandbox, SSO/Keycloak, SMS, analytics, S3. These are stubbed locally and are a huge source of production surprises.
4. **Data flow and consistency** — does the record written by Service A appear correctly in Service B's read model? Are events actually consumed?
5. **Error and edge-case propagation** — what does the UI show when the downstream service returns a 503, times out, or rate-limits?
6. **Authentication and authorization end to end** — token issuance, refresh, expiry, roles, protected routes against the real identity provider.
7. **Config and deployment validation** — the same artifact, deployed with real environment config, against real service URLs.

### Why you can't skip it

- **Local mocks lie.** A mocked endpoint returns what you *assumed*; SIT returns what the service *does*.
- **Teams ship independently.** Frontend and backend are usually on different sprints; SIT is where their assumptions meet.
- **It's the cheapest place to find integration bugs.** A contract mismatch found in SIT costs an afternoon; in production it costs an incident.
- **UAT needs a working system.** Business users testing in UAT should be judging the *requirement*, not tripping over broken plumbing. SIT protects UAT's time.

### What a frontend engineer actually does in SIT

```js
// .env.sit
VITE_API_URL=https://api-sit.company.com
VITE_AUTH_DOMAIN=https://keycloak-sit.company.com
VITE_ENV=sit
VITE_ENABLE_DEBUG=true
```
- Point the build at SIT service URLs and deploy the **same artifact** that will go to prod.
- Run the E2E/regression suite (Playwright/Cypress) against SIT in CI nightly.
- Verify API contracts, error states, loading states, token refresh, CORS, and feature flags with real backends.
- Raise defects against the *interface*, with the actual request/response attached.

### Interview follow-ups

- *"SIT vs UAT?"* → SIT asks **"do the parts work together?"** and is run by **QA/engineering** against technical criteria. UAT asks **"does this solve the business problem?"** and is run by **business users/clients** against acceptance criteria. SIT is a technical gate; UAT is a sign-off gate.
- *"SIT vs Staging?"* → SIT focuses on inter-service correctness; staging is the final **production-identical** rehearsal (same infra, scale, data volume) used for performance tests and release dry-runs. Smaller organisations often merge the two.
- *"Do you need SIT if you have contract testing?"* → Contract tests (Pact) catch schema drift much earlier and much faster, and they reduce how much SIT has to carry — but they don't verify real latency, real auth, real queues, real config or multi-service flows. They complement SIT; they don't replace it.
- *"What if a bug only appears in SIT?"* → Reproduce it with the real request/response, decide whether it's a contract defect or an assumption defect, fix it, **and add a contract or integration test** so it's caught earlier next time.
- *"How is test data managed?"* → Seeded, version-controlled synthetic data with a reset job, so tests are repeatable. Never real customer data (that's a GDPR/PII problem); if a prod copy is needed, it must be masked.

---

## Quick revision table

| # | Question | 10-second answer |
|---|---|---|
| 1 | Custom hooks | A `use*` function that calls hooks; shares **logic**, not state; each caller gets its own state |
| 2 | useFetch with loading | `useState` for data/loading/error + `useEffect` with `AbortController` cleanup; reuse in any component |
| 3 | State vs props | Props = read-only input from the parent; state = owned and mutable. Data down, events up |
| 4 | Virtual DOM | In-memory JS tree, diffed to compute minimal real-DOM mutations; batching + declarative code is the win |
| 5 | Image optimization | Right format (AVIF/WebP/SVG) → right size (`srcSet`) → right time (lazy / `fetchPriority`) → CDN → always set width/height |
| 6 | Avoid duplication | Composition + custom hooks + shared `ui/` library + one API client; jscpd/Sonar in CI; but follow the rule of three |
| 7 | Pipeline issues | Shift left, `npm ci` + lockfile + pinned versions, build once & promote, gates + previews, feature flags + blue-green, observe with Sentry |
| 8 | SIT | First environment where all services run together; verifies contracts and end-to-end flows before UAT |
