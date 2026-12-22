# 09 · Basic System Design (Frontend-Focused + a Few Classics)

## 1. Answering Framework (use this every time: ~35–45 min)

| Step | Time | What to do |
|---|---|---|
| **1. Requirements** | 5 min | **Functional** (what it does) + **non-functional** (performance, scale, offline, a11y, SEO, security). Ask questions! |
| **2. High-level architecture** | 5–10 min | Boxes: client, CDN, API gateway, services, DB, cache |
| **3. Component design** (frontend) | 10 min | Component tree, state ownership, data flow |
| **4. Data model & API** | 5–10 min | Entities, REST/GraphQL endpoints, request/response shapes |
| **5. Deep dives** | 10 min | Performance, caching, error handling, scaling, security |
| **6. Trade-offs & wrap-up** | 2–5 min | What you'd improve with more time |

> Interviewers care more about **structured thinking and trade-offs** than about the "right" answer. Think out loud.

---

## 2. Building Blocks Cheat Sheet

| Concept | One-liner |
|---|---|
| **Client–Server** | Browser requests, server responds (HTTP/HTTPS) |
| **DNS** | Domain → IP |
| **CDN** | Serves static assets (JS/CSS/images) from edge servers near the user |
| **Load Balancer** | Spreads traffic across servers (round robin, least connections) |
| **Horizontal vs vertical scaling** | More machines vs a bigger machine. Horizontal needs **stateless** servers. |
| **Cache** | Faster reads. Layers: browser → CDN → app (Redis) → DB |
| **Database** | SQL (relational, ACID, joins) vs NoSQL (flexible schema, horizontal scale) |
| **Message Queue** | Async processing / decoupling (Kafka, RabbitMQ, SQS): emails, video processing |
| **Rate Limiting** | Protect APIs (token bucket); return 429 |
| **API styles** | REST (resources), GraphQL (client picks fields), gRPC (service-to-service) |
| **Real-time** | Short polling < long polling < **SSE** (server → client) < **WebSockets** (bidirectional) |
| **CAP theorem** | In a network partition, choose Consistency or Availability |

### REST API design basics
```
GET    /api/products?page=2&limit=20&sort=price   → list (paginated)
GET    /api/products/42                            → one
POST   /api/products                               → create (201)
PUT    /api/products/42   (full replace)  PATCH (partial)
DELETE /api/products/42                            → 204
```
Status codes: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401, 403, 404, 409 Conflict, 429, 500.

### Pagination types
- **Offset** (`?page=3&limit=20`): simple, supports jumping to a page. Slow on huge tables, and items shift when new data arrives.
- **Cursor** (`?after=abc123&limit=20`): stable for infinite feeds, fast. Can't jump to page N.

### Frontend caching strategies
- HTTP caching: `Cache-Control: max-age`, `ETag` (304 Not Modified), hashed asset filenames.
- Client data cache: TanStack Query / RTK Query (**stale-while-revalidate**).
- Service Worker: offline support, cache-first for assets.
- Memoisation in memory, localStorage for preferences.

---

## 3. Design: Autocomplete / Typeahead Search ⭐ (most common frontend one)

**Requirements:** suggestions as the user types, keyboard navigation, highlight the match, fast, handles slow networks.

**Component tree**
```
<Autocomplete>
  ├── <SearchInput />          (controlled input, aria-autocomplete, aria-controls)
  └── <SuggestionList>         (role="listbox")
        └── <SuggestionItem /> (role="option", aria-selected)
```

**State:** `query`, `suggestions`, `status` (idle/loading/error), `activeIndex`, `isOpen`.

**Key design points:**
1. **Debounce** input (300ms) → fewer API calls.
2. **Cache** results in a `Map` keyed by query → instant on backspace.
3. **Cancel stale requests** (AbortController) / ignore out-of-order responses.
4. **Min characters** (e.g. 2) before searching.
5. **Keyboard:** ↑ ↓ to move, Enter to select, Esc to close. Click outside closes.
6. **Accessibility:** ARIA combobox pattern, screen-reader announcements.
7. **Highlight** the matched substring.
8. **Large result sets:** limit to 10, virtualize if needed.
9. **Backend:** a Trie or a search engine (Elasticsearch) with prefix queries, ranked by popularity.

---

## 4. Design: Infinite Scrolling News Feed (like a social feed)

**Requirements:** load posts in pages, like/comment, new-posts indicator, works on mobile.

**Component tree**
```
<FeedPage>
  ├── <NewPostsBanner />           (polling / SSE: "5 new posts")
  ├── <VirtualizedFeedList>
  │     └── <PostCard>  → <PostHeader/> <PostMedia lazy/> <PostActions/>
  └── <LoadMoreSentinel />         (IntersectionObserver)
```

**API:** `GET /feed?cursor=xyz&limit=10` → `{ posts: [...], nextCursor }` (cursor pagination).

**Deep dives:**
- **Performance:** virtualization (only render visible posts), lazy-load images/videos, skeleton loaders.
- **Optimistic UI** for likes: update the UI instantly, roll back on error.
- **State:** server state in React Query (`useInfiniteQuery`), UI state local.
- **Data normalization:** store posts by id (`{ byId, allIds }`) so updating one post updates it everywhere.
- **Real-time:** SSE/WebSocket or polling for new posts. Don't auto-insert (scroll jump); show a banner.
- **Error handling:** retry button per page, offline banner.
- **Scroll restoration** when coming back from the post detail page.

---

## 5. Design: E-commerce Product Listing + Cart (frontend)

- **Pages:** listing (filters, sort, pagination), product detail, cart, checkout. **Route-level lazy loading.**
- **URL as state** for filters: `/products?category=shoes&sort=price_asc&page=2` → shareable and back-button friendly.
- **Cart state:** global (Redux/Zustand/Context), persisted to localStorage for guests and synced to the server for logged-in users.
- **SEO:** SSR/SSG (Next.js) for product pages, meta tags, structured data.
- **Performance:** image CDN with responsive sizes, prefetch product detail on hover.
- **Checkout security:** never trust client prices (the server recalculates), the payment provider handles card data.

---

## 6. Design: URL Shortener (classic backend-ish, keep it high level)

**Functional:** `POST /shorten {longUrl}` → `short.ly/aZ3x9`. `GET /aZ3x9` → 301/302 redirect.
**Non-functional:** very read-heavy (100:1), low latency, high availability.

```
Client → Load Balancer → App servers (stateless) → Cache (Redis: code → url) → DB (code, longUrl, createdAt, userId)
```
- **Short code generation:** Base62 encoding of an auto-increment ID / distributed ID (7 chars of base62 ≈ 3.5 trillion), or a hash with collision checks.
- **Cache** hot links in Redis (read-heavy).
- **301 vs 302:** 301 is cached by the browser (less load, but you lose analytics). 302 lets you count clicks.
- Extras: custom aliases, expiry, analytics (via an async queue), rate limiting.

---

## 7. Design: Chat Application (brief)

- **WebSockets** for bidirectional real-time messages. Fall back to long polling.
- Message states: sending → sent → delivered → read (optimistic UI).
- Store messages in a DB partitioned by conversationId. Load history with cursor pagination (scroll up).
- Presence (online/typing) via ephemeral events.
- Scaling WebSockets: sticky sessions or a pub/sub (Redis) between socket servers.
- Offline: queue messages in IndexedDB, send on reconnect.
- 👉 Deep dive (reconnect hook, scaling, auth, delivery guarantees): [17-WebSockets-Realtime](17-WebSockets-Realtime.md)

---

## 8. Frontend Non-Functional Checklist (mention these to stand out)

- ✅ **Performance:** code splitting, lazy loading, caching, virtualization, Core Web Vitals
- ✅ **Accessibility:** semantic HTML, keyboard nav, ARIA, color contrast
- ✅ **Security:** XSS (escape, CSP), CSRF, auth token storage, HTTPS
- ✅ **Reliability:** error boundaries, retries, loading/empty/error states, offline handling
- ✅ **Observability:** logging (Sentry), analytics, performance monitoring
- ✅ **i18n:** translations, RTL, date/number formats
- ✅ **Responsive design:** mobile-first
- ✅ **Testing:** unit (Jest/Vitest + RTL), E2E (Playwright/Cypress)
- ✅ **SEO** (if public): SSR/SSG, meta tags

---

## 🎤 Likely Questions
1. Design an autocomplete component.
2. Design an infinite-scroll feed.
3. How would you make a large React app fast?
4. How do you handle real-time updates? → polling vs SSE vs WebSockets.
5. Offset vs cursor pagination?
6. How does a CDN help?
7. How would you design the folder/architecture of a large frontend app? → see [05](05-Design-Principles-Component-Design.md).
8. Design a URL shortener (high level).
