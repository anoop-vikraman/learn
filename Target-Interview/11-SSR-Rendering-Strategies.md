# 11 · Rendering Strategies: CSR, SSR, SSG, ISR, Streaming, RSC

## 1. The Big Picture

| Strategy | Where HTML is built | When | Example |
|---|---|---|---|
| **CSR** (Client-Side Rendering) | Browser | At runtime, after JS loads | Create React App, Vite SPA |
| **SSR** (Server-Side Rendering) | Server | **On every request** | Next.js `dynamic` page, Remix |
| **SSG** (Static Site Generation) | Build server | **At build time** | Blogs, docs, marketing pages |
| **ISR** (Incremental Static Regeneration) | Server | At build time + **re-generated in the background** after N seconds | Product pages, news |
| **Streaming SSR** | Server | Per request, **sent in chunks** as parts become ready | Next.js App Router + `Suspense` |
| **RSC** (React Server Components) | Server | Components that **only run on the server**, with zero JS shipped for them | Next.js App Router |
| **Islands / Partial hydration** | Server + small client islands | Static HTML, hydrate only interactive parts | Astro, Fresh |

---

## 2. CSR: Client-Side Rendering

```
Browser → GET /  → server returns almost-empty HTML: <div id="root"></div> + bundle.js
        → download JS → parse/execute → fetch data → render UI
```
```html
<body><div id="root"></div><script src="/assets/main.a1b2.js"></script></body>
```

✅ Simple hosting (static files on a CDN), rich interactivity, cheap servers, fast navigation after load
❌ Slow first paint (blank screen until JS loads), **weak SEO** (crawlers may see an empty page), heavy on low-end devices

**Good for:** dashboards, admin panels, apps behind a login (SEO doesn't matter).

---

## 3. SSR: Server-Side Rendering

```
Browser → GET /product/42
Server  → fetch data → renderToString(<App/>) → full HTML sent
Browser → shows HTML immediately (fast FCP) → downloads JS → HYDRATES → interactive
```

### Hydration (a key interview word)
**Hydration** = React attaches event listeners and state to **server-rendered HTML** instead of re-creating the DOM. It reuses the existing markup.

```js
// server
import { renderToString } from "react-dom/server";
const html = renderToString(<App data={data} />);
res.send(`<div id="root">${html}</div><script>window.__DATA__=${JSON.stringify(data)}</script>`);

// client
import { hydrateRoot } from "react-dom/client";
hydrateRoot(document.getElementById("root"), <App data={window.__DATA__} />);
```
(In real code, escape the serialized JSON to avoid XSS.)

### Hydration mismatch
The server HTML and the first client render must be **identical**. Common causes:
- `Date.now()`, `Math.random()`, `new Date().toLocaleString()` in render
- `typeof window !== "undefined"` branches in render
- Reading `localStorage` during render
- Invalid HTML nesting (`<div>` inside `<p>`)

**Fix:** move browser-only logic to `useEffect`, use `useId` for IDs, or `suppressHydrationWarning` for known differences (timestamps).

```jsx
function ClientOnly({ children }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? children : null;
}
```

✅ Fast **FCP/LCP**, great **SEO**, social previews (Open Graph), works on slow devices
❌ Server cost per request, slower **TTFB** (server must fetch data first), more complex (no `window` on the server), **TTI gap**: the page looks ready but isn't interactive until hydration ("uncanny valley")

**Good for:** e-commerce, public pages with personalised or frequently changing data, SEO-critical content.

---

## 4. SSG: Static Site Generation

HTML is generated **once at build time** and served from a CDN.

✅ Fastest possible (CDN edge), cheapest, most secure (no server runtime), great SEO
❌ Data is stale until the next build; build times grow with page count; no per-user content in HTML

**Good for:** blogs, docs, landing pages, marketing sites.

## 5. ISR: Incremental Static Regeneration

SSG + **revalidation**. Serve the cached static page; after `revalidate` seconds, the next request triggers a background regeneration (**stale-while-revalidate**). On-demand revalidation via webhook is also possible (CMS publish → `revalidatePath`).

```js
// Next.js App Router
export const revalidate = 60;  // regenerate at most every 60s
```
**Good for:** product catalogues, news, large sites where a full rebuild is too slow.

---

## 6. Streaming SSR & Selective Hydration (React 18+)

Classic SSR is all-or-nothing: **fetch everything → render everything → send → hydrate everything**. The slowest part blocks the whole page.

Streaming fixes this with `Suspense`:
```jsx
<Layout>
  <Header />                                   {/* sent immediately */}
  <Suspense fallback={<ReviewsSkeleton />}>
    <Reviews />                                {/* streamed in when its data is ready */}
  </Suspense>
</Layout>
```
- Server uses `renderToPipeableStream` → sends the shell first, then HTML chunks as they resolve.
- **Selective hydration:** React hydrates parts independently and **prioritises the part the user clicks on**.
- Better TTFB and FCP.

---

## 7. React Server Components (RSC)

| Server Component (default in Next.js App Router) | Client Component (`"use client"`) |
|---|---|
| Runs **only on the server** | Runs on the server (SSR) **and** in the client (hydration) |
| **Zero JS** sent to the browser for it | JS is bundled and shipped |
| Can be `async`, access DB/filesystem/secrets directly | Can use `useState`, `useEffect`, event handlers, browser APIs |
| No hooks, no interactivity | Interactive |

```jsx
// app/products/page.jsx: Server Component
import AddToCart from "./AddToCart";
export default async function Products() {
  const products = await db.product.findMany();      // direct DB access, no API needed
  return products.map(p => (
    <div key={p.id}>{p.name} <AddToCart id={p.id} /></div>
  ));
}

// app/products/AddToCart.jsx: Client Component
"use client";
export default function AddToCart({ id }) {
  const [added, setAdded] = useState(false);
  return <button onClick={() => setAdded(true)}>{added ? "Added" : "Add"}</button>;
}
```

**RSC vs SSR (frequently confused):**
- **SSR** = *when/where HTML is generated*. Client components still ship JS and hydrate.
- **RSC** = *a component type* that never ships JS. Used together: RSC output is streamed and SSR'd into HTML.

**Server Actions:** `"use server"` functions called directly from forms/components, e.g. mutations without writing API routes.

---

## 8. Next.js Quick Map

| Need | Pages Router | App Router |
|---|---|---|
| SSR | `getServerSideProps` | `fetch(url, { cache: "no-store" })` / `dynamic = "force-dynamic"` |
| SSG | `getStaticProps` (+ `getStaticPaths`) | default `fetch` (cached) + `generateStaticParams` |
| ISR | `revalidate: 60` in `getStaticProps` | `export const revalidate = 60` / `fetch(url, { next: { revalidate: 60 } })` |
| CSR | `useEffect` / SWR / React Query | `"use client"` + same |
| Loading UI | manual | `loading.jsx` (Suspense) |
| Errors | `_error.js` | `error.jsx` (Error Boundary) |
| Middleware (auth redirects) | `middleware.js` | `middleware.js` (runs at the edge) |

**Edge rendering:** run SSR on CDN edge nodes (Vercel Edge, Cloudflare Workers) close to the user → lower latency. Limited Node APIs.

---

## 9. Metrics: How Each Strategy Affects Them

| | TTFB | FCP / LCP | TTI | SEO | Server cost |
|---|---|---|---|---|---|
| CSR | ⚡ fast | 🐢 slow | 🐢 slow | ❌ weak | 💲 low |
| SSR | 🐢 slower | ⚡ fast | 🟡 after hydration | ✅ | 💲💲💲 high |
| SSG | ⚡⚡ fastest | ⚡⚡ | 🟡 | ✅ | 💲 low |
| ISR | ⚡⚡ | ⚡⚡ | 🟡 | ✅ | 💲 low–mid |
| Streaming | ⚡ | ⚡ | ⚡ (selective) | ✅ | 💲💲 |

- **TTFB**: Time To First Byte
- **FCP**: First Contentful Paint · **LCP**: Largest Contentful Paint
- **TTI**: Time To Interactive · **INP**: Interaction to Next Paint

---

## 10. How to Choose (answer template)

> "It depends on SEO needs, how often data changes, and whether content is personalised:
> - Behind login, highly interactive → **CSR**
> - Public, rarely changing → **SSG**
> - Public, changes periodically, many pages → **ISR**
> - Public, per-request or personalised data, SEO matters → **SSR / streaming**
> - In Next.js App Router I'd default to **Server Components**, and add `"use client"` only for interactive leaves to minimise shipped JS.
> Most real apps mix them per route."

---

## 🎤 Interview Questions
1. CSR vs SSR vs SSG: pros and cons?
2. What is hydration? What causes hydration mismatch?
3. Why is CSR bad for SEO?
4. What is ISR and when would you use it?
5. How does streaming SSR improve performance?
6. RSC vs SSR: what's the difference?
7. What is the TTI gap in SSR?
8. How do you access `window`/`localStorage` safely in SSR? → `useEffect`, `typeof window` check outside render, dynamic import with `ssr: false`.
9. Which rendering strategy for an e-commerce site? → SSG/ISR for product pages, SSR for search, CSR for cart/account.

## ⚠️ Traps
- `window is not defined` on the server → access browser APIs only in effects or client components.
- Rendering different content on server vs client → hydration mismatch.
- Putting `"use client"` at the top of the tree turns everything into a client component, which defeats RSC.
- SSR doesn't automatically make a site fast. A slow data fetch means slow TTFB.
