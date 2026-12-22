# 08 · JS Coding Questions (Write These From Memory)

> Practice tip: write each one in a blank file with no autocomplete, then test it. Talk out loud while coding: interviewers grade your communication as well as the code.

**Approach for any coding question:**
1. Clarify inputs/outputs and edge cases (empty, null, negative, duplicates).
2. State a brute-force approach first, then optimise.
3. Code it, then **dry-run with an example**.
4. State the time/space complexity.

---

## 1. Debounce
Delay execution until the calls **stop** for `delay` ms. Use for search input, resize, autosave.
```js
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
const onSearch = debounce((q) => console.log("search", q), 300);
```

## 2. Throttle
Run **at most once every** `limit` ms. Use for scroll, mousemove, button spam.
```js
function throttle(fn, limit) {
  let waiting = false;
  return function (...args) {
    if (waiting) return;
    fn.apply(this, args);
    waiting = true;
    setTimeout(() => (waiting = false), limit);
  };
}
```
**Debounce vs throttle:** debounce = "wait until they stop typing", throttle = "a steady rate while scrolling".

## 3. Polyfills: map, filter, reduce
```js
Array.prototype.myMap = function (cb, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this) out[i] = cb.call(thisArg, this[i], i, this);   // skip holes
  }
  return out;
};

Array.prototype.myFilter = function (cb, thisArg) {
  const out = [];
  for (let i = 0; i < this.length; i++) {
    if (i in this && cb.call(thisArg, this[i], i, this)) out.push(this[i]);
  }
  return out;
};

Array.prototype.myReduce = function (cb, initial) {
  let i = 0, acc = initial;
  if (arguments.length < 2) {
    if (this.length === 0) throw new TypeError("Reduce of empty array with no initial value");
    acc = this[0]; i = 1;
  }
  for (; i < this.length; i++) acc = cb(acc, this[i], i, this);
  return acc;
};
```

## 4. Polyfill: bind / call
```js
Function.prototype.myBind = function (ctx, ...preset) {
  const fn = this;
  return function (...later) { return fn.apply(ctx, [...preset, ...later]); };
};

Function.prototype.myCall = function (ctx = globalThis, ...args) {
  const key = Symbol();
  ctx[key] = this;              // make fn a method of ctx so `this` = ctx
  const result = ctx[key](...args);
  delete ctx[key];
  return result;
};
```

## 5. Polyfill: Promise.all
```js
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let done = 0;
    if (promises.length === 0) return resolve([]);
    promises.forEach((p, i) => {
      Promise.resolve(p).then((val) => {
        results[i] = val;                         // keep order
        if (++done === promises.length) resolve(results);
      }, reject);                                 // fail fast
    });
  });
}
```

## 6. Deep Clone
```js
function deepClone(obj, seen = new WeakMap()) {
  if (obj === null || typeof obj !== "object") return obj;
  if (obj instanceof Date) return new Date(obj);
  if (seen.has(obj)) return seen.get(obj);        // handle circular refs
  const copy = Array.isArray(obj) ? [] : {};
  seen.set(obj, copy);
  for (const key of Object.keys(obj)) copy[key] = deepClone(obj[key], seen);
  return copy;
}
// In real code: structuredClone(obj)
```

## 7. Flatten an Array
```js
function flatten(arr, depth = Infinity) {
  return arr.reduce((acc, item) =>
    Array.isArray(item) && depth > 0
      ? acc.concat(flatten(item, depth - 1))
      : acc.concat(item), []);
}
flatten([1, [2, [3, [4]]]]);       // [1,2,3,4]
// built-in: arr.flat(Infinity)
```

## 8. Flatten an Object
```js
function flattenObj(obj, prefix = "", res = {}) {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flattenObj(v, key, res);
    else res[key] = v;
  }
  return res;
}
flattenObj({ a: 1, b: { c: 2, d: { e: 3 } } }); // { a:1, "b.c":2, "b.d.e":3 }
```

## 9. Currying
```js
function curry(fn) {
  return function curried(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...next) => curried.apply(this, [...args, ...next]);
  };
}
const add3 = curry((a, b, c) => a + b + c);
add3(1)(2)(3); add3(1, 2)(3); add3(1)(2, 3);   // all 6

// Infinite currying: sum(1)(2)(3)() → 6
const sum = (a) => (b) => (b === undefined ? a : sum(a + b));
```

## 10. Memoize
```js
function memoize(fn) {
  const cache = new Map();
  return function (...args) {
    const key = JSON.stringify(args);
    if (cache.has(key)) return cache.get(key);
    const result = fn.apply(this, args);
    cache.set(key, result);
    return result;
  };
}
```

## 11. Once
```js
function once(fn) {
  let called = false, result;
  return function (...args) {
    if (!called) { called = true; result = fn.apply(this, args); }
    return result;
  };
}
```

## 12. Event Emitter (Pub/Sub)
```js
class EventEmitter {
  constructor() { this.events = {}; }
  on(name, cb) { (this.events[name] ||= []).push(cb); return () => this.off(name, cb); }
  off(name, cb) { this.events[name] = (this.events[name] || []).filter(f => f !== cb); }
  emit(name, ...args) { (this.events[name] || []).forEach(cb => cb(...args)); }
  once(name, cb) { const w = (...a) => { cb(...a); this.off(name, w); }; this.on(name, w); }
}
```

## 13. Retry with Backoff
```js
async function retry(fn, retries = 3, delay = 500) {
  try {
    return await fn();
  } catch (err) {
    if (retries === 0) throw err;
    await new Promise(r => setTimeout(r, delay));
    return retry(fn, retries - 1, delay * 2);     // exponential backoff
  }
}
```

## 14. Sleep / Run Promises in Sequence / Limit Concurrency
```js
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function runSequential(tasks) {       // tasks = [() => Promise]
  const results = [];
  for (const t of tasks) results.push(await t());
  return results;
}

async function limitConcurrency(tasks, limit) {
  const results = []; let i = 0;
  async function worker() {
    while (i < tasks.length) { const idx = i++; results[idx] = await tasks[idx](); }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}
```

---

## Classic DSA-lite Questions

```js
// Reverse a string
const reverse = (s) => [...s].reverse().join("");

// Palindrome
const isPalindrome = (s) => { const c = s.toLowerCase().replace(/[^a-z0-9]/g, ""); return c === [...c].reverse().join(""); };

// Anagram
const isAnagram = (a, b) => a.length === b.length && [...a].sort().join("") === [...b].sort().join("");

// Character frequency / first non-repeating character
function firstUnique(s) {
  const freq = {};
  for (const ch of s) freq[ch] = (freq[ch] || 0) + 1;
  for (const ch of s) if (freq[ch] === 1) return ch;
  return null;
}

// Remove duplicates
const unique = (arr) => [...new Set(arr)];

// Two Sum: O(n) with a hash map
function twoSum(nums, target) {
  const map = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (map.has(need)) return [map.get(need), i];
    map.set(nums[i], i);
  }
  return [];
}

// Max / second max without sort
function secondMax(arr) {
  let first = -Infinity, second = -Infinity;
  for (const n of arr) {
    if (n > first) { second = first; first = n; }
    else if (n > second && n !== first) second = n;
  }
  return second;
}

// Group by
const groupBy = (arr, key) => arr.reduce((acc, item) => {
  (acc[item[key]] ||= []).push(item); return acc;
}, {});

// Chunk
const chunk = (arr, size) => Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, i * size + size));

// FizzBuzz
for (let i = 1; i <= 15; i++) console.log(i % 15 === 0 ? "FizzBuzz" : i % 3 === 0 ? "Fizz" : i % 5 === 0 ? "Buzz" : i);

// Valid parentheses (stack)
function isValid(s) {
  const stack = [], pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    if ("([{".includes(ch)) stack.push(ch);
    else if (stack.pop() !== pairs[ch]) return false;
  }
  return stack.length === 0;
}
```

---

## Output Prediction (very common)

```js
// Q1
console.log(typeof typeof 1);           // "string"

// Q2
var a = 1;
function f() { console.log(a); var a = 2; }
f();                                     // undefined (local `a` is hoisted)

// Q3
const obj = { name: "A", greet() { return () => this.name; } };
console.log(obj.greet()());              // "A" (arrow inherits greet's this)

// Q4
console.log([1, 2, 3] + [4, 5]);         // "1,2,34,5"

// Q5
let x = { n: 1 }; let y = x; x = { n: 2 };
console.log(y.n);                        // 1 (y still points to the old object)

// Q6
console.log(1 < 2 < 3, 3 > 2 > 1);       // true false  (true > 1 → 1 > 1 → false)

// Q7
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3 3 3

// Q8
console.log("start");
setTimeout(() => console.log("timeout"));
Promise.resolve().then(() => console.log("promise"));
console.log("end");                      // start end promise timeout

// Q9
async function foo() { console.log(1); await bar(); console.log(2); }
async function bar() { console.log(3); }
foo(); console.log(4);                   // 1 3 4 2

// Q10
const arr = [1, 2, 3];
arr[10] = 11;
console.log(arr.length);                 // 11

// Q11
console.log(0.1 + 0.2 === 0.3);          // false

// Q12
function Person() { this.age = 0; setTimeout(function () { console.log(this.age); }); }
new Person();                            // undefined (regular fn → this is window/undefined)
```

---

## React Mini Coding Tasks (likely in a machine round)

1. **Counter** with increment/decrement/reset and a min/max limit.
2. **Todo list**: add, toggle, delete, filter (all/active/done), persist in localStorage.
3. **Search with debounce**: fetch from an API as the user types, with loading/error/empty states.
4. **Fetch and display a list** with pagination or infinite scroll.
5. **Accordion / Tabs / Modal** components.
6. **Form with validation** (email, password strength), controlled inputs.
7. **Star rating** component.
8. **Countdown timer / stopwatch** (useRef for the interval id, cleanup!).
9. **Login page + protected route** with a fake auth context.

### Example: Debounced search (complete)
```jsx
function UserSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle");   // idle | loading | error
  const debounced = useDebounce(query, 400);

  useEffect(() => {
    if (!debounced.trim()) { setResults([]); return; }
    const ctrl = new AbortController();
    setStatus("loading");
    fetch(`https://dummyjson.com/users/search?q=${encodeURIComponent(debounced)}`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(d => { setResults(d.users); setStatus("idle"); })
      .catch(e => { if (e.name !== "AbortError") setStatus("error"); });
    return () => ctrl.abort();
  }, [debounced]);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search users" />
      {status === "loading" && <p>Loading…</p>}
      {status === "error" && <p>Something went wrong</p>}
      {status === "idle" && debounced && results.length === 0 && <p>No results</p>}
      <ul>{results.map(u => <li key={u.id}>{u.firstName} {u.lastName}</li>)}</ul>
    </div>
  );
}
```
