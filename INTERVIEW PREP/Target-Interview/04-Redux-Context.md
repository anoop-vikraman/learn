# 04 · Redux & Context API Basics

## 1. Types of State (start your answer with this)

| Type | Example | Where it lives |
|---|---|---|
| **Local UI state** | modal open, input value | `useState` |
| **Shared / global client state** | auth user, theme, cart | Context / Redux / Zustand |
| **Server state** | API data (users, products) | TanStack Query / RTK Query (caching!) |
| **URL state** | filters, page, selected tab | Query params / router |
| **Form state** | values, errors, touched | React Hook Form / local |

> "I keep state as local as possible and lift it only when needed. Server data goes into a fetching/caching library rather than Redux."

---

## 2. Context API

**Purpose:** pass data deep through the tree **without prop drilling**. It's a **dependency injection** mechanism, not a full state manager.

```jsx
// 1. Create
const AuthContext = createContext(null);

// 2. Provide
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const login = useCallback(async (creds) => { const u = await api.login(creds); setUser(u); }, []);
  const logout = useCallback(() => setUser(null), []);
  const value = useMemo(() => ({ user, login, logout }), [user, login, logout]); // stable value!
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3. Consume via a custom hook (with a safety check)
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// Usage
<AuthProvider><App /></AuthProvider>
const { user, logout } = useAuth();
```

### Context performance problem
**Every consumer re-renders whenever the Provider's `value` changes**, even if it only uses part of it. `React.memo` on the consumer doesn't stop this.

Fixes:
1. `useMemo` the value object (otherwise a new object every render → every consumer re-renders).
2. **Split contexts**: `ThemeContext`, `AuthContext`, or separate `StateContext` and `DispatchContext`.
3. For frequently changing, widely shared state → use Redux/Zustand (selector-based subscriptions).

### Good Context use cases
Theme, locale/i18n, auth user, feature flags: **low-frequency updates**.

### Context + useReducer = mini Redux
```jsx
const CartStateCtx = createContext();
const CartDispatchCtx = createContext();
function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  return (
    <CartDispatchCtx.Provider value={dispatch}>   {/* dispatch is stable */}
      <CartStateCtx.Provider value={state}>{children}</CartStateCtx.Provider>
    </CartDispatchCtx.Provider>
  );
}
```

---

## 3. Redux Core Concepts

**Redux** = a predictable state container. A single **store** holds the global state. State changes only by **dispatching actions** to **pure reducer** functions.

### Three principles
1. **Single source of truth**: one store.
2. **State is read-only**: only changed by dispatching actions.
3. **Changes are made with pure functions**: reducers `(state, action) => newState`.

### Data flow (unidirectional)
```
UI event → dispatch(action) → middleware (thunk/logger) → reducer(state, action) → new state
   ↑                                                                                    │
   └──────────── components re-render (useSelector picks the slice they need) ──────────┘
```

| Term | Meaning |
|---|---|
| **Action** | Plain object `{ type: "todos/added", payload: {...} }` |
| **Action creator** | Function that returns an action |
| **Reducer** | Pure function, no side effects, no mutation (immutable updates) |
| **Store** | Holds state; `getState()`, `dispatch()`, `subscribe()` |
| **Middleware** | Sits between dispatch and reducer: async (thunk), logging, analytics |
| **Selector** | Function that reads/derives data from state: `state => state.cart.items` |

---

## 4. Redux Toolkit (RTK): the modern standard

Removes boilerplate. Uses **Immer** internally, so you can write "mutating" code that produces immutable updates.

```js
// features/counter/counterSlice.js
import { createSlice } from "@reduxjs/toolkit";

const counterSlice = createSlice({
  name: "counter",
  initialState: { value: 0 },
  reducers: {
    increment: (state) => { state.value += 1; },          // Immer makes this safe
    incrementBy: (state, action) => { state.value += action.payload; },
    reset: () => ({ value: 0 }),
  },
});
export const { increment, incrementBy, reset } = counterSlice.actions;
export default counterSlice.reducer;
```

```js
// app/store.js
import { configureStore } from "@reduxjs/toolkit";
import counterReducer from "../features/counter/counterSlice";
export const store = configureStore({ reducer: { counter: counterReducer } });
// configureStore adds thunk + Redux DevTools + immutability/serializability checks by default
```

```jsx
// main.jsx
<Provider store={store}><App /></Provider>

// Component
import { useSelector, useDispatch } from "react-redux";
function Counter() {
  const value = useSelector((state) => state.counter.value); // re-renders only if this value changes
  const dispatch = useDispatch();
  return <button onClick={() => dispatch(increment())}>{value}</button>;
}
```

### Async with `createAsyncThunk`
```js
export const fetchUsers = createAsyncThunk("users/fetch", async (_, { rejectWithValue }) => {
  try {
    const res = await fetch("/api/users");
    if (!res.ok) throw new Error("Failed");
    return await res.json();
  } catch (e) { return rejectWithValue(e.message); }
});

const usersSlice = createSlice({
  name: "users",
  initialState: { list: [], status: "idle", error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending,   (s) => { s.status = "loading"; })
      .addCase(fetchUsers.fulfilled, (s, a) => { s.status = "succeeded"; s.list = a.payload; })
      .addCase(fetchUsers.rejected,  (s, a) => { s.status = "failed"; s.error = a.payload; });
  },
});
// component: useEffect(() => { dispatch(fetchUsers()); }, [dispatch]);
```

### RTK Query (name-drop)
A data fetching and caching layer built into RTK: `createApi` generates hooks like `useGetUsersQuery()` with caching, dedupe, and invalidation by tags.

### Memoized selectors
```js
import { createSelector } from "@reduxjs/toolkit";
const selectTodos = (s) => s.todos;
export const selectDone = createSelector([selectTodos], (todos) => todos.filter(t => t.done));
// without memoization, filter returns a new array every time → useSelector forces a re-render
```

---

## 5. Context vs Redux vs Zustand

| | Context | Redux Toolkit | Zustand |
|---|---|---|---|
| What it is | Dependency injection | Full state management | Minimal store |
| Boilerplate | Low | Medium | Very low |
| Re-render control | All consumers re-render | Selector-based (fine-grained) | Selector-based |
| DevTools / time travel | ❌ | ✅ | ✅ (via middleware) |
| Middleware / async | Manual | Thunk, RTK Query | Simple async functions |
| Best for | Theme, auth, locale | Large apps, complex flows, big teams | Small–medium apps |

**Answer template:**
> "Context is great for low-frequency global values like theme or auth, but every consumer re-renders on change. For complex, frequently updated shared state with many developers, I'd use Redux Toolkit: predictable flow, DevTools, selector-based re-renders, and middleware. For server data I'd use RTK Query or TanStack Query instead of hand-rolled thunks."

---

## 🎤 Interview Questions

1. What problem does Context solve? What are its drawbacks?
2. How do you prevent unnecessary re-renders with Context?
3. Explain the Redux data flow.
4. Why must reducers be pure? → predictability, time-travel, testability, change detection by reference.
5. What is middleware? How does Redux handle async? → thunk; dispatch functions.
6. What does Redux Toolkit improve? → `createSlice`, Immer, `configureStore` defaults, less boilerplate.
7. How does `useSelector` decide to re-render? → strict reference (`===`) comparison of the returned value.
8. When would you NOT use Redux?
9. Context vs Redux?

## ⚠️ Traps
- Returning a new object/array from `useSelector` every time (`state => state.items.filter(...)`) → re-render on every store update. Use `createSelector`.
- In RTK reducers, either mutate the draft **or** return new state, never both.
- Don't put non-serializable values (Promises, class instances, functions) in the Redux store.
