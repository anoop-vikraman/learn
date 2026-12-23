# 04 · React Output-Based Questions

> Predict the output / behaviour, then open the answer. Assume **React 18+** with `<StrictMode>` noted where it matters.

---

## A. State updates & batching

### Q1 — the stale state classic
```jsx
function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log(count);
  };

  return <button onClick={handleClick}>{count}</button>;
}
```
**What is logged, and what does the count become after one click?**

<details><summary>Answer</summary>

Logs **`0`**. The count becomes **`1`**.

`count` is a **const captured in this render's closure** — it is `0` for the whole of `handleClick`, no matter how many setters you call. All three calls are `setCount(0 + 1)`, React batches them, and the last one wins.

**Fix — the updater form reads the latest queued value:**
```jsx
setCount((c) => c + 1);
setCount((c) => c + 1);
setCount((c) => c + 1);   // → 3
```
And `console.log(count)` logs the *old* value because state updates are asynchronous — the new value only exists in the next render. To observe it, use `useEffect(() => console.log(count), [count])`.
</details>

### Q2 — automatic batching in React 18
```jsx
function App() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(0);

  console.log("render", a, b);

  const onClick = () => { setA(1); setB(1); };
  const onAsync = () => { setTimeout(() => { setA(2); setB(2); }, 0); };
  const onFetch = async () => { await Promise.resolve(); setA(3); setB(3); };

  return <>
    <button onClick={onClick}>sync</button>
    <button onClick={onAsync}>timeout</button>
    <button onClick={onFetch}>promise</button>
  </>;
}
```
**How many renders does each button cause in React 17 vs React 18?**

<details><summary>Answer</summary>

| | React 17 | React 18 |
|---|---|---|
| `onClick` (sync, in an event handler) | **1** render | **1** render |
| `onAsync` (inside `setTimeout`) | **2** renders | **1** render |
| `onFetch` (after `await`) | **2** renders | **1** render |

React 17 only batched inside React event handlers. **React 18's automatic batching** batches *everywhere* — timeouts, promises, native event handlers, intervals. Opt out with `flushSync(() => setA(1))`.
</details>

### Q3
```jsx
function App() {
  const [user, setUser] = useState({ name: "Anoop", age: 28 });

  const birthday = () => {
    user.age += 1;        // mutating
    setUser(user);        // same reference
  };

  return <><p>{user.age}</p><button onClick={birthday}>+1</button></>;
}
```
**What renders after clicking?**

<details><summary>Answer</summary>

**Nothing changes on screen — still `28`** (though the underlying object is now `29`).

React bails out when `Object.is(next, prev)` is true, and you passed the **same object reference**. The data silently drifts out of sync with the UI, which makes this worse than a visible bug.

```jsx
setUser((prev) => ({ ...prev, age: prev.age + 1 }));   // ✅ new reference
```
> Tangent they often add: a later unrelated `setState` *will* re-render and the UI will suddenly jump to `29` — so the bug appears "random".
</details>

### Q4
```jsx
function App() {
  const [items, setItems] = useState([1, 2, 3]);

  const add = () => {
    items.push(4);
    setItems(items);
  };
  const addCorrect = () => setItems([...items, 4]);

  return <p>{items.length}</p>;
}
```
<details><summary>Answer</summary>

`add()` → no re-render (same array reference). `addCorrect()` → re-renders, shows `4`.

**Mutating methods to avoid in state:** `push`, `pop`, `shift`, `unshift`, `splice`, `sort`, `reverse`.
**Use instead:** spread, `concat`, `slice`, `filter`, `map`, or the newer `toSorted` / `toReversed` / `toSpliced` / `with`.
</details>

### Q5 — functional vs direct, mixed
```jsx
const [n, setN] = useState(0);

const go = () => {
  setN(n + 1);          // queues: set to 1
  setN((p) => p + 1);   // queues: 1 + 1 = 2
  setN(n + 1);          // queues: set to 1  ← overwrites!
  setN((p) => p + 1);   // queues: 1 + 1 = 2
};
```
**Final value of `n` after one click from 0?**

<details><summary>Answer</summary>

**`2`.**

React processes the queue in order, carrying the result forward:
```
start 0
setN(n + 1)        → 1      (n is 0 in this closure)
setN(p => p + 1)   → 2
setN(n + 1)        → 1      (n is STILL 0 — discards the 2)
setN(p => p + 1)   → 2
```
Mixing the two forms is how you get genuinely unpredictable counters. Pick the updater form whenever the new value depends on the old.
</details>

---

## B. useEffect

### Q6 — the dependency array
```jsx
function App() {
  const [count, setCount] = useState(0);

  useEffect(() => { console.log("A"); });              // no array
  useEffect(() => { console.log("B"); }, []);          // empty array
  useEffect(() => { console.log("C"); }, [count]);     // with dep

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```
**Output on mount, and on each click?**

<details><summary>Answer</summary>

**Mount:** `A`, `B`, `C`
**Each click:** `A`, `C`

No array → every render. `[]` → mount only. `[count]` → whenever `count` changes (compared with `Object.is`).

**In `<StrictMode>` in development**, every effect mounts, unmounts and remounts once, so you'd see `A B C` followed by the cleanups and then `A B C` again. That's intentional — it surfaces missing cleanup. It does **not** happen in production.
</details>

### Q7 — the infinite loop
```jsx
function App() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/api/data").then(r => r.json()).then(setData);
  }, [data]);

  return <p>{data.length}</p>;
}
```
<details><summary>Answer</summary>

**Infinite request loop.** `setData` creates a new array reference → `[data]` sees a change → effect re-runs → fetch → `setData` → … forever.

Same trap with an object or function dependency created during render:
```jsx
const options = { headers };                 // ❌ new object every render
useEffect(() => { ... }, [options]);         // fires forever

const options = useMemo(() => ({ headers }), [headers]);   // ✅
```
Fix for the fetch: use `[]`, or depend on the primitive that actually changes (`[userId]`).
</details>

### Q8 — cleanup order
```jsx
function Child({ id }) {
  useEffect(() => {
    console.log("effect", id);
    return () => console.log("cleanup", id);
  }, [id]);
  return null;
}

// <Child id={1} />  then re-rendered as  <Child id={2} />  then unmounted
```
<details><summary>Answer</summary>

```
effect 1
cleanup 1      ← previous cleanup runs BEFORE the new effect
effect 2
cleanup 2      ← on unmount
```
The cleanup always runs before the next run of the same effect, and once more on unmount. This is why a subscription or timer must be torn down in the cleanup — otherwise you leak one per dependency change.
</details>

### Q9 — stale closure in an interval
```jsx
function Timer() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      console.log(count);
      setCount(count + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return <p>{count}</p>;
}
```
**What does it log and display?**

<details><summary>Answer</summary>

Logs `0` forever; the display goes `0 → 1` and then **freezes at 1**.

The effect ran once with `count = 0` captured in its closure. Every tick computes `setCount(0 + 1)` → always `1` → `Object.is(1, 1)` → React bails out.

**Three fixes:**
```jsx
// 1. Updater form — no dependency on count at all (best here)
setCount((c) => c + 1);

// 2. Add the dependency (tears down and recreates the interval each second — usually wrong)
useEffect(() => { ... }, [count]);

// 3. A ref for the latest callback (Dan Abramov's useInterval)
function useInterval(callback, delay) {
  const saved = useRef(callback);
  useEffect(() => { saved.current = callback; }, [callback]);
  useEffect(() => {
    if (delay == null) return;
    const id = setInterval(() => saved.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}
```
</details>

### Q10 — effect vs render ordering
```jsx
function App() {
  const [x, setX] = useState(0);
  console.log("render", x);

  useLayoutEffect(() => console.log("layout", x));
  useEffect(() => console.log("effect", x));

  useEffect(() => { if (x === 0) setX(1); }, [x]);

  return <p>{x}</p>;
}
```
<details><summary>Answer</summary>

```
render 0
layout 0
effect 0
render 1
layout 1
effect 1
```
Order per commit: **render → DOM mutations → `useLayoutEffect` (synchronous, before paint) → paint → `useEffect` (asynchronous, after paint)**. Setting state in `useLayoutEffect` blocks the paint and re-renders before the user sees anything — that's the point of it (measuring and repositioning a tooltip, avoiding a visible flicker). Setting state in `useEffect` causes a visible double paint.
</details>

### Q11
```jsx
useEffect(async () => {
  const data = await fetchData();
  setData(data);
}, []);
```
**What's wrong?**

<details><summary>Answer</summary>

An `async` function **returns a Promise**, and React expects the return value to be a **cleanup function**. You get the warning:

> *"useEffect must not return anything besides a function, which is used for clean-up. It looks like you wrote useEffect(async () => ...)"*

The effect still runs, but you have no cleanup and no cancellation.

```jsx
useEffect(() => {
  let cancelled = false;
  (async () => {
    const data = await fetchData();
    if (!cancelled) setData(data);
  })();
  return () => { cancelled = true; };   // ✅ real cleanup
}, []);
```
</details>

---

## C. Closures & event handlers

### Q12
```jsx
function App() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);
    setTimeout(() => alert(count), 3000);
  };

  return <button onClick={handleClick}>{count}</button>;
}
```
**You click once, then click twice more quickly. What does the first alert show?**

<details><summary>Answer</summary>

**`0`.** (And the three alerts show `0`, `1`, `2`.)

Each render creates a new `handleClick` closing over *that render's* `count`. The alert is a snapshot of the state **at the moment of the click**, not when the timer fires. This is React's mental model in one example: **each render has its own props, state, handlers and effects.**

To read the latest value instead, keep it in a ref:
```jsx
const countRef = useRef(count);
countRef.current = count;
setTimeout(() => alert(countRef.current), 3000);
```
</details>

### Q13
```jsx
function Parent() {
  const [count, setCount] = useState(0);
  console.log("Parent render");

  return <>
    <button onClick={() => setCount(count + 1)}>{count}</button>
    <Child />
    <MemoChild />
  </>;
}

function Child() { console.log("Child render"); return null; }
const MemoChild = React.memo(function MemoChild() {
  console.log("MemoChild render"); return null;
});
```
**What logs on each click?**

<details><summary>Answer</summary>

```
Parent render
Child render
```
`MemoChild` does **not** re-render — `React.memo` shallow-compares props, and it receives none.

Plain `Child` re-renders **because its parent re-rendered**, not because anything it uses changed. That's React's default: a parent re-render re-renders the whole subtree.

Free alternative to `memo` — pass the child as `children` so it isn't re-created:
```jsx
function Parent({ children }) {
  const [count, setCount] = useState(0);
  return <><button onClick={() => setCount(c => c + 1)}>{count}</button>{children}</>;
}
<Parent><Child /></Parent>   // Child's element is created by Parent's parent → not re-rendered
```
</details>

### Q14 — memo defeated
```jsx
const Child = React.memo(({ onClick, config }) => {
  console.log("Child render");
  return <button onClick={onClick}>click</button>;
});

function Parent() {
  const [count, setCount] = useState(0);
  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>{count}</button>
      <Child onClick={() => console.log("hi")} config={{ a: 1 }} />
    </>
  );
}
```
**Does `Child` re-render on each click?**

<details><summary>Answer</summary>

**Yes — `React.memo` is useless here.**

`() => console.log("hi")` and `{ a: 1 }` are **new references on every render**, so the shallow comparison always fails.

```jsx
const handleClick = useCallback(() => console.log("hi"), []);
const config = useMemo(() => ({ a: 1 }), []);
<Child onClick={handleClick} config={config} />   // ✅ now memo works
```
**Say this too:** `memo` + `useCallback` + `useMemo` are not free — they cost memory and comparison time. Reach for them when you've measured a problem (a big list, an expensive subtree), not by default. React Compiler (React 19) automates most of this.
</details>

### Q15
```jsx
const [items, setItems] = useState([{ id: 1, text: "a" }]);

<button onClick={() => setItems(items)}>same</button>
<button onClick={() => setItems([...items])}>new array</button>
```
<details><summary>Answer</summary>

`setItems(items)` → **no re-render** (same reference, `Object.is` bail-out).
`setItems([...items])` → **re-renders**, even though the contents are identical — React compares references, not deep equality.

Caveat worth mentioning: React may still render **once** after a bail-out before it settles, but it won't go deeper into the tree.
</details>

---

## D. Keys & lists

### Q16
```jsx
function List() {
  const [items, setItems] = useState(["Apple", "Banana", "Cherry"]);

  return (
    <>
      <button onClick={() => setItems(["Mango", ...items])}>Prepend</button>
      {items.map((item, i) => (
        <div key={i}>
          {item} <input type="text" />
        </div>
      ))}
    </>
  );
}
```
**You type "hello" into Apple's input, then click Prepend. Where is "hello"?**

<details><summary>Answer</summary>

**Still in the first input — now labelled "Mango".**

With `key={i}`, React sees "the element at key 0 changed its text from Apple to Mango" and **reuses the same DOM input**, keeping its uncontrolled value. The text has visually jumped to the wrong row.

With `key={item}` (or a stable id), React recognises an **insertion** at the front, creates a new node for Mango, and leaves Apple's input attached to Apple.

**When is an index key acceptable?** Only when the list is static, never reordered, never filtered, and has no state or inputs inside the items.
</details>

### Q17
```jsx
{items.map((item) => <Row key={Math.random()} item={item} />)}
```
<details><summary>Answer</summary>

Every render generates new keys, so React **unmounts and remounts every row every time**. You lose all child state, all effects re-run, inputs lose focus, animations restart, and performance collapses — the exact opposite of what keys are for.

Same category of bug: `key={index + item.name}` when names repeat, or `key={JSON.stringify(item)}` when the item mutates.
</details>

### Q18 — conditional rendering and state
```jsx
function App() {
  const [show, setShow] = useState(true);
  return (
    <>
      <button onClick={() => setShow(s => !s)}>toggle</button>
      {show ? <Counter label="A" /> : <Counter label="B" />}
    </>
  );
}
function Counter({ label }) {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{label}: {n}</button>;
}
```
**Click A three times, then toggle. What does B show?**

<details><summary>Answer</summary>

**`B: 3`** — the state is **preserved**.

Both branches render `<Counter />` at the **same position in the tree with the same type**, so React treats it as the same component instance and only updates the props. The `label` changes; `n` survives.

To reset it, change the identity:
```jsx
{show ? <Counter key="a" label="A" /> : <Counter key="b" label="B" />}   // → B: 0
```
This is the flip side of Q16 — keys control identity, and identity controls state.
</details>

---

## E. Rendering traps

### Q19 — the `&&` leak
```jsx
function App({ items = [] }) {
  return (
    <div>
      {items.length && <List items={items} />}
      {items.length > 0 && <List items={items} />}
    </div>
  );
}
```
**With an empty array, what renders?**

<details><summary>Answer</summary>

The first line renders a literal **`0`** on the page. The second renders nothing.

`items.length` is `0`, and `0 && x` evaluates to `0` — which React **does render** (only `false`, `null`, `undefined` and `true` are skipped). The `""` empty string renders as nothing, but `0` and `NaN` are visible.

```jsx
{items.length > 0 && <List />}       // ✅ coerce to a real boolean
{!!items.length && <List />}         // ✅
{items.length ? <List /> : null}     // ✅
```
In React Native this is worse — it throws *"Text strings must be rendered within a `<Text>` component."*
</details>

### Q20 — calling vs passing a handler
```jsx
function App() {
  const [count, setCount] = useState(0);
  const inc = () => setCount(c => c + 1);

  return (
    <>
      <button onClick={inc}>A</button>
      <button onClick={inc()}>B</button>
      <button onClick={() => inc()}>C</button>
    </>
  );
}
```
<details><summary>Answer</summary>

**B causes an infinite render loop** (React throws *"Too many re-renders"*).

`onClick={inc()}` **calls** `inc` during render, which sets state, which re-renders, which calls it again. A and C are both correct — C just adds a wrapper, needed when you pass arguments: `onClick={() => inc(5)}`.
</details>

### Q21 — setState during render
```jsx
function App() {
  const [count, setCount] = useState(0);
  setCount(count + 1);
  return <p>{count}</p>;
}
```
<details><summary>Answer</summary>

**`Error: Too many re-renders. React limits the number of renders to prevent an infinite loop.`**

Render must be pure. The legitimate version — adjusting state when a prop changes — needs a guard so it converges:
```jsx
function List({ items }) {
  const [prevItems, setPrevItems] = useState(items);
  const [selection, setSelection] = useState(null);

  if (items !== prevItems) {       // ✅ a guarded render-phase update is allowed
    setPrevItems(items);
    setSelection(null);
  }
  ...
}
```
This is still better written as `key` on the parent most of the time.
</details>

### Q22 — hooks order
```jsx
function App({ isLoggedIn }) {
  if (isLoggedIn) {
    const [user, setUser] = useState(null);
  }
  const [theme, setTheme] = useState("dark");
  return null;
}
```
<details><summary>Answer</summary>

**`Error: Rendered fewer hooks than expected` / "React has detected a change in the order of Hooks"** when `isLoggedIn` flips.

React identifies hooks **by call order**, not by name — it keeps an array per component and walks it in sequence. A conditional hook shifts every subsequent index, so `theme` would read `user`'s slot.

```jsx
// ✅ Always call every hook, unconditionally, at the top level
const [user, setUser] = useState(null);
const [theme, setTheme] = useState("dark");
if (!isLoggedIn) return <Login />;      // early return AFTER the hooks
```
</details>

---

## F. Refs

### Q23
```jsx
function App() {
  const [stateCount, setStateCount] = useState(0);
  const refCount = useRef(0);

  console.log("render", stateCount, refCount.current);

  return (
    <>
      <button onClick={() => setStateCount(s => s + 1)}>state</button>
      <button onClick={() => { refCount.current += 1; console.log("ref now", refCount.current); }}>ref</button>
    </>
  );
}
```
**Click "ref" three times, then "state" once. What logs?**

<details><summary>Answer</summary>

```
render 0 0          (mount)
ref now 1
ref now 2
ref now 3           ← NO re-render in between; the screen never updated
render 1 3          ← the state click re-renders and now shows the ref's value
```
`useRef` is a **mutable box that survives renders but never triggers one**. Use it for DOM nodes, timer ids, previous values, instance-like flags — anything the UI doesn't need to display.
</details>

### Q24
```jsx
function App() {
  const inputRef = useRef(null);
  console.log(inputRef.current);

  useEffect(() => { console.log("effect:", inputRef.current); }, []);

  return <input ref={inputRef} />;
}
```
<details><summary>Answer</summary>

```
null
effect: <input />
```
During render the DOM doesn't exist yet. Refs are attached during the **commit** phase, so they're only populated from `useLayoutEffect`/`useEffect` onwards — which is why autofocus goes in an effect:
```jsx
useEffect(() => { inputRef.current?.focus(); }, []);
```
</details>

---

## G. Context

### Q25
```jsx
const ThemeContext = createContext("light");

function App() {
  const [theme, setTheme] = useState("light");
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <Toolbar />
    </ThemeContext.Provider>
  );
}

const Toolbar = React.memo(() => {
  console.log("Toolbar render");
  return <Button />;
});

function Button() {
  const { theme } = useContext(ThemeContext);
  console.log("Button render");
  return <button>{theme}</button>;
}
```
**What happens when `setTheme` is called?**

<details><summary>Answer</summary>

```
Toolbar render      ← memo does NOT help
Button render
```
Two things are happening:

1. **`useContext` bypasses `memo` entirely.** Any consumer re-renders when the context value changes, however many memoized layers sit above it.
2. **The value is a new object every render** (`{ theme, setTheme }`), so *every* consumer re-renders even when `theme` itself is unchanged.

```jsx
const value = useMemo(() => ({ theme, setTheme }), [theme]);   // ✅ stable reference
```
And for the classic "my whole app re-renders" problem, **split the contexts** — a rarely-changing `ThemeContext` and a frequently-changing `UserContext` — or reach for Zustand/Redux where selector-based subscriptions give you fine-grained updates.
</details>

### Q26
```jsx
const Ctx = createContext("default");

function App() {
  return <><Child /><Ctx.Provider value="provided"><Child /></Ctx.Provider></>;
}
function Child() { return <p>{useContext(Ctx)}</p>; }
```
<details><summary>Answer</summary>

```
default
provided
```
A consumer with no Provider above it falls back to the **`createContext` default argument** — it does not throw. That silent fallback hides bugs, so a typed context usually guards it:

```jsx
const Ctx = createContext(null);
export function useCtx() {
  const v = useContext(Ctx);
  if (v === null) throw new Error("useCtx must be used inside <CtxProvider>");
  return v;
}
```
</details>

---

## H. StrictMode & lifecycle

### Q27
```jsx
function App() {
  console.log("render");
  useEffect(() => {
    console.log("effect");
    return () => console.log("cleanup");
  }, []);
  return null;
}

// <StrictMode><App /></StrictMode>   — React 18, development
```
<details><summary>Answer</summary>

```
render
render        ← the component function is called twice
effect
cleanup       ← React 18 StrictMode mounts, unmounts and remounts
effect
```
Both behaviours are intentional development-only checks:
- **Double render** surfaces impure render logic (mutating props, writing to a module-level variable, `Math.random()` in render).
- **Double effect** surfaces missing cleanup — a subscription or fetch with no teardown will visibly misbehave.

In **production** you get one `render` and one `effect`. Candidates often misdiagnose this as "React is calling my API twice" — the correct response is "so my effect needs cleanup", not "so I'll disable StrictMode".
</details>

### Q28
```jsx
let renders = 0;
function App() {
  renders++;                      // ❌ side effect during render
  return <p>{renders}</p>;
}
```
**In StrictMode, what does it display?**

<details><summary>Answer</summary>

**`2`** on the first mount (the function ran twice), and the number keeps drifting upward unpredictably.

This is exactly what the double render exists to expose. Render must be a **pure function of props and state** — count in a ref or state instead:
```jsx
const renders = useRef(0);
useEffect(() => { renders.current += 1; });
```
</details>

---

## I. Performance hooks

### Q29
```jsx
function App() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");

  const expensive = useMemo(() => {
    console.log("computing");
    return count * 2;
  }, [count]);

  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>count {count}</button>
      <input value={text} onChange={e => setText(e.target.value)} />
      <p>{expensive}</p>
    </>
  );
}
```
**Does "computing" log while typing?**

<details><summary>Answer</summary>

**No.** Typing changes `text`, which re-renders the component, but `useMemo` sees `[count]` unchanged and returns the cached value. "computing" logs only on mount and on each count change.

Caveat to state: `useMemo` is a **performance hint**, not a semantic guarantee — React may discard the cache (e.g. to free memory). Never put logic with side effects or required correctness inside it.
</details>

### Q30
```jsx
function App() {
  const [count, setCount] = useState(0);

  const fn1 = () => count;
  const fn2 = useCallback(() => count, [count]);
  const fn3 = useCallback(() => count, []);

  console.log(fn1(), fn2(), fn3());

  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```
**After three clicks, what logs?**

<details><summary>Answer</summary>

```
3 3 0
```
- `fn1` — recreated each render, closes over the current `count`. ✅ correct value, ❌ new reference.
- `fn2` — recreated whenever `count` changes. ✅ correct value, ✅ stable between unrelated renders.
- `fn3` — created **once** with `count = 0` frozen in its closure. ❌ **stale**.

An empty dependency array on a `useCallback` that reads state is the most common stale-closure bug in React. Either list the dependency, or use the updater form / a ref so you don't need one.
</details>

---

## J. Forms

### Q31
```jsx
function App() {
  const [value, setValue] = useState("");

  return <>
    <input value={value} />
    <input value={value} onChange={e => setValue(e.target.value)} />
    <input defaultValue="hello" />
  </>;
}
```
<details><summary>Answer</summary>

1. **Read-only and warns:** *"You provided a `value` prop to a form field without an `onChange` handler. This will render a read-only field."* Typing does nothing.
2. **Correct controlled input.**
3. **Uncontrolled** — React sets the initial value, then the DOM owns it. No warning.

Also: `value={undefined}` → uncontrolled; switching to a defined value later triggers *"A component is changing an uncontrolled input to be controlled."* Guard with `value={value ?? ""}`.
</details>

### Q32
```jsx
function Form() {
  const [form, setForm] = useState({ name: "", email: "" });

  const onChange = (e) => setForm({ [e.target.name]: e.target.value });

  return <>
    <input name="name" value={form.name} onChange={onChange} />
    <input name="email" value={form.email} onChange={onChange} />
  </>;
}
```
**Type into "name", then into "email". What happens?**

<details><summary>Answer</summary>

Typing in "email" **wipes the name field**, and React warns that the name input switched from controlled to uncontrolled (`form.name` becomes `undefined`).

The setter **replaces** the whole object instead of merging — class `this.setState` merged shallowly, but `useState` does not.

```jsx
const onChange = (e) =>
  setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));   // ✅
```
</details>

---

## K. Async & rendering order

### Q33
```jsx
function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    console.log("1: effect");
    fetchData().then((d) => {
      console.log("3: resolved");
      setData(d);
      setLoading(false);
    });
    console.log("2: after fetch call");
  }, []);

  console.log("render — loading:", loading);
  return loading ? <Spinner /> : <View data={data} />;
}
```
<details><summary>Answer</summary>

```
render — loading: true
1: effect
2: after fetch call
3: resolved
render — loading: false
```
Order to narrate: **render runs first** (which is why the spinner shows), the effect runs **after** the commit and paint, `fetch` returns immediately (the `.then` is queued), and the resolution triggers one re-render — one, not two, thanks to React 18's automatic batching of `setData` and `setLoading`.
</details>

### Q34
```jsx
function App() {
  const [count, setCount] = useState(0);

  const onClick = () => {
    flushSync(() => setCount(1));
    console.log("after flushSync:", document.querySelector("p").textContent);
    setCount(2);
    console.log("after setCount:", document.querySelector("p").textContent);
  };

  return <><p>{count}</p><button onClick={onClick}>go</button></>;
}
```
<details><summary>Answer</summary>

```
after flushSync: 1
after setCount: 1
```
`flushSync` forces React to render and commit **synchronously**, so the DOM already reads `1` on the next line. The plain `setCount(2)` is batched and hasn't committed yet, so the DOM still says `1`.

Use `flushSync` sparingly — it defeats batching and concurrent rendering. Legitimate cases: measuring the DOM right after an update, or scrolling to an element you just added.
</details>

---

## L. Component definition traps

### Q35
```jsx
function Parent() {
  const [count, setCount] = useState(0);

  function Child() {                    // ❌ defined INSIDE Parent
    const [text, setText] = useState("");
    return <input value={text} onChange={e => setText(e.target.value)} />;
  }

  return <><button onClick={() => setCount(c => c + 1)}>{count}</button><Child /></>;
}
```
**Type into the input, then click the button.**

<details><summary>Answer</summary>

**The input clears and loses focus on every click.**

`Child` is a **new function identity on every render of `Parent`**, so React sees a different component type at that position, unmounts the old tree and mounts a fresh one. All its state, effects and DOM nodes are destroyed and rebuilt.

**Always define components at module scope.** If `Child` needs data from `Parent`, pass it as props. (Same bug class as `key={Math.random()}` in Q17.)
</details>

### Q36
```jsx
const Comp = () => {
  return
    <div>Hello</div>;
};
```
<details><summary>Answer</summary>

Renders **nothing** (`undefined`), and in older React versions throws *"Nothing was returned from render."*

**Automatic semicolon insertion** puts a `;` right after `return`. Put the opening bracket on the same line, or wrap in parentheses:
```jsx
return (
  <div>Hello</div>
);
```
</details>

### Q37
```jsx
function App() {
  return (
    <div>
      <h1>Title</h1>
      <p>Text</p>
    </div>
    <footer>Footer</footer>
  );
}
```
<details><summary>Answer</summary>

**A compile error:** *"JSX expressions must have one parent element"* / *"Adjacent JSX elements must be wrapped in an enclosing tag."*

JSX compiles to a single `createElement` call, so there must be one root. Wrap in a Fragment:
```jsx
return <>
  <div>…</div>
  <footer>Footer</footer>
</>;
```
Use the long form `<React.Fragment key={id}>` when you need a key (e.g. mapping pairs of `<dt>`/`<dd>`) — the shorthand `<>` can't take props.
</details>

---

## M. A few rapid-fire ones

### Q38
```jsx
const [state, setState] = useState(() => {
  console.log("initializer");
  return expensiveInit();
});
```
vs
```jsx
const [state, setState] = useState(expensiveInit());
```
<details><summary>Answer</summary>

The first (**lazy initialiser**) runs `expensiveInit` **once, on mount**. The second calls it on **every render** and throws the result away — React ignores the argument after the first render, but your function still ran.

Pass a *function*, not a *call*, whenever the initial value is expensive (parsing localStorage, building a big array).
</details>

### Q39
```jsx
<button onClick={handleClick}>A</button>
<button onClick={() => handleClick(id)}>B</button>
<button onClick={handleClick(id)}>C</button>
<button onClick={handleClick.bind(null, id)}>D</button>
```
<details><summary>Answer</summary>

- **A** ✅ passes the function; React calls it with the event.
- **B** ✅ correct way to pass an argument.
- **C** ❌ calls it during render — an immediate side effect, and likely "Too many re-renders" if it sets state.
- **D** ✅ works, equivalent to B, but a new function each render just like B (so no memo benefit either way).
</details>

### Q40
```jsx
function App() {
  const [items, setItems] = useState([3, 1, 2]);
  const sorted = items.sort((a, b) => a - b);
  return <p>{sorted.join(",")} | {items.join(",")}</p>;
}
```
<details><summary>Answer</summary>

```
1,2,3 | 1,2,3
```
`sort` **mutates in place** and returns the same array — so you've mutated state during render (impure), and `sorted` and `items` are the same reference. In StrictMode's double render you may see inconsistent results, and React can't detect the change for memoization.

```jsx
const sorted = [...items].sort((a, b) => a - b);   // ✅
const sorted = items.toSorted((a, b) => a - b);    // ✅ ES2023, non-mutating
const sorted = useMemo(() => [...items].sort((a, b) => a - b), [items]); // ✅ + cached
```
</details>

---

## The patterns behind all of these

| Pattern | Rule to say out loud |
|---|---|
| Stale state in a handler | "Each render has its own props, state and handlers — the closure captured that render's value." |
| `setState` doesn't update immediately | "State is a snapshot; the new value exists in the next render." |
| Mutation doesn't re-render | "React compares with `Object.is`, so you need a new reference at every level you changed." |
| Effect loops | "A new object/array/function dependency is a new reference every render." |
| Lost input state | "Keys and element type control identity, and identity controls state." |
| `memo` not working | "Shallow comparison fails on inline objects and functions — and `useContext` bypasses `memo` entirely." |
| Double render/effect | "StrictMode in development only — it's exposing impurity or missing cleanup, not a bug in React." |
| Hooks error | "Hooks are identified by call order, so they must be unconditional and top-level." |

**When you're asked one of these, say the rule before you say the output.** Getting `0` right is worth little; "this logs `0` because the handler closed over this render's `count`" is the whole answer.
