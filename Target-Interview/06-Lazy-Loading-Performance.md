# 06 · Lazy Loading & Performance Concepts

## 1. What is Lazy Loading?

**Defer loading a resource until it's actually needed**, instead of loading everything upfront.

**Why?** A smaller initial bundle means faster **First Contentful Paint (FCP)**, faster **Time to Interactive (TTI)**, better **Largest Contentful Paint (LCP)**, and less data on mobile.

What can be lazy loaded:
- **JS code** (routes, heavy components, libraries) → code splitting
- **Images / iframes / videos** → `loading="lazy"`, IntersectionObserver
- **Data** → infinite scroll, pagination, fetch on demand
- **Fonts / third-party scripts** → `defer`, `async`, load after interaction

---

## 2. Code Splitting

Bundlers (Webpack, Vite/Rollup) create a **separate chunk** wherever they see a **dynamic `import()`**.

```js
// Static: always in the main bundle
import { heavyFn } from "./heavy";

// Dynamic: separate chunk, loaded on demand, returns a Promise
button.onclick = async () => {
  const { heavyFn } = await import("./heavy");
  heavyFn();
};
```

### `React.lazy` + `Suspense`
```jsx
import { lazy, Suspense } from "react";

const Dashboard = lazy(() => import("./pages/Dashboard"));   // must be a DEFAULT export
const Settings  = lazy(() => import("./pages/Settings"));
// named export workaround:
const Chart = lazy(() => import("./Chart").then(m => ({ default: m.Chart })));

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Suspense>
  );
}
```

**How it works:** on first render, `lazy` throws a Promise. The nearest `Suspense` catches it and shows the `fallback`. When the chunk loads, React re-renders with the real component.

### Where to split (strategy)
1. **Route-based**: the biggest win, easiest. Each page is its own chunk.
2. **Component-based**: heavy components not shown initially: modals, charts, rich text editors, maps, PDF viewers.
3. **Library-based**: `const { format } = await import("date-fns")` only when needed.

### Handling chunk load failures
After a new deploy, old chunk filenames may 404. Wrap lazy routes in an **Error Boundary** and offer a "Reload" button, or retry the import.

```jsx
<ErrorBoundary fallback={<p>Failed to load. <button onClick={() => location.reload()}>Retry</button></p>}>
  <Suspense fallback={<Spinner />}><Dashboard /></Suspense>
</ErrorBoundary>
```

### Preloading (avoid the waterfall feel)
```jsx
const loadSettings = () => import("./pages/Settings");
const Settings = lazy(loadSettings);
<Link to="/settings" onMouseEnter={loadSettings}>Settings</Link>   // prefetch on hover
```
Also: `<link rel="preload">` (needed now), `<link rel="prefetch">` (likely needed next). Webpack magic comment: `import(/* webpackPrefetch: true */ "./X")`.

---

## 3. Lazy Loading Images

```html
<!-- Native: easiest, widely supported -->
<img src="photo.jpg" loading="lazy" width="600" height="400" alt="..." />
```
- Always set `width`/`height` (or `aspect-ratio`) to prevent **layout shift (CLS)**.
- **Don't** lazy-load above-the-fold / LCP images. Use `fetchpriority="high"` for the hero image instead.
- Responsive images: `srcset` + `sizes`, modern formats (WebP/AVIF).

### IntersectionObserver (custom lazy load / infinite scroll)
```jsx
function LazyImage({ src, alt }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); obs.disconnect(); }
    }, { rootMargin: "200px" });          // start loading 200px before it's visible
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return <img ref={ref} src={visible ? src : undefined} alt={alt} />;
}
```

### Infinite scroll with a sentinel
```jsx
const sentinelRef = useRef(null);
useEffect(() => {
  const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting && hasMore && !loading) loadMore(); });
  if (sentinelRef.current) obs.observe(sentinelRef.current);
  return () => obs.disconnect();
}, [hasMore, loading, loadMore]);
// render: {items.map(...)} <div ref={sentinelRef} />
```

---

## 4. Other React Performance Techniques

| Technique | What it does |
|---|---|
| `React.memo` | Skip re-render if props are shallow-equal |
| `useMemo` / `useCallback` | Stable values/functions, skip expensive recompute |
| **Virtualization** (`react-window`, `@tanstack/react-virtual`) | Render only visible rows of a 10k-item list |
| **Debounce / throttle** | Limit search API calls, scroll/resize handlers |
| **State colocation** | Keep state close to where it's used so fewer components re-render |
| **Split Context** | Avoid re-rendering all consumers |
| `useTransition` / `useDeferredValue` | Keep input responsive during heavy updates |
| Stable `key`s | Avoid remounts |
| Avoid inline object/array props to memoised children | Keeps reference stability |

### Bundle-level optimisations
- **Tree shaking** (ES modules; import only what you use: `import debounce from "lodash/debounce"`)
- **Minification and compression** (Terser, gzip/Brotli)
- **Bundle analysis** (`webpack-bundle-analyzer`, `rollup-plugin-visualizer`)
- **CDN + caching** with hashed filenames (`main.a1b2c3.js`) → long `Cache-Control` max-age
- **SSR / SSG** (Next.js) for faster first paint and SEO

### Measuring
- **Core Web Vitals:** LCP (loading, < 2.5s), INP (interactivity, < 200ms), CLS (visual stability, < 0.1)
- Tools: Lighthouse, Chrome DevTools Performance tab, **React DevTools Profiler** (why did this render?), `web-vitals` library.

> **Rule:** measure first, then optimise. Don't guess.

---

## 🎤 Interview Questions

1. What is lazy loading and why use it?
2. How do you implement code splitting in React? → `React.lazy` + `Suspense` + dynamic import.
3. What does `Suspense` do?
4. Route-based vs component-based splitting?
5. How do you lazy-load images? → `loading="lazy"`, IntersectionObserver; not for LCP images.
6. How would you render a list of 10,000 items? → virtualization + pagination.
7. How do you find a performance problem? → Profiler, Lighthouse, then fix.
8. What is tree shaking?
9. Preload vs prefetch?

## ⚠️ Traps
- `React.lazy` only supports **default exports** directly.
- A lazy component without a `Suspense` ancestor throws an error.
- Lazy-loading everything creates many tiny requests and loading spinners everywhere. Split at meaningful boundaries.
- Lazy-loading the hero image hurts LCP.
