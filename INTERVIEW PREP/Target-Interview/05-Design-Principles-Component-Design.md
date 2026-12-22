# 05 · Design Principles, Component-Based Design & Modularity

## 1. General Design Principles

| Principle | Meaning | Frontend example |
|---|---|---|
| **DRY** (Don't Repeat Yourself) | One source of truth for each piece of logic | Shared `useFetch` hook, `formatCurrency()` util |
| **KISS** (Keep It Simple) | Simplest solution that works | `useState` before reaching for Redux |
| **YAGNI** (You Aren't Gonna Need It) | Don't build for hypothetical futures | No generic "config-driven everything" component until needed |
| **Separation of Concerns** | Each part handles one concern | UI component vs data hook vs API service |
| **Composition over Inheritance** | Build by combining small pieces | React components use `children`/props, never `extends` |
| **Single Source of Truth** | Don't duplicate state | Derive `total` from `items`; don't store both |
| **Law of Demeter** | Talk to direct friends only | Avoid `props.user.company.address.city` deep reaching |

> **Caveat on DRY:** don't over-abstract. "Duplication is cheaper than the wrong abstraction." Wait until there are 2–3 real cases.

---

## 2. SOLID (with React examples)

### S: Single Responsibility
A component or module should have **one reason to change**.
```jsx
// ❌ UserPage fetches, transforms, handles the form, and renders everything
// ✅ split:
function UserPage() {
  const { user, loading } = useUser(id);        // data logic → hook
  if (loading) return <Spinner />;
  return <UserProfile user={user} />;           // presentation → component
}
```

### O: Open/Closed
Open for **extension**, closed for **modification**. Extend through props/composition instead of editing internals.
```jsx
// ❌ adding a new type means editing the component
function Button({ type }) { if (type === "danger") ... else if (type === "success") ... }

// ✅ extend via props/children without touching Button
function Button({ icon, children, className, ...rest }) {
  return <button className={cn("btn", className)} {...rest}>{icon}{children}</button>;
}
<Button icon={<TrashIcon />} className="btn-danger">Delete</Button>
```

### L: Liskov Substitution
A subtype should be usable wherever its base is expected. In React: a specialised component should honour the base component's contract.
```jsx
// A <PrimaryButton> should accept everything <button> does (onClick, disabled, type, aria-*)
const PrimaryButton = (props) => <button {...props} className="primary" />;
```

### I: Interface Segregation
Don't force components to depend on props they don't use.
```jsx
// ❌ <Avatar user={entireUserObjectWith50Fields} />
// ✅ <Avatar src={user.avatarUrl} alt={user.name} size="sm" />
```

### D: Dependency Inversion
Depend on **abstractions**, not concrete implementations. Inject dependencies.
```jsx
// ❌ component directly calls axios.get("https://api.x.com/users")
// ✅ component → hook → service interface; the service can be swapped (REST, GraphQL, mock)
const userService = { getUsers: () => http.get("/users") };
function useUsers(service = userService) { /* ... */ }
```

---

## 3. Component-Based Design

**Idea:** build the UI from **small, independent, reusable, composable** components, each owning its markup, logic, and styles.

### Thinking in React (the 5 steps, often asked)
1. Break the UI into a **component hierarchy** (draw boxes on the mockup).
2. Build a **static version** with props only.
3. Find the **minimal state** (what changes and can't be derived?).
4. Decide **where state lives** (closest common parent).
5. Add **inverse data flow** (callbacks to update the parent).

### Types of components
| Type | Responsibility | Example |
|---|---|---|
| **Presentational / UI (dumb)** | How things look. Props in, JSX out. No data fetching. | `Button`, `Card`, `UserAvatar` |
| **Container / Smart** | How things work. Fetch data, hold state, pass to presentational. | `UserListContainer` |
| **Layout** | Structure/positioning | `PageLayout`, `Sidebar`, `Grid` |
| **Page / Route** | Composes features for a URL | `DashboardPage` |

> Today, **custom hooks** mostly replace container components: `useUsers()` + a presentational `UserList`.

### Atomic Design (Brad Frost)
- **Atoms**: Button, Input, Label, Icon
- **Molecules**: SearchBar (Input + Button), FormField (Label + Input + Error)
- **Organisms**: Header, ProductCard grid, LoginForm
- **Templates**: page layouts with placeholders
- **Pages**: templates filled with real data

### Composition patterns
```jsx
// 1. children (containment)
<Modal isOpen={open} onClose={close}><LoginForm /></Modal>

// 2. Slots via props
<Layout header={<Header />} sidebar={<Nav />} content={<Main />} />

// 3. Compound components (shared implicit state via context)
<Tabs defaultValue="a">
  <Tabs.List>
    <Tabs.Trigger value="a">Profile</Tabs.Trigger>
    <Tabs.Trigger value="b">Settings</Tabs.Trigger>
  </Tabs.List>
  <Tabs.Panel value="a">…</Tabs.Panel>
  <Tabs.Panel value="b">…</Tabs.Panel>
</Tabs>

// 4. Custom hooks (logic reuse, the modern replacement for HOCs/render props)
const { data, loading } = useFetch("/api/x");
```

### What makes a good reusable component?
- **Small, focused API**: few, well-named props. Sensible defaults.
- **Controlled + uncontrolled support** when relevant (`value`/`onChange` or `defaultValue`).
- **Accessible**: semantic HTML, keyboard support, `aria-*`, focus management.
- **Style-extensible**: accepts `className`, forwards `...rest` and `ref`.
- **No hidden side effects**: doesn't fetch data in a generic UI component.
- **Documented and tested**: Storybook stories, unit tests.

---

## 4. Modularity

**Modularity** = splitting the codebase into **independent, cohesive modules with clear boundaries** and minimal coupling.

- **High cohesion**: things that change together live together.
- **Low coupling**: modules depend on each other through small public interfaces.
- **Encapsulation**: hide internals; export only a public API (`index.js`).

### Feature-based folder structure (recommended for medium/large apps)
```
src/
├── app/                 # app shell: store, router, providers
│   ├── store.js
│   ├── router.jsx
│   └── providers.jsx
├── features/            # one folder per business domain
│   ├── auth/
│   │   ├── components/  # LoginForm.jsx, ProtectedRoute.jsx
│   │   ├── hooks/       # useAuth.js
│   │   ├── api/         # authService.js
│   │   ├── authSlice.js
│   │   └── index.js     # PUBLIC API: export { LoginForm, useAuth }
│   ├── products/
│   └── cart/
├── shared/              # reused across features, no business logic
│   ├── components/      # Button, Modal, Input
│   ├── hooks/           # useDebounce, useLocalStorage
│   ├── utils/           # formatDate, cn
│   └── api/             # http client (axios instance + interceptors)
├── pages/               # route-level components composing features
└── main.jsx
```

**Rules:**
- Features import from `shared`, **never** reach into another feature's internals. Go through its `index.js`.
- `shared` never imports from `features`.
- Co-locate tests and styles with the component (`Button.jsx`, `Button.test.jsx`, `Button.module.css`).

### Layered architecture in the frontend
```
UI Components  →  Hooks (state/logic)  →  Services (API calls)  →  HTTP client
```
Each layer only talks to the one below. Swapping REST for GraphQL touches only services.

### Benefits of modularity (say these)
Easier to understand and onboard, parallel team work, isolated testing, **lazy-loadable** chunks per feature, safe refactoring, reuse.

### Scaling further
- **Monorepo** (Nx / Turborepo): shared packages (`ui`, `utils`) across apps.
- **Micro-frontends** (Module Federation): separate teams deploy independently. Cost: complexity, duplicated deps, shared state is harder.

---

## 5. Other Patterns Worth Knowing

| Pattern | Frontend use |
|---|---|
| **Observer / Pub-Sub** | Event emitters, Redux `subscribe`, RxJS |
| **Singleton** | One API client instance, one store |
| **Factory** | Create components/objects from config (form field factory) |
| **Strategy** | Swappable algorithms (payment methods, sorting strategies) |
| **Adapter** | Normalise API responses to the shape the UI expects |
| **Facade** | `authService.login()` hiding token storage + API + redirect |
| **Module pattern** | Closures/ES modules for private state |

---

## 🎤 Interview Questions

1. What are SOLID principles? Apply one to React.
2. How do you decide when to split a component? → more than one responsibility, reuse, size, re-render isolation.
3. Presentational vs container components?
4. How do you structure a large React project? → feature-based + shared + public APIs.
5. What makes a component reusable?
6. Composition vs inheritance in React? → React recommends composition (children, props, hooks).
7. What is modularity and why does it matter?
8. What are compound components?

## ⚠️ Traps
- Over-engineering: abstracting after a single use case.
- "God components" over 500 lines doing fetch + state + UI.
- Barrel files (`index.js` re-exporting everything) can hurt tree-shaking and cause circular imports if overused.
