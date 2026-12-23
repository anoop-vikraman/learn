# 01 · JavaScript Questions

> Questions 1–9 from the LinkedIn interview set. Output-based questions live in [02-JS-Output-Questions.md](02-JS-Output-Questions.md).

---

## 1. Shallow Copy vs Deep Copy

### The one-line answer

A **shallow copy** duplicates only the top level — nested objects are still **shared references**. A **deep copy** duplicates every level, so the copy and the original share nothing.

### Why it matters

Primitives are copied **by value**, objects **by reference**. So copying an object copies its *pointers*, not the things they point to.

```js
const original = {
  name: "Anoop",
  address: { city: "Kochi" },   // nested object → a reference
};
```

### Shallow copy — syntax

```js
// 1. Spread operator (most common)
const c1 = { ...original };

// 2. Object.assign
const c2 = Object.assign({}, original);

// 3. Arrays
const arr = [1, [2, 3]];
const a1 = [...arr];
const a2 = arr.slice();
const a3 = Array.from(arr);
const a4 = arr.concat();
```

**The trap:**

```js
const copy = { ...original };

copy.name = "Vikraman";          // ✅ independent (primitive)
copy.address.city = "Bangalore"; // ❌ mutates the original too

console.log(original.name);         // "Anoop"
console.log(original.address.city); // "Bangalore"  ← leaked!
```

### Deep copy — syntax

```js
// 1. structuredClone — the modern, built-in answer (Node 17+, all modern browsers)
const deep1 = structuredClone(original);

// 2. JSON round-trip — quick but lossy
const deep2 = JSON.parse(JSON.stringify(original));

// 3. Lodash
import cloneDeep from "lodash/cloneDeep";
const deep3 = cloneDeep(original);

// 4. Hand-rolled recursion (the one they ask you to write)
function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== "object") return value; // primitives + functions
  if (seen.has(value)) return seen.get(value);                   // handles circular refs

  if (value instanceof Date) return new Date(value);
  if (value instanceof RegExp) return new RegExp(value.source, value.flags);
  if (value instanceof Map) {
    const m = new Map(); seen.set(value, m);
    value.forEach((v, k) => m.set(deepClone(k, seen), deepClone(v, seen)));
    return m;
  }
  if (value instanceof Set) {
    const s = new Set(); seen.set(value, s);
    value.forEach((v) => s.add(deepClone(v, seen)));
    return s;
  }

  const out = Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, out);
  for (const key of Reflect.ownKeys(value)) {
    out[key] = deepClone(value[key], seen);
  }
  return out;
}
```

```js
const deep = structuredClone(original);
deep.address.city = "Bangalore";
console.log(original.address.city); // "Kochi" ✅ untouched
```

### Comparison table

| | Shallow | Deep |
|---|---|---|
| Nested objects | Shared reference | Fully duplicated |
| Speed | Fast, O(top-level keys) | Slower, O(all nodes) |
| Memory | Low | Higher |
| Typical use | React state updates (one level), merging config | Undo/redo snapshots, caching API responses, test fixtures |

### `JSON.parse(JSON.stringify())` — what it silently loses

```js
const tricky = {
  date: new Date(),
  undef: undefined,
  fn: () => {},
  sym: Symbol("s"),
  nan: NaN,
  inf: Infinity,
  big: 10n,
  map: new Map([["a", 1]]),
};

JSON.parse(JSON.stringify(tricky));
// { date: "2026-12-15T...", nan: null, inf: null, map: {} }
// undefined, functions and symbols are DROPPED
// Date becomes a string, NaN/Infinity become null
// BigInt THROWS: "Do not know how to serialize a BigInt"
// Circular references THROW
```

`structuredClone` handles Date, Map, Set, RegExp, ArrayBuffer, BigInt and circular refs — but **throws on functions, DOM nodes and symbols**, and it drops the prototype (a class instance comes back as a plain object).

### Interview follow-ups

- *"Is spread a deep copy?"* → No, one level only.
- *"How do you deep-copy an object with functions in it?"* → `structuredClone` won't; use `lodash.cloneDeep` or hand-rolled recursion (functions get copied by reference, which is normally what you want).
- *"How does React relate?"* → React compares state with `Object.is`, so you must create a new reference for every level you change:

```js
setUser((prev) => ({ ...prev, address: { ...prev.address, city: "Bangalore" } }));
```

---

## 2. Debouncing vs Throttling

### The one-line answer

Both limit how often a function runs. **Debounce** waits for the storm to stop and then fires **once**. **Throttle** fires at a **steady maximum rate** while the storm continues.

### Mental model

Event stream (each `|` is an event, 100 ms apart), delay = 300 ms:

```
events     | | | |     | | |        |
debounce               ✔            ✔      (fires 300ms after the LAST event)
throttle   ✔     ✔     ✔    ✔       ✔      (fires at most once per 300ms)
```

- **Debounce** = elevator doors: every new person resets the timer.
- **Throttle** = a tap you can only open once a second, however hard you turn it.

### Debounce — implementation

```js
function debounce(fn, delay = 300) {
  let timer;

  function debounced(...args) {
    clearTimeout(timer);                       // cancel the previous plan
    timer = setTimeout(() => fn.apply(this, args), delay);
  }

  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}
```

With a **leading edge** option (fire immediately, then go quiet):

```js
function debounce(fn, delay = 300, { leading = false, trailing = true } = {}) {
  let timer = null;

  return function (...args) {
    const callNow = leading && timer === null;
    clearTimeout(timer);

    timer = setTimeout(() => {
      timer = null;
      if (trailing && !callNow) fn.apply(this, args);
    }, delay);

    if (callNow) fn.apply(this, args);
  };
}
```

**Usage — search box:**

```js
const search = debounce((q) => fetch(`/api/search?q=${q}`), 400);
input.addEventListener("input", (e) => search(e.target.value));
// Typing "react" fires ONE request, not five
```

### Throttle — implementation

**Timestamp version** (leading edge — fires immediately):

```js
function throttle(fn, limit = 300) {
  let lastCall = 0;

  return function (...args) {
    const now = Date.now();
    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    }
  };
}
```

**Timer version** (trailing edge):

```js
function throttle(fn, limit = 300) {
  let inThrottle = false;

  return function (...args) {
    if (inThrottle) return;
    fn.apply(this, args);
    inThrottle = true;
    setTimeout(() => (inThrottle = false), limit);
  };
}
```

**Leading + trailing** (the complete one — guarantees the last event is never lost):

```js
function throttle(fn, limit = 300) {
  let lastCall = 0;
  let timer = null;
  let lastArgs = null;

  return function (...args) {
    const now = Date.now();
    lastArgs = args;

    if (now - lastCall >= limit) {
      lastCall = now;
      fn.apply(this, args);
    } else if (!timer) {
      timer = setTimeout(() => {
        lastCall = Date.now();
        timer = null;
        fn.apply(this, lastArgs);
      }, limit - (now - lastCall));
    }
  };
}
```

**Usage — scroll / resize:**

```js
const onScroll = throttle(() => {
  console.log(window.scrollY);
}, 200);

window.addEventListener("scroll", onScroll);
// ~5 calls per second instead of ~60
```

### When to use which

| Use case | Choose | Why |
|---|---|---|
| Search-as-you-type / autocomplete | Debounce | Only the final query matters |
| Form validation while typing | Debounce | Don't shout at the user mid-word |
| Auto-save a draft | Debounce | Save when they pause |
| Resize → recalculate layout | Debounce | Only the final size matters |
| Infinite scroll / scroll position | Throttle | You need regular updates while scrolling |
| Drag, mousemove, canvas painting | Throttle (or `rAF`) | Must stay responsive during the gesture |
| Rate-limiting API calls / button spam | Throttle | Guarantees a max frequency |
| Game loop, animation | `requestAnimationFrame` | Synced to the paint cycle |

### In React

```jsx
import { useMemo, useEffect } from "react";

function Search() {
  const [query, setQuery] = useState("");

  // useMemo so the debounced fn isn't recreated every render
  const debouncedSearch = useMemo(
    () => debounce((q) => fetch(`/api/search?q=${q}`), 400),
    []
  );

  // ALWAYS clean up: a pending timer after unmount = setState on an unmounted component
  useEffect(() => () => debouncedSearch.cancel?.(), [debouncedSearch]);

  return <input onChange={(e) => debouncedSearch(e.target.value)} />;
}
```

A cleaner, hook-based version (no library):

```jsx
function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);   // the debounce IS the cleanup
  }, [value, delay]);

  return debounced;
}

// usage
const query = useDebouncedValue(input, 400);
useEffect(() => { if (query) fetchResults(query); }, [query]);
```

### Interview follow-ups

- *"What if the user never stops typing?"* → A pure debounce never fires. Use a throttle, or a debounce with `maxWait`.
- *"Why `apply(this, args)` and not an arrow function?"* → To preserve the caller's `this` (important for event handlers and methods).
- *"Debounce vs throttle for a 'Submit' button?"* → Throttle with leading edge (or just disable the button) — debounce would *delay* the first click.

---

## 3. What is a Prototype in JavaScript?

### The one-line answer

Every JavaScript object has a hidden link to another object called its **prototype**. When you read a property that isn't on the object, the engine walks up this **prototype chain** until it finds it or reaches `null`. That is how JS does inheritance — **no classes underneath, just object-to-object links**.

### The two names people confuse

| | What it is | Lives on |
|---|---|---|
| `__proto__` / `Object.getPrototypeOf(obj)` | The **actual link** to the parent object | Every object |
| `.prototype` | The object that will *become* `__proto__` for instances made with `new` | Functions only |

```js
function Person(name) { this.name = name; }

const p = new Person("Anoop");

Object.getPrototypeOf(p) === Person.prototype; // true
p.__proto__ === Person.prototype;              // true (legacy accessor)
Person.prototype.constructor === Person;       // true
```

### Example — the chain in action

```js
function Person(name) {
  this.name = name;                 // own property, per instance
}

// Shared across ALL instances — one function in memory, not one per object
Person.prototype.greet = function () {
  return `Hi, I'm ${this.name}`;
};

const a = new Person("Anoop");
const b = new Person("Riya");

a.greet();                          // "Hi, I'm Anoop"
a.greet === b.greet;                // true  ← same function object, shared
a.hasOwnProperty("greet");          // false ← it's on the prototype
"greet" in a;                       // true  ← `in` walks the chain
```

**The lookup for `a.greet`:**

```
a  ──__proto__──►  Person.prototype  ──__proto__──►  Object.prototype  ──►  null
│                  │                                 │
name: "Anoop"      greet: fn                         toString, hasOwnProperty, valueOf
                   constructor: Person
```

`a.toString()` works even though nobody wrote it — it is found two levels up on `Object.prototype`.

### Classes are syntactic sugar over this

```js
class Person {
  constructor(name) { this.name = name; }
  greet() { return `Hi, I'm ${this.name}`; }   // goes on Person.prototype
}

class Student extends Person {
  constructor(name, course) {
    super(name);
    this.course = course;
  }
  greet() { return `${super.greet()}, studying ${this.course}`; }
}

const s = new Student("Anoop", "React");
s.greet();                                        // "Hi, I'm Anoop, studying React"
Object.getPrototypeOf(Student.prototype) === Person.prototype; // true
```

The ES5 equivalent, to show nothing magic happened:

```js
function Student(name, course) {
  Person.call(this, name);                    // super(name)
  this.course = course;
}
Student.prototype = Object.create(Person.prototype); // extends
Student.prototype.constructor = Student;             // repair constructor
```

### Creating objects with an explicit prototype

```js
const animal = {
  speak() { return `${this.name} makes a sound`; },
};

const dog = Object.create(animal);   // dog.__proto__ === animal
dog.name = "Rex";
dog.speak();                         // "Rex makes a sound"

// An object with NO prototype — a clean dictionary, no inherited keys
const dict = Object.create(null);
dict.toString;                       // undefined
```

### Why it's useful

1. **Memory** — methods live once on the prototype, not once per instance.
2. **Inheritance** — the whole `class`/`extends` system is built on it.
3. **Monkey-patching / polyfills** — this is how you add `Array.prototype.myMap`.

```js
Array.prototype.myMap = function (cb, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this) out[i] = cb.call(thisArg, this[i], i, this);
  }
  return out;
};

[1, 2, 3].myMap((n) => n * 2);   // [2, 4, 6]
```

(Say out loud that patching built-ins in production code is discouraged — it's for interview demos and polyfills.)

### Interview follow-ups

- *"What is `__proto__` of a function?"* → `Function.prototype`, whose `__proto__` is `Object.prototype`.
- *"What does `new` actually do?"*
  ```js
  function myNew(Ctor, ...args) {
    const obj = Object.create(Ctor.prototype);  // 1. new object, linked
    const ret = Ctor.apply(obj, args);          // 2. run ctor with this = obj
    return ret instanceof Object ? ret : obj;   // 3. return object (explicit object wins)
  }
  ```
- *"Prototypal vs classical inheritance?"* → Classical copies from a blueprint (class); prototypal links to a live object you can still change at runtime.
- *"Shadowing?"* → Assigning `a.greet = ...` creates an **own** property that hides the prototype's one; it does not change the prototype.

---

## 4. Making one property immutable while the rest stays mutable

### The one-line answer

Use **`Object.defineProperty`** with `writable: false, configurable: false` on that single key. `Object.freeze` is too blunt — it locks the whole object.

### The answer they want

```js
const user = { id: 1, name: "Anoop", role: "admin" };

Object.defineProperty(user, "id", {
  value: 1,
  writable: false,     // can't reassign
  configurable: false, // can't delete or redefine
  enumerable: true,    // still shows in Object.keys / for..in / spread
});

user.id = 999;         // silently ignored (strict mode: TypeError)
delete user.id;        // false / TypeError in strict mode
user.name = "Riya";    // ✅ works — the rest of the object is untouched
user.email = "a@b.c";  // ✅ works — new keys still allowed

console.log(user);     // { id: 1, name: "Riya", role: "admin", email: "a@b.c" }
```

> ⚠️ Non-strict mode fails **silently**. ES modules and `class` bodies are strict by default, so in real app code you get a clear `TypeError: Cannot assign to read only property 'id'`.

### Important defaults

When you create a property with `defineProperty` and omit the flags, they all default to **`false`**:

```js
const o = {};
Object.defineProperty(o, "a", { value: 1 });
Object.getOwnPropertyDescriptor(o, "a");
// { value: 1, writable: false, enumerable: false, configurable: false }
Object.keys(o);  // []  ← invisible!
```

Whereas a normal assignment (`o.a = 1`) gives you `writable: true, enumerable: true, configurable: true`.

### Alternative 1 — a getter with no setter

```js
const user = {
  name: "Anoop",
  get id() { return 1; },   // read-only by construction
};

user.id = 999;              // ignored / TypeError in strict mode
user.id;                    // 1
```

### Alternative 2 — closure + getter (truly private backing value)

```js
function createUser(id, name) {
  let _id = id;                       // not reachable from outside
  return {
    name,
    get id() { return _id; },
  };
}

const u = createUser(1, "Anoop");
u.id = 42;      // no effect
u.name = "Riya"; // fine
```

### Alternative 3 — `#private` class field (modern, clearest intent)

```js
class User {
  #id;                               // truly private, enforced by the language
  constructor(id, name) { this.#id = id; this.name = name; }
  get id() { return this.#id; }      // no setter → immutable from outside
}

const u = new User(1, "Anoop");
u.id = 99;       // TypeError: Cannot set property id of #<User> which has only a getter
u.name = "Riya"; // ✅
```

### Alternative 4 — a Proxy (guard several keys at once)

```js
function protect(target, lockedKeys) {
  return new Proxy(target, {
    set(obj, key, value) {
      if (lockedKeys.includes(key)) {
        throw new Error(`"${String(key)}" is read-only`);
      }
      obj[key] = value;
      return true;
    },
    deleteProperty(obj, key) {
      if (lockedKeys.includes(key)) throw new Error(`"${String(key)}" cannot be deleted`);
      delete obj[key];
      return true;
    },
  });
}

const config = protect({ apiKey: "secret", theme: "dark" }, ["apiKey"]);
config.theme = "light";    // ✅
config.apiKey = "hacked";  // ❌ throws
```

### Contrast with the blunt instruments

```js
Object.preventExtensions(o); // no NEW props; existing ones still writable & deletable
Object.seal(o);              // no new, no delete; existing ones still WRITABLE
Object.freeze(o);            // no new, no delete, nothing writable — whole object, 1 level deep
```

| | Add | Delete | Modify existing |
|---|---|---|---|
| `preventExtensions` | ❌ | ✅ | ✅ |
| `seal` | ❌ | ❌ | ✅ |
| `freeze` | ❌ | ❌ | ❌ |
| `defineProperty(writable:false)` on one key | ✅ | ✅ (other keys) | ✅ (other keys only) |

**`freeze` is shallow:**

```js
const o = Object.freeze({ nested: { x: 1 } });
o.nested.x = 2;      // ✅ still mutates! freeze is one level deep

// deepFreeze
function deepFreeze(obj) {
  for (const key of Object.getOwnPropertyNames(obj)) {
    const v = obj[key];
    if (v && typeof v === "object") deepFreeze(v);
  }
  return Object.freeze(obj);
}
```

### Interview follow-ups

- *"How do you check if a property is writable?"* → `Object.getOwnPropertyDescriptor(obj, "id").writable`
- *"Can you make an array index immutable?"* → Yes, same API: `Object.defineProperty(arr, 0, { writable: false })`. But `arr.push`/`splice` can still shift things around.
- *"Which would you use in a real codebase?"* → `#private` field + getter for class models; `defineProperty` for plain objects or when retrofitting; `Object.freeze` for constant config objects.

---

## 5. `forEach()` vs `filter()`

### The one-line answer

`forEach` **does something** with each element and returns `undefined`. `filter` **selects** elements by a predicate and returns a **new array**. One is for side effects, the other is for transformation.

### Side by side

| | `forEach()` | `filter()` |
|---|---|---|
| Return value | `undefined` | New array (possibly empty) |
| Purpose | Side effects (log, push, mutate, call API) | Select a subset |
| Chainable | ❌ | ✅ `.filter().map().reduce()` |
| Callback return used? | Ignored | **Yes** — truthiness decides inclusion |
| Mutates original | No (unless you do it yourself) | No |
| Can `break` early | ❌ (only `throw`) | ❌ |
| Skips holes in sparse arrays | ✅ | ✅ |
| `async/await` inside | ❌ Doesn't wait | ❌ Doesn't wait |

### Examples

```js
const nums = [1, 2, 3, 4, 5, 6];

// forEach — returns undefined
const r1 = nums.forEach((n) => n * 2);
console.log(r1);        // undefined  ← classic gotcha

nums.forEach((n, i, arr) => console.log(n, i, arr.length)); // side effect

// filter — returns a new array
const evens = nums.filter((n) => n % 2 === 0);
console.log(evens);     // [2, 4, 6]
console.log(nums);      // [1,2,3,4,5,6] ← original untouched

// filter with no match
nums.filter((n) => n > 100);   // []  ← empty array, not undefined
```

### Use cases

**`forEach` — when the result of the callback doesn't matter:**

```js
users.forEach((u) => sendWelcomeEmail(u.email));           // fire side effects
rows.forEach((row) => tbody.appendChild(renderRow(row)));  // DOM
items.forEach((i) => { totals[i.category] ??= 0; totals[i.category] += i.price; });
```

**`filter` — when you need a subset:**

```js
const activeAdmins = users.filter((u) => u.isActive && u.role === "admin");

// Remove falsy values
[0, 1, "", "a", null, undefined, NaN, false].filter(Boolean);  // [1, "a"]

// Remove an item immutably (React state)
setTodos((prev) => prev.filter((t) => t.id !== idToRemove));

// Dedupe
const unique = arr.filter((v, i, a) => a.indexOf(v) === i);  // O(n²) — prefer [...new Set(arr)]

// With index
arr.filter((_, i) => i % 2 === 0);   // every other element
```

### Performance considerations

Both are **O(n)** and both visit every element. The real differences:

1. **Memory** — `filter` allocates a new array; `forEach` doesn't. For very large arrays, that allocation is the main cost.
2. **Chaining cost** — `.filter().map()` is **two passes and two arrays**. One `reduce` (or a single `for` loop) does it in one pass:

   ```js
   // two passes, two allocations
   const result = nums.filter((n) => n % 2 === 0).map((n) => n * 2);

   // one pass, one allocation
   const result2 = nums.reduce((acc, n) => {
     if (n % 2 === 0) acc.push(n * 2);
     return acc;
   }, []);

   // lazy, short-circuitable, no intermediate arrays (generators)
   function* evenDoubled(xs) {
     for (const n of xs) if (n % 2 === 0) yield n * 2;
   }
   ```
   *In practice this only matters at 10k+ elements or in a hot loop. Readability wins by default.*

3. **A plain `for` / `for...of` loop is faster** than both — no function call per element, and it supports `break`/`continue`/`return`. Use it when you need early exit or you've measured a bottleneck.

4. **Wrong tool = wasted work.** Using `filter` just for a side effect still builds an array you throw away. Using `forEach` + `push` to build an array is `filter` written the long way.

   ```js
   // ❌ builds an array nobody uses
   users.filter((u) => { console.log(u); });

   // ❌ filter written the long way
   const out = []; nums.forEach((n) => { if (n > 2) out.push(n); });

   // ✅
   const out2 = nums.filter((n) => n > 2);
   ```

5. **Early exit** — if you only need the first match, `find` / `some` / `every` short-circuit; `filter` always scans the whole array.

   ```js
   users.filter((u) => u.id === 5)[0];  // ❌ scans everything
   users.find((u) => u.id === 5);       // ✅ stops at the first hit
   if (users.filter((u) => u.isAdmin).length > 0) {}  // ❌
   if (users.some((u) => u.isAdmin)) {}               // ✅
   ```

### The async trap (asked constantly)

```js
// ❌ doesn't wait — "done" prints first, errors are unhandled
ids.forEach(async (id) => { await save(id); });
console.log("done");

// ✅ sequential
for (const id of ids) await save(id);

// ✅ parallel
await Promise.all(ids.map((id) => save(id)));

// ❌ filter can't be async either — an async fn returns a Promise, which is always truthy
const ok = ids.filter(async (id) => await isValid(id));   // returns ALL ids

// ✅ async filter
const flags = await Promise.all(ids.map(isValid));
const okIds = ids.filter((_, i) => flags[i]);
```

### Interview follow-ups

- *"Can you break out of forEach?"* → No. Use `for...of`, `some` (return `true` to stop), or `every` (return `false` to stop).
- *"What happens if you mutate the array while iterating?"* → The range is fixed when the loop starts; elements appended during iteration are not visited, and deletions can cause skips. Don't do it.
- *"Write a polyfill for filter."*
  ```js
  Array.prototype.myFilter = function (cb, thisArg) {
    const out = [];
    for (let i = 0; i < this.length; i++) {
      if (i in this && cb.call(thisArg, this[i], i, this)) out.push(this[i]);
    }
    return out;
  };
  ```

---

## 6. Promises vs Async/Await — what do Promises still offer?

### The framing

They are **not alternatives**. `async/await` is **syntax over Promises** — an `async` function always returns a Promise, and `await` only knows how to unwrap thenables. The real question is: *when is the explicit Promise API still the better tool?*

### Readability comparison

```js
// Promise chain
function getUserPosts(id) {
  return fetch(`/users/${id}`)
    .then((res) => res.json())
    .then((user) => fetch(`/posts?author=${user.id}`))
    .then((res) => res.json())
    .then((posts) => ({ user, posts }))  // ❌ `user` is out of scope here!
    .catch((err) => { console.error(err); throw err; });
}

// async/await
async function getUserPosts(id) {
  try {
    const user = await (await fetch(`/users/${id}`)).json();
    const posts = await (await fetch(`/posts?author=${user.id}`)).json();
    return { user, posts };              // ✅ both in scope
  } catch (err) {
    console.error(err);
    throw err;
  }
}
```

### Where async/await wins

1. **Flat, sequential code** — no callback/`.then` pyramid.
2. **Shared scope** — intermediate values stay in scope; no threading values down the chain.
3. **Native control flow** — `if`, `for`, `while`, `try/catch/finally` just work.
4. **Debugging** — real stack traces and line-by-line stepping; breakpoints land where you expect.
5. **Error handling** — one `try/catch` for sync *and* async errors in the block.

### What Promises still offer (the actual question)

**1. The combinators — concurrency primitives with no `await` equivalent**

```js
// All must succeed; rejects on the FIRST rejection
const [user, posts] = await Promise.all([getUser(), getPosts()]);

// Never rejects; tells you the outcome of each
const results = await Promise.allSettled([a(), b(), c()]);
// [{status:"fulfilled", value}, {status:"rejected", reason}, ...]
const ok = results.filter((r) => r.status === "fulfilled").map((r) => r.value);

// First to SETTLE (fulfil or reject) — great for timeouts
const data = await Promise.race([
  fetch(url),
  new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 5000)),
]);

// First to SUCCEED; rejects with AggregateError only if all fail — mirrors/fallbacks
const fastest = await Promise.any([fetch(cdn1), fetch(cdn2), fetch(cdn3)]);
```

This is the headline answer: **`await` is inherently sequential.** Without the combinators you write the classic waterfall bug:

```js
// ❌ 3 seconds — each waits for the last
const a = await taskA();  // 1s
const b = await taskB();  // 1s
const c = await taskC();  // 1s

// ✅ 1 second — all three in flight at once
const [a, b, c] = await Promise.all([taskA(), taskB(), taskC()]);
```

**2. Fire-and-forget / starting work without blocking**

```js
// Kick off now, await later — "eager" promises
const userPromise = fetch("/user");     // starts immediately
doSomeSyncWork();
const user = await userPromise;         // already in flight
```

**3. Non-async contexts** — you can't `await` outside an async function (except top-level `await` in ES modules). Constructors, `.map` callbacks, event handlers, class fields, Express middleware chains and library hooks often need a Promise.

```jsx
// React: useEffect's callback cannot be async (it must return a cleanup fn)
useEffect(() => {
  fetchData().then(setData).catch(setError);   // Promise form is natural here
}, []);
```

**4. Caching, memoising and sharing a single in-flight request**

```js
const cache = new Map();
function getUser(id) {
  if (!cache.has(id)) cache.set(id, fetch(`/users/${id}`).then((r) => r.json()));
  return cache.get(id);   // storing the PROMISE dedupes concurrent callers
}
```

**5. Composition and point-free style**

```js
const toJson = (res) => res.json();
const log = (x) => (console.log(x), x);

fetch(url).then(toJson).then(log).then(render);   // clean pipeline of named steps
```

**6. `.finally()` for cleanup regardless of outcome**

```js
setLoading(true);
fetchData().then(setData).catch(setError).finally(() => setLoading(false));
```

**7. Interop with callback APIs and event-driven code**

```js
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
```
You **cannot** build these with `async/await` alone — the `new Promise` constructor is the only bridge from callbacks into the Promise world.

**8. Unhandled-rejection safety in loops** — `Promise.allSettled` won't blow up if one of twenty requests fails, whereas a `for await` loop stops at the first throw.

### The pragmatic answer

> "I default to `async/await` for readability, and reach for the Promise API whenever I need **concurrency** (`all`, `allSettled`, `race`, `any`), need to **start work without blocking**, am in a context where I **can't await**, or need to **promisify** a callback API. They're one system — `await` is just the ergonomic way to consume a Promise."

### Bonus: error handling differences

```js
// async/await — one catch covers everything in the block, including sync throws
try {
  const a = await step1();
  JSON.parse("not json");     // sync throw — also caught
  const b = await step2(a);
} catch (e) { /* which step failed? you have to check */ }

// Promise — per-step recovery is natural
step1()
  .catch(() => fallbackForStep1())   // recover only from step1
  .then(step2)
  .catch(handleStep2Error);

// Mixing both — the clean way to get per-step recovery with await
const [a, b] = await Promise.all([
  step1().catch(() => null),
  step2().catch(() => null),
]);
```

---

## 7. The Event Loop & JavaScript's execution mechanism

### The one-line answer

JavaScript is **single-threaded** with one call stack. Anything slow is handed off to the **host environment** (browser Web APIs / libuv in Node), which pushes the callback into a **queue** when it's done. The **event loop** moves callbacks from those queues onto the stack — but only when the stack is **empty**.

### The pieces

```
┌───────────────────────────┐
│       Call Stack          │  ← one thread; LIFO; runs your code
└───────────┬───────────────┘
            │ stack empty?
┌───────────▼───────────────┐
│       Event Loop          │  ← the dispatcher
└───┬───────────────────┬───┘
    │ 1st, drain ALL    │ 2nd, take ONE
┌───▼───────────────┐ ┌─▼─────────────────────────┐
│ Microtask Queue   │ │ Macrotask / Callback Queue│
│ Promise .then     │ │ setTimeout, setInterval   │
│ queueMicrotask    │ │ DOM events, I/O           │
│ await resumption  │ │ setImmediate (Node)       │
│ MutationObserver  │ │ MessageChannel            │
└───────────────────┘ └───────────────────────────┘
            ▲
┌───────────┴───────────────┐
│ Web APIs / libuv          │  ← timers, fetch, fs — run OFF the main thread
└───────────────────────────┘
```

### The two rules that answer 90% of event-loop questions

1. **The event loop never interrupts running code.** A task runs to completion; only then does the loop check the queues.
2. **The entire microtask queue is drained before the next macrotask** — including microtasks added *while* draining.

### The canonical example

```js
console.log("1: script start");

setTimeout(() => console.log("2: setTimeout"), 0);

Promise.resolve().then(() => console.log("3: promise"));

queueMicrotask(() => console.log("4: microtask"));

(async () => {
  console.log("5: async fn body (synchronous!)");
  await null;
  console.log("6: after await");
})();

console.log("7: script end");
```

```
1: script start
5: async fn body (synchronous!)
7: script end
--- stack empty, drain microtasks ---
3: promise
4: microtask
6: after await
--- one macrotask ---
2: setTimeout
```

**Why:** everything synchronous runs first (1, 5, 7). An `async` function body runs **synchronously up to the first `await`** — the `await` is what schedules the rest as a microtask. Then all microtasks (3, 4, 6) drain in FIFO order. Only then does the timer callback (2) run.

### Microtasks starve macrotasks

```js
function loop() { Promise.resolve().then(loop); }
loop();
setTimeout(() => console.log("never runs"), 0);  // page freezes
```
Microtasks queued during the drain are processed in the *same* drain, so this never yields. `setTimeout(loop, 0)` instead would let the browser breathe.

### `setTimeout(fn, 0)` is not 0 ms

- The spec clamps nested timeouts (depth > 5) to a **minimum of 4 ms**.
- The delay is "run **no sooner than** X ms", not "run at exactly X ms" — if the stack is busy, it waits.

```js
setTimeout(() => console.log("timer"), 0);
const start = Date.now();
while (Date.now() - start < 2000) {}   // blocks for 2s
// "timer" prints after ~2000ms, not 0ms
```

### Rendering fits in too (browser)

Between macrotasks the browser may run **style → layout → paint**, driven by `requestAnimationFrame` (~60fps). So:

```js
el.style.left = "0px";
el.style.left = "100px";   // no animation — both happen in one task, only the last paints

requestAnimationFrame(() => { el.style.left = "100px"; });  // paints on the next frame
```

Rough per-frame order: **macrotask → microtasks → rAF callbacks → style/layout/paint → `requestIdleCallback`**.

### Node.js: the phases

Node's loop has ordered phases, each with its own queue:

```
timers        → setTimeout, setInterval
pending       → deferred I/O callbacks
poll          → fetch new I/O, run I/O callbacks  (most of your code)
check         → setImmediate
close         → 'close' handlers
```

Between **every** phase, Node drains `process.nextTick` queue first, then the microtask (Promise) queue.

```js
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
console.log("sync");

// sync → nextTick → promise → timeout/immediate (order of the last two
// is nondeterministic at top level, but inside an I/O callback immediate always wins)
```

`process.nextTick` has **higher priority than Promises** — it's Node-only and easy to starve the loop with.

### How to talk about it

> "There's one call stack and one thread. When I call `setTimeout` or `fetch`, the function itself returns immediately and the browser handles the waiting on another thread. When it finishes, the callback is queued — microtasks for Promises, macrotasks for timers and I/O. The event loop only moves something onto the stack when the stack is empty, and it fully drains the microtask queue before taking a single macrotask. That's why a Promise callback always beats a `setTimeout(fn, 0)`, and why a long synchronous loop freezes the UI — nothing else can run until it returns."

### Interview follow-ups

- *"Is JS single-threaded?"* → The JS execution is; the runtime around it is not (timers, network, and Web Workers run elsewhere).
- *"How do you run real CPU work without freezing the page?"* → Web Workers, or chunk the work and yield with `setTimeout`/`scheduler.yield`.
- *"Why does `await` in a loop block?"* → Each `await` suspends the function until that Promise settles; the loop body resumes only as a microtask after it. Use `Promise.all` for concurrency.

---

## 8. Function Currying

### The one-line answer

Currying transforms a function of **N arguments** into a chain of **N functions of one argument each**: `f(a, b, c)` becomes `f(a)(b)(c)`. It's built on closures, and its payoff is **partial application** — fixing some arguments now and supplying the rest later.

### Basic example

```js
// normal
function add(a, b, c) { return a + b + c; }
add(1, 2, 3);                 // 6

// curried
const curriedAdd = (a) => (b) => (c) => a + b + c;
curriedAdd(1)(2)(3);          // 6

// partial application — the actual reason to do it
const add1 = curriedAdd(1);   // closure holds a = 1
const add1and2 = add1(2);     // closure holds a = 1, b = 2
add1and2(3);                  // 6
add1and2(10);                 // 13  ← reuse
```

### A generic `curry` (the classic whiteboard question)

```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) {       // fn.length = declared arity
      return fn.apply(this, args);
    }
    return (...next) => curried.apply(this, [...args, ...next]);
  };
}

const sum = (a, b, c) => a + b + c;
const cSum = curry(sum);

cSum(1)(2)(3);     // 6
cSum(1, 2)(3);     // 6   ← accepts partial groups too
cSum(1)(2, 3);     // 6
cSum(1, 2, 3);     // 6
```

### Infinite currying — `add(1)(2)(3)...()`

```js
function add(a) {
  return function next(b) {
    if (b === undefined) return a;   // called with no args → return the total
    return add(a + b);
  };
}

add(1)(2)(3)();        // 6
add(1)(2)(3)(4)(5)();  // 15
```

Variant using `toString`/`valueOf` coercion (the showy one):

```js
function add(a) {
  const fn = (b) => add(a + b);
  fn.valueOf = () => a;       // coerced when used in a numeric context
  fn.toString = () => String(a);
  return fn;
}

add(1)(2)(3) + 0;     // 6
`${add(1)(2)(3)}`;    // "6"
console.log(+add(5)(5)); // 10
```

### Real-world uses

```js
// 1. Configured loggers
const log = (level) => (module) => (message) =>
  console.log(`[${level}] [${module}] ${message}`);

const errorLog = log("ERROR");
const authError = errorLog("auth");
authError("Invalid token");   // [ERROR] [auth] Invalid token

// 2. Event handlers in React — no inline arrow recreated per item
const handleChange = (field) => (e) =>
  setForm((prev) => ({ ...prev, [field]: e.target.value }));

<input onChange={handleChange("email")} />
<input onChange={handleChange("password")} />

// 3. API client
const request = (method) => (url) => (body) =>
  fetch(url, { method, body: JSON.stringify(body) });

const post = request("POST");
const createUser = post("/api/users");
createUser({ name: "Anoop" });

// 4. Composable predicates / pipelines
const prop = (key) => (obj) => obj[key];
const propEq = (key) => (val) => (obj) => obj[key] === val;

users.filter(propEq("role")("admin")).map(prop("name"));

// 5. Reusable validators
const minLength = (n) => (s) => s.length >= n;
const validatePassword = minLength(8);
```

### Currying vs Partial Application

| | Currying | Partial application |
|---|---|---|
| Result | Chain of **unary** functions | One function with **fewer** parameters |
| `f(a,b,c)` becomes | `f(a)(b)(c)` | `g(b,c)` where `a` is fixed |
| Built-in | No (write `curry`) | Yes — `fn.bind(thisArg, a)` |

```js
function greet(greeting, name) { return `${greeting}, ${name}`; }

const hello = greet.bind(null, "Hello");  // partial application
hello("Anoop");                           // "Hello, Anoop"
```

### Why it's useful

- **Reuse** — build specialised functions from general ones with no wrapper boilerplate.
- **Composition** — unary functions compose cleanly: `pipe(f, g, h)`.
- **Readability** — `add5` reads better than `add(5, x)` scattered everywhere.
- **Lazy evaluation** — nothing runs until the last argument arrives.

### Downsides to mention

More closures and function calls (small but real cost in hot loops), harder stack traces, and it can hurt readability for people unfamiliar with the style. Use it where it earns its keep.

### Interview follow-ups

- *"What makes currying possible?"* → **Closures** — each returned function keeps the outer arguments alive in its scope.
- *"What is `fn.length`?"* → The number of declared parameters before the first default or rest parameter. `(a, b = 1, ...c) => {}` has `length === 1`. That's why `curry` can misbehave with default/rest params — pass an explicit arity if needed.
- *"Curry a variadic function?"* → You can't infer arity; require an explicit arity: `curry(fn, 3)`.

---

## 9. Generator Functions

### The one-line answer

A generator (`function*`) is a function you can **pause and resume**. Calling it doesn't run the body — it returns an **iterator**. Each `next()` runs until the next `yield`, hands out a value, and freezes the function's state until you ask again.

### Basic syntax

```js
function* counter() {
  console.log("start");
  yield 1;
  console.log("resumed after 1");
  yield 2;
  yield 3;
  return "done";
}

const it = counter();        // nothing printed yet — body hasn't run

it.next();   // "start"              → { value: 1, done: false }
it.next();   // "resumed after 1"    → { value: 2, done: false }
it.next();   //                      → { value: 3, done: false }
it.next();   //                      → { value: "done", done: true }
it.next();   //                      → { value: undefined, done: true }
```

### Generators are iterable

```js
for (const n of counter()) console.log(n);   // 1, 2, 3  (the `return` value is skipped)

[...counter()];                               // [1, 2, 3]
const [a, b] = counter();                     // a = 1, b = 2
Array.from(counter());                        // [1, 2, 3]
```

### Two-way communication — `next(value)`

`yield` is an **expression**: the value you pass into `next()` becomes the result of the paused `yield`.

```js
function* dialogue() {
  const name = yield "What's your name?";
  const age = yield `Hi ${name}, how old are you?`;
  return `${name} is ${age}`;
}

const d = dialogue();
d.next();          // { value: "What's your name?", done: false }
d.next("Anoop");   // { value: "Hi Anoop, how old are you?", done: false }
d.next(28);        // { value: "Anoop is 28", done: true }
```

> ⚠️ The **first** `next()` argument is discarded — there's no `yield` waiting for it yet.

### `return()` and `throw()`

```js
const it2 = counter();
it2.next();                       // { value: 1, done: false }
it2.return("early");              // { value: "early", done: true } — finishes it
it2.next();                       // { value: undefined, done: true }

const it3 = counter();
it3.next();
it3.throw(new Error("boom"));     // throws INSIDE the generator at the paused yield
```

With `try/finally`, cleanup runs even on early exit — which is why `break` in a `for...of` is safe:

```js
function* withCleanup() {
  try {
    yield 1; yield 2; yield 3;
  } finally {
    console.log("cleanup");        // runs on return(), throw(), or break
  }
}

for (const v of withCleanup()) { if (v === 2) break; }  // 1, 2, "cleanup"
```

### Delegation — `yield*`

```js
function* inner() { yield "a"; yield "b"; return "inner-done"; }

function* outer() {
  yield 1;
  const result = yield* inner();   // delegates; result = "inner-done"
  yield 2;
}

[...outer()];   // [1, "a", "b", 2]
```

### What they're actually for

**1. Infinite / lazy sequences — no memory blow-up**

```js
function* naturals() { let n = 1; while (true) yield n++; }

function* take(iter, n) {
  let i = 0;
  for (const v of iter) { if (i++ >= n) return; yield v; }
}

[...take(naturals(), 5)];   // [1, 2, 3, 4, 5]

function* fibonacci() {
  let [a, b] = [0, 1];
  while (true) { yield a; [a, b] = [b, a + b]; }
}
```

**2. Unique ID generators**

```js
function* idGen(prefix = "id") { let i = 0; while (true) yield `${prefix}-${++i}`; }
const ids = idGen("user");
ids.next().value;   // "user-1"
ids.next().value;   // "user-2"
```

**3. Streaming / chunked processing without loading everything**

```js
async function* readLines(stream) {
  let buffer = "";
  for await (const chunk of stream) {
    buffer += chunk;
    const lines = buffer.split("\n");
    buffer = lines.pop();
    for (const line of lines) yield line;      // process a 10GB file with O(1) memory
  }
  if (buffer) yield buffer;
}

for await (const line of readLines(fileStream)) process(line);
```

**4. Paginated APIs**

```js
async function* fetchAllPages(url) {
  let next = url;
  while (next) {
    const res = await fetch(next);
    const { results, nextPage } = await res.json();
    yield* results;
    next = nextPage;
  }
}

for await (const item of fetchAllPages("/api/items")) console.log(item);
```

**5. Custom iterables**

```js
class Range {
  constructor(start, end, step = 1) { Object.assign(this, { start, end, step }); }
  *[Symbol.iterator]() {
    for (let i = this.start; i < this.end; i += this.step) yield i;
  }
}
[...new Range(0, 10, 2)];   // [0, 2, 4, 6, 8]
```

**6. Redux-Saga — the famous real-world use**

```js
function* fetchUserSaga(action) {
  try {
    yield put({ type: "USER_LOADING" });
    const user = yield call(api.fetchUser, action.payload.id);  // saga awaits it
    yield put({ type: "USER_SUCCESS", payload: user });
  } catch (e) {
    yield put({ type: "USER_FAILURE", error: e.message });
  }
}
```
Because the generator only *describes* effects (`call`, `put` return plain objects) and the middleware executes them, sagas are trivially testable — you assert on the yielded objects without any network.

**7. They're how `async/await` works underneath** — a transpiled `async` function is a generator plus a driver that feeds resolved values back in via `next()`:

```js
function run(genFn) {
  const it = genFn();
  return new Promise((resolve, reject) => {
    (function step(value) {
      const { value: v, done } = it.next(value);
      if (done) return resolve(v);
      Promise.resolve(v).then(step, (err) => it.throw(err));
    })();
  });
}

run(function* () {
  const user = yield fetch("/user").then((r) => r.json());   // behaves like await
  console.log(user);
});
```

### Async generators

```js
async function* ticker(ms) {
  let i = 0;
  while (true) {
    await new Promise((r) => setTimeout(r, ms));
    yield ++i;
  }
}

for await (const tick of ticker(1000)) {
  console.log(tick);
  if (tick === 3) break;
}
```

### Generator vs Iterator

| | Iterator | Generator |
|---|---|---|
| What | Any object with a `next()` returning `{value, done}` | A function that **produces** an iterator |
| Written by hand? | Yes, you implement `next` and track state | No, state is automatic via `yield` |
| Pausable | — | Yes |
| Two-way | — | Yes, `next(value)` |

### Interview follow-ups

- *"Can a generator be an arrow function?"* → No. There's no `async*` arrow or `function*` arrow syntax.
- *"Is a generator object reusable?"* → No — once `done`, it's exhausted. Call the generator function again for a fresh one. (That's why `for...of` over the *function* reference fails but over `fn()` works.)
- *"When would you not use one?"* → When a plain array is small enough. Generators add indirection and are slower per-element than a `for` loop.

---

## Quick revision table

| # | Question | 10-second answer |
|---|---|---|
| 1 | Shallow vs deep copy | Spread copies 1 level (nested refs shared); `structuredClone`/`cloneDeep` copy all levels |
| 2 | Debounce vs throttle | Debounce = fire after silence; throttle = fire at most once per interval |
| 3 | Prototype | Hidden link between objects; property lookup walks the chain; `class` is sugar over it |
| 4 | One immutable property | `Object.defineProperty(o, k, { writable: false, configurable: false })`, or a getter with no setter |
| 5 | forEach vs filter | `forEach` → `undefined`, side effects; `filter` → new array, selection, chainable |
| 6 | Promises vs async/await | `await` is sugar; Promises still own concurrency (`all`/`race`/`any`/`allSettled`), eager start, non-async contexts, promisifying callbacks |
| 7 | Event loop | One stack; microtasks fully drained before each macrotask; Web APIs do the waiting |
| 8 | Currying | `f(a)(b)(c)` via closures; enables partial application and composition |
| 9 | Generators | `function*` + `yield` = pausable function returning an iterator; lazy sequences, streams, sagas |
