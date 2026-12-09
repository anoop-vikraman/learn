# 03 · React Basics & Hooks

## 1. Core Concepts

| Concept | One-liner |
|---|---|
| **React** | A library for building UIs from **components**. UI = f(state). |
| **JSX** | Syntax sugar for `React.createElement(type, props, ...children)`. Compiles to plain JS objects (React elements). |
| **Component** | A function that takes `props` and returns JSX. Name must start with a capital letter. |
| **Virtual DOM** | Lightweight JS object tree. On update, React builds a new tree, **diffs** it with the old one (**reconciliation**), and applies minimal real DOM changes. |
| **Fiber** | React's reconciliation engine (React 16+). Splits work into units so it can pause, prioritise, and resume. Enables concurrent features. |
| **Declarative** | You describe *what* the UI should look like for a state, and React figures out *how* to update the DOM. |
| **One-way data flow** | Data flows parent → child via props. Children notify parents via callback props. |

### Render & Commit phases
1. **Trigger**: initial render, or a state/props/context change.
2. **Render phase**: React calls your components (must be **pure**) and builds the new tree. Can be interrupted.
3. **Commit phase**: applies DOM changes, then runs `useLayoutEffect`, then (after paint) `useEffect`.

### When does a component re-render?
1. Its **state** changes.
2. Its **parent re-renders** (even if props didn't change, unless wrapped in `React.memo`).
3. A **context** it consumes changes.

> Props changing on their own don't cause a re-render. The parent re-rendering does.

### Reconciliation and `key`
- Different element type → tear down the subtree and rebuild.
- Same type → update props and recurse into children.
- Lists use `key` to match items across renders. **Keys must be stable and unique among siblings.**
- ❌ Don't use the array index as key when the list can reorder, insert, or delete. It mixes up state between items (e.g. input values jump to the wrong rows).

```jsx
{todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}
```

---

## 2. Props

- **Read-only** inputs passed from parent to child. A component must never modify its props.
- Can be any value: strings, numbers, objects, functions (callbacks), JSX, components.
- `children` is a special prop: whatever you put between the tags.

```jsx
function Button({ label, onClick, variant = "primary", ...rest }) {   // destructure + default + rest
  return <button className={`btn btn-${variant}`} onClick={onClick} {...rest}>{label}</button>;
}

function Card({ title, children }) {
  return <div className="card"><h2>{title}</h2>{children}</div>;
}

<Card title="Profile"><p>Content goes here</p></Card>
```

### Child → Parent communication (lifting state up)
```jsx
function Parent() {
  const [value, setValue] = useState("");
  return <SearchInput value={value} onChange={setValue} />;   // pass the callback down
}
function SearchInput({ value, onChange }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}
```

### Props vs State
| Props | State |
|---|---|
| Passed from parent | Owned by the component |
| Read-only | Changeable via setter |
| Changing them = parent re-renders | Changing it = this component re-renders |

### Prop drilling
Passing props through many layers that don't use them. Fixes: **composition** (pass `children` or a component), **Context**, or a state library (Redux/Zustand).

---

## 3. Controlled vs Uncontrolled Components

```jsx
// Controlled: React state is the source of truth
const [email, setEmail] = useState("");
<input value={email} onChange={e => setEmail(e.target.value)} />

// Uncontrolled: the DOM holds the value, read via ref
const ref = useRef();
<input defaultValue="" ref={ref} />   // read ref.current.value on submit
```
Controlled = easy validation and conditional UI. Uncontrolled = less re-rendering (React Hook Form uses this).

---

## 4. Hooks

**Rules of Hooks:**
1. Call hooks only at the **top level**: not inside loops, conditions, or nested functions.
2. Call hooks only from **React function components or custom hooks**.

*Why?* React identifies hooks by **call order** on each render (stored as a linked list on the fiber). Conditional calls shift the order and break state.

### `useState`
```jsx
const [count, setCount] = useState(0);
const [data, setData] = useState(() => expensiveInit());   // lazy initialiser runs only once

setCount(count + 1);         // uses the value from THIS render
setCount(c => c + 1);        // functional update: use when the new state depends on the old one

// Objects/arrays: always create a NEW reference (immutability)
setUser(prev => ({ ...prev, name: "New" }));
setTodos(prev => [...prev, newTodo]);
setTodos(prev => prev.filter(t => t.id !== id));
setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
```

**Key facts:**
- State updates are **asynchronous and batched**. React 18 batches automatically everywhere (event handlers, timeouts, promises).
- `console.log(count)` right after `setCount` shows the **old** value. State is a snapshot per render.
- React bails out of the re-render if the new state is `Object.is` equal to the old one. That's why mutating an object and setting it again **won't re-render**.

```jsx
// Classic question: what's count after a click?
const handle = () => { setCount(count + 1); setCount(count + 1); setCount(count + 1); };
// → +1 (all three read the same snapshot)
const handle2 = () => { setCount(c => c + 1); setCount(c => c + 1); setCount(c => c + 1); };
// → +3
```

### `useEffect`
Runs **side effects after render and paint**: data fetching, subscriptions, timers, manual DOM work, logging.

```jsx
useEffect(() => { /* runs after EVERY render */ });
useEffect(() => { /* runs ONCE after mount */ }, []);
useEffect(() => { /* runs when a or b change */ }, [a, b]);

useEffect(() => {
  const onResize = () => setWidth(window.innerWidth);
  window.addEventListener("resize", onResize);
  return () => window.removeEventListener("resize", onResize);   // CLEANUP
}, []);
```

**Cleanup runs:** before the effect re-runs (on deps change) **and** on unmount.

**Lifecycle mapping (class → hooks):**
| Class | Hook |
|---|---|
| `componentDidMount` | `useEffect(fn, [])` |
| `componentDidUpdate` | `useEffect(fn, [deps])` |
| `componentWillUnmount` | return a cleanup from `useEffect` |
| `shouldComponentUpdate` | `React.memo` |

**Common mistakes:**
- Missing dependencies → stale values. Trust the `exhaustive-deps` ESLint rule.
- Object/array/function in deps that's recreated every render → **infinite loop** or constant re-runs. Fix with `useMemo` / `useCallback`, or move it inside the effect.
- Calling `setState` unconditionally inside an effect with no deps → infinite loop.
- Using an effect to **derive** state. If you can compute it during render, don't use state plus an effect:
```jsx
// ❌ const [fullName, setFullName] = useState(""); useEffect(() => setFullName(first + " " + last), [first, last]);
// ✅ const fullName = first + " " + last;
```

**StrictMode (dev only):** mounts → unmounts → mounts again so you notice missing cleanups. That's why effects run twice in dev.

### `useLayoutEffect`
Same as `useEffect`, but runs **synchronously after DOM mutations and before paint**. Use it to measure the DOM (positions/sizes) and avoid flicker. It blocks paint, so use it sparingly.

### `useRef`
A mutable box `{ current }` that **persists across renders without causing re-renders**.
```jsx
const inputRef = useRef(null);
<input ref={inputRef} />;  inputRef.current.focus();   // 1. DOM access

const renderCount = useRef(0);
renderCount.current++;                                  // 2. mutable value, no re-render

const prevValue = useRef();
useEffect(() => { prevValue.current = value; });       // 3. remember the previous value
```

### `useMemo` & `useCallback`
```jsx
const sorted = useMemo(() => bigList.sort(compare), [bigList]);   // memoises a VALUE
const handleClick = useCallback(() => doSomething(id), [id]);     // memoises a FUNCTION
// useCallback(fn, deps) === useMemo(() => fn, deps)
```
Use them when:
1. The computation is genuinely expensive.
2. You pass the value/function to a `React.memo` child (keeps a stable reference).
3. It's a dependency of another hook.

Don't wrap everything: memoisation has its own cost. (The React Compiler automates this in newer setups.)

### `React.memo`
```jsx
const Row = React.memo(function Row({ item, onSelect }) { /* ... */ });
```
Skips re-rendering if props are shallowly equal. Useless if the parent passes a new object/function each render, so pair it with `useMemo`/`useCallback`.

### `useContext`
Reads the nearest Provider's value. See [04-Redux-Context](04-Redux-Context.md).

### `useReducer`
For complex state with multiple sub-values, or when the next state depends on the previous one through many action types.
```jsx
function reducer(state, action) {
  switch (action.type) {
    case "increment": return { ...state, count: state.count + 1 };
    case "reset":     return { ...state, count: 0 };
    default: throw new Error("Unknown action");
  }
}
const [state, dispatch] = useReducer(reducer, { count: 0 });
dispatch({ type: "increment" });
```

### Other hooks to name-drop
- `useId`: stable unique IDs for accessibility (label/input pairs), SSR-safe.
- `useTransition` / `useDeferredValue`: mark updates as non-urgent (keep typing smooth while a big list filters).
- `useImperativeHandle` + `forwardRef`: expose custom methods to a parent ref.
- React 19: `use()`, `useActionState`, `useOptimistic`, `useFormStatus`; `ref` as a normal prop.

---

## 5. Custom Hooks

Functions starting with `use` that combine other hooks to **reuse stateful logic** (not state itself: each call gets its own state).

```jsx
function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  useEffect(() => {
    let ignore = false;
    setState(s => ({ ...s, loading: true }));
    fetch(url)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(data => !ignore && setState({ data, loading: false, error: null }))
      .catch(error => !ignore && setState({ data: null, loading: false, error }));
    return () => { ignore = true; };
  }, [url]);
  return state;
}

function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
}
```

---

## 6. Other Must-Knows

- **Fragments**: `<>...</>` group without an extra DOM node. Use `<Fragment key>` in lists.
- **Conditional rendering**: `cond && <X/>` (careful: `0 && <X/>` renders `0`, so use `count > 0 &&`), ternary, early return.
- **Error Boundaries**: class components with `componentDidCatch` / `getDerivedStateFromError`. They catch render errors in children, **not** errors in event handlers or async code.
- **Portals**: `createPortal(child, document.body)` for modals and tooltips (escapes `overflow: hidden` / z-index).
- **Synthetic events**: React wraps native events. Since React 17, events are delegated to the root container.
- **HOC (Higher-Order Component)**: `withAuth(Component)` returns an enhanced component. Mostly replaced by hooks.
- **Render props**: `<DataFetcher render={data => <List data={data}/>} />`.

---

## 🎤 Interview Questions

1. What is the Virtual DOM and how does reconciliation work?
2. Why are keys important? Why not index?
3. Props vs state?
4. Why does `setState` not update immediately? → batched, snapshot per render.
5. Explain the `useEffect` dependency array and cleanup.
6. `useEffect` vs `useLayoutEffect`?
7. `useMemo` vs `useCallback` vs `React.memo`?
8. `useRef` vs `useState`? → ref doesn't trigger a re-render.
9. Rules of hooks and why? → call-order based storage.
10. What causes infinite loops in `useEffect`?
11. Controlled vs uncontrolled components?
12. How do you share logic between components? → custom hooks.
13. What is prop drilling and how do you avoid it?

## ⚠️ Traps
- Mutating state (`arr.push` then `setArr(arr)`) → no re-render.
- `{count && <X/>}` renders `0` when count is 0.
- Effect runs twice in dev → StrictMode, not a bug.
- Defining a component **inside** another component remounts it every render (state lost).
