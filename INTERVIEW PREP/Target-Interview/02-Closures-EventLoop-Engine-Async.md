# 02 · Closures, Event Loop, JS Engine, Node.js & Async/Await

---

## 1. Closures

**Definition:** A closure is a function together with a reference to the **lexical environment** it was created in. The inner function keeps access to the outer function's variables **even after the outer function has returned**.

```js
function makeCounter() {
  let count = 0;                 // "private" variable
  return {
    inc: () => ++count,
    get: () => count,
  };
}
const c = makeCounter();
c.inc(); c.inc();
c.get(); // 2: `count` lives on in the closure
```

### Real uses of closures
| Use | Example |
|---|---|
| Data privacy / encapsulation | Counter above, module pattern |
| Function factories | `const add5 = makeAdder(5)` |
| Memoization / caching | `memoize(fn)` keeps a `cache` object |
| Debounce / throttle | keeps `timer` between calls |
| Event handlers & callbacks | handler remembers the props/state of its render |
| React hooks | every render's handlers close over that render's state |

### Classic trap: `var` in a loop
```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);
// 3 3 3 → one shared `i` (function-scoped)

for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);
// 0 1 2 → `let` creates a new binding per iteration

// Pre-ES6 fix: IIFE
for (var i = 0; i < 3; i++) ((j) => setTimeout(() => console.log(j), 0))(i);
```

### Stale closure in React
```jsx
function Timer() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000); // ❌ count is always 0 here
    return () => clearInterval(id);
  }, []);
  // ✅ fix: setCount(c => c + 1)   (functional update, no dependency on the closed-over value)
}
```

### Memory note
Closures keep their outer variables alive. A closure kept in a global array or a forgotten event listener holds on to its memory. **Always clean up listeners and timers.**

---

## 2. JS Engine: How JS Runs

**JavaScript is single-threaded and synchronous**: one call stack, one thing at a time. Async behaviour comes from the **runtime** (browser or Node), not the language.

### Engine (V8 in Chrome and Node)
```
Source code
   ↓  Parser → AST (Abstract Syntax Tree)
   ↓  Ignition (interpreter) → Bytecode   (starts fast)
   ↓  Profiler watches "hot" functions
   ↓  TurboFan (optimising JIT compiler) → optimised machine code
   ↺  De-optimise if assumptions break (e.g. a function suddenly receives a different type)
```
- **JIT (Just-In-Time) compilation**: interpret first, compile hot code paths to machine code.
- **Memory heap**: where objects live. **Call stack**: where execution contexts live.
- **Garbage collection**: mark-and-sweep. Objects not reachable from roots get freed. Generational: young gen (Scavenger), old gen (Mark-Compact).

> Tip: keep object shapes consistent (same properties, same order) so V8's *hidden classes / inline caches* stay fast.

### Execution Context
Each function call creates one, pushed onto the **call stack**:
1. **Creation phase**: set up memory (hoisting), scope chain, `this`.
2. **Execution phase**: run the code line by line.

```js
function a() { b(); }
function b() { console.log("b"); }
a();
// Stack: [global] → [global, a] → [global, a, b] → pops back
```
Too deep recursion → `RangeError: Maximum call stack size exceeded`.

---

## 3. The Event Loop (Browser)

```
┌───────────────┐      ┌──────────────────────────┐
│  Call Stack   │ ───▶ │ Web APIs (timers, fetch, │
└───────▲───────┘      │ DOM events, etc.)        │
        │              └────────────┬─────────────┘
        │                           ▼ callbacks queued
        │   ┌──────────────────────────────────────┐
        │   │ Microtask Queue: Promise.then,       │  ← drained FULLY first
        │   │ queueMicrotask, MutationObserver,     │
        │   │ code after await                      │
        │   ├──────────────────────────────────────┤
        └───│ Macrotask (Task) Queue: setTimeout,   │  ← ONE per loop tick
            │ setInterval, I/O, UI events           │
            └──────────────────────────────────────┘
```

**The algorithm:**
1. Run all synchronous code until the call stack is empty.
2. Drain **all microtasks** (including any new ones added along the way).
3. Render if needed (`requestAnimationFrame` runs before paint).
4. Take **one macrotask**, run it, go to step 2.

### Must-know output question
```js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
queueMicrotask(() => console.log("4"));
(async () => {
  console.log("5");
  await null;
  console.log("6");
})();
console.log("7");
// 1 5 7 3 4 6 2
```
Why: sync (1, 5, 7) → microtasks in queue order (3, 4, 6) → macrotask (2).

### Harder one
```js
setTimeout(() => console.log("A"), 0);
Promise.resolve()
  .then(() => { console.log("B"); setTimeout(() => console.log("C"), 0); })
  .then(() => console.log("D"));
console.log("E");
// E B D A C
```

> **Why `setTimeout(fn, 0)` isn't instant:** it only queues `fn` after ≥0 ms. It still waits for the stack and all microtasks to empty.

---

## 4. Node.js Event Loop

Node uses **V8 + libuv**. libuv provides the event loop and a **thread pool** (default 4 threads) for fs, DNS, crypto, and zlib. Network I/O uses OS async primitives (epoll/kqueue).

### Phases (each has its own FIFO queue)
```
   ┌─▶ timers          → setTimeout / setInterval callbacks
   │   pending callbacks → some deferred system I/O callbacks
   │   idle, prepare   → internal
   │   poll            → get new I/O events; run I/O callbacks (waits here if idle)
   │   check           → setImmediate callbacks
   └── close callbacks → socket.on('close')
```
**Between every callback:** `process.nextTick` queue first, then the Promise microtask queue.

```js
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");
// sync, nextTick, promise, then timeout/immediate (order of these two can vary in the main module)
// Inside an I/O callback, setImmediate ALWAYS runs before setTimeout.
```

### Node interview points
- **Single-threaded, non-blocking I/O.** Great for I/O-heavy work (APIs, real-time), bad for CPU-heavy work. Use **worker_threads**, child processes, or a queue for CPU work.
- **Never block the event loop** with sync loops, `fs.readFileSync` in request handlers, or huge `JSON.parse` calls.
- `process.nextTick` vs `setImmediate`: nextTick runs **before** the loop continues (can starve I/O if you recurse with it). setImmediate runs in the check phase.
- **Streams** for large data: process chunk by chunk (`fs.createReadStream().pipe(res)`).
- **Clustering / PM2**: one process per CPU core.

---

## 5. Callbacks → Promises → Async/Await

### Callback hell
```js
getUser(id, (u) => getOrders(u, (o) => getItems(o, (i) => { /* pyramid */ })));
```
Problems: nesting, error handling at every level, **inversion of control**.

### Promises
A Promise is an object representing a future value. States: **pending → fulfilled | rejected** (settled once, immutable).

```js
const p = new Promise((resolve, reject) => {
  setTimeout(() => resolve("done"), 1000);
});
p.then(v => v.toUpperCase())
 .then(console.log)
 .catch(console.error)       // catches any error above
 .finally(() => console.log("cleanup"));
```

### Combinators (frequently asked)
| Method | Resolves when | Rejects when |
|---|---|---|
| `Promise.all` | **all** fulfil → array of values | **first** rejection (fail-fast) |
| `Promise.allSettled` | all settle → `[{status, value/reason}]` | never |
| `Promise.race` | first **settles** (either way) | first settles with rejection |
| `Promise.any` | first **fulfils** | all reject → `AggregateError` |

```js
// Timeout pattern with race
const withTimeout = (p, ms) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("Timeout")), ms))]);
```

### Async/Await
Syntactic sugar over Promises. An `async` function **always returns a Promise**. `await` pauses *that function only* and schedules the rest as a microtask. It doesn't block the thread.

```js
async function loadDashboard(id) {
  try {
    const user = await fetchUser(id);
    // ❌ sequential when independent:
    // const posts = await fetchPosts(id); const stats = await fetchStats(id);
    // ✅ parallel:
    const [posts, stats] = await Promise.all([fetchPosts(id), fetchStats(id)]);
    return { user, posts, stats };
  } catch (err) {
    console.error(err);
    throw err;
  }
}
```

### Async gotchas
```js
// 1. await inside forEach does NOT wait
items.forEach(async (i) => await save(i)); // fires all, doesn't wait
for (const i of items) await save(i);      // sequential ✅
await Promise.all(items.map(save));        // parallel ✅

// 2. fetch doesn't reject on 404/500
const res = await fetch(url);
if (!res.ok) throw new Error(`HTTP ${res.status}`);

// 3. Unhandled rejections crash Node: always catch.
```

---

## 6. Async in React: `useEffect` + `useState` Together

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();     // cancel on unmount / id change
    async function load() {                       // effect callback itself can't be async
      try {
        setLoading(true);
        const res = await fetch(`/api/users/${userId}`, { signal: controller.signal });
        if (!res.ok) throw new Error("Failed");
        setUser(await res.json());
      } catch (e) {
        if (e.name !== "AbortError") setError(e.message);
      } finally {
        setLoading(false);
      }
    }
    load();
    return () => controller.abort();              // cleanup prevents race conditions
  }, [userId]);

  if (loading) return <p>Loading…</p>;
  if (error) return <p>Error: {error}</p>;
  return <h1>{user.name}</h1>;
}
```

**Key points to say:**
- Why can't the effect callback be `async`? It must return either nothing or a cleanup function, and an async function returns a Promise.
- **Race condition:** quick `userId` changes can make an older response arrive last. Fix with `AbortController` or an `ignore` flag in cleanup.
- In real apps, use **TanStack Query / RTK Query** for caching, retries, and dedupe.

---

## 🎤 Interview Questions

1. What is a closure? Give a real use case. → counter / debounce / memoize.
2. Explain the event loop. → stack, Web APIs, micro vs macro, draining order.
3. Microtask vs macrotask? → Promise/await vs setTimeout/IO; microtasks drain fully first.
4. Is JS single-threaded? How is it async? → single-threaded engine, multi-threaded runtime (Web APIs/libuv).
5. How does V8 execute code? → parse → AST → Ignition bytecode → TurboFan JIT.
6. Node.js event loop phases? → timers, pending, poll, check, close; nextTick and microtasks in between.
7. `Promise.all` vs `allSettled` vs `race` vs `any`?
8. What does `await` actually do? → pauses the async function, queues the continuation as a microtask.
9. How do you handle errors with async/await? → try/catch/finally; `.catch` on the returned promise.
10. How do you avoid race conditions in `useEffect` fetch? → AbortController / ignore flag.

## ⚠️ Traps
- `async` function returns a Promise **even if you return a plain value**.
- Code after `await` runs **asynchronously** (as a microtask), even if the awaited value isn't a promise.
- `setTimeout` delay is a **minimum**, not a guarantee.
- Recursive microtasks / `nextTick` can **starve** rendering or I/O.
