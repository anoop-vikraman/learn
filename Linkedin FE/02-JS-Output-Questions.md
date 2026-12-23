# 02 · JavaScript Output-Based Questions

> Cover the answer, predict the output, then read the explanation. Every snippet here has been run to confirm the output.

---

## A. Hoisting, TDZ & Scope

### Q1
```js
console.log(a);
var a = 10;

console.log(b);
let b = 20;
```
<details><summary>Answer</summary>

```
undefined
ReferenceError: Cannot access 'b' before initialization
```
`var` is hoisted **and initialised to `undefined`**. `let`/`const` are hoisted but sit in the **Temporal Dead Zone** until the declaration line executes.
</details>

### Q2
```js
function test() {
  console.log(x);
  var x = 1;
  console.log(x);
}
test();
```
<details><summary>Answer</summary>

```
undefined
1
```
The declaration moves to the top of the **function**, the assignment stays put.
</details>

### Q3 — the classic loop
```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}

for (let j = 0; j < 3; j++) {
  setTimeout(() => console.log(j), 0);
}
```
<details><summary>Answer</summary>

```
3
3
3
0
1
2
```
`var i` is **one** function-scoped binding; by the time the timers run, the loop is finished and `i === 3`. `let j` creates a **new binding per iteration**, so each closure captures its own copy.

Fix for `var`: an IIFE to create a scope — `(function (k) { setTimeout(() => console.log(k)); })(i);`
</details>

### Q4
```js
let x = 1;
{
  console.log(x);
  let x = 2;
}
```
<details><summary>Answer</summary>

```
ReferenceError: Cannot access 'x' before initialization
```
The inner `let x` shadows the outer one **for the whole block**, including the lines above it. The outer `x` is unreachable there.
</details>

### Q5
```js
function f() {
  console.log(typeof g);
  console.log(typeof h);
  function g() {}
  var h = function () {};
}
f();
```
<details><summary>Answer</summary>

```
function
undefined
```
Function **declarations** are hoisted whole. A function **expression** assigned to `var` leaves only `var h = undefined` at the top.
</details>

---

## B. Coercion & Equality

### Q6
```js
console.log(1 + "2");
console.log("3" - 1);
console.log("3" + 1);
console.log(1 + 2 + "3");
console.log("1" + 2 + 3);
console.log(true + true);
console.log([] + []);
console.log([] + {});
console.log(typeof ([] + {}));
```
<details><summary>Answer</summary>

```
12
2
31
33
123
2
            (empty string)
[object Object]
string
```
`+` means **concatenation if either side is a string**, otherwise numeric addition. `-` only ever means subtraction, so it coerces to number. `[]` → `""` and `{}` → `"[object Object]"` via `toPrimitive`.
</details>

### Q7
```js
console.log(0.1 + 0.2);
console.log(0.1 + 0.2 === 0.3);
console.log(0.1 + 0.2 > 0.3);
```
<details><summary>Answer</summary>

```
0.30000000000000004
false
true
```
IEEE-754 doubles can't represent 0.1 or 0.2 exactly. Compare with an epsilon: `Math.abs(a - b) < Number.EPSILON`.
</details>

### Q8
```js
console.log(null == undefined);
console.log(null === undefined);
console.log(null == 0);
console.log(null >= 0);
console.log(null > 0);
```
<details><summary>Answer</summary>

```
true
false
false
true
false
```
Hair-pulling, but consistent: `==` has a **special case** making `null` and `undefined` equal to each other and **nothing else** — so `null == 0` is `false`. But **relational** operators (`<`, `>`, `>=`) don't have that case; they coerce numerically, so `null` becomes `0`, giving `0 >= 0` → `true` and `0 > 0` → `false`.
</details>

### Q9
```js
console.log(NaN === NaN);
console.log([1] == 1);
console.log([1,2] == "1,2");
console.log("" == 0);
console.log(" \t\n " == 0);
console.log([] == false);
console.log(!![]);
```
<details><summary>Answer</summary>

```
false
true
true
true
true
true
true
```
The famous one: `[] == false` is `true` (both sides coerce to `0`) but `!![]` is also `true` (every object is **truthy**). Truthiness and `==` coercion are different algorithms.
</details>

### Q10
```js
console.log(typeof null);
console.log(typeof NaN);
console.log(typeof undefined);
console.log(typeof function(){});
console.log(typeof []);
console.log(typeof typeof 1);
```
<details><summary>Answer</summary>

```
object
number
undefined
function
object
string
```
`typeof null === "object"` is a bug preserved for backwards compatibility. `typeof typeof 1` → `typeof "number"` → `"string"`.
</details>

---

## C. `this` binding

### Q11
```js
const obj = {
  name: "Anoop",
  regular() { return this.name; },
  arrow: () => this?.name,
};

console.log(obj.regular());
console.log(obj.arrow());
```
<details><summary>Answer</summary>

```
Anoop
undefined
```
A regular method gets `this` from the **call site** (`obj.`). An arrow function has **no own `this`** — it takes it lexically from where it was *defined*, which is the module/global scope here.
</details>

### Q12
```js
const obj = {
  name: "Anoop",
  greet() {
    setTimeout(function () { console.log(this.name); }, 0);
    setTimeout(() => console.log(this.name), 0);
  },
};
obj.greet();
```
<details><summary>Answer</summary>

```
undefined   (browser: "" — window.name is an empty string)
Anoop
```
The plain `function` callback is invoked by the timer with no receiver from your code, so `this` is whatever the host passes: `window` in a browser (and `window.name` is `""`), the `Timeout` object in Node (so `this.name` is `undefined`). Either way it is **not** `obj`. The arrow keeps `greet`'s `this`.
</details>

### Q13
```js
const obj = { name: "Anoop", getName() { return this.name; } };

const fn = obj.getName;
console.log(fn());
console.log(fn.call(obj));
console.log(fn.bind(obj)());
```
<details><summary>Answer</summary>

```
undefined   (or TypeError in strict mode — `this` is undefined)
Anoop
Anoop
```
**Losing `this` by extracting a method** is the single most common `this` bug. In an ES module (strict), `fn()` throws `TypeError: Cannot read properties of undefined`.
</details>

### Q14
```js
var length = 4;
function callback() { console.log(this.length); }

const obj = {
  length: 5,
  method(cb) { cb(); },
};

obj.method(callback);
```
<details><summary>Answer</summary>

```
undefined   (in a browser script with `var length = 4`: 4)
```
`cb()` is a **plain call**, so `this` is the global object — not `obj`. In a browser `<script>`, `var length` becomes `window.length`, so it prints the window's frame count, famously `4` only if you set it. In Node/modules there is no such global, so `undefined`.

Variant: `obj.method(callback, 1, 2)` with `method(...args) { arguments[0]() }` prints `3` — because `this` becomes the `arguments` object, whose length is 3.
</details>

---

## D. Event Loop ordering

### Q15
```js
console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => console.log("C"));

console.log("D");
```
<details><summary>Answer</summary>

```
A
D
C
B
```
Sync → microtasks (Promise) → macrotasks (timer).
</details>

### Q16
```js
async function foo() {
  console.log("1");
  await bar();
  console.log("2");
}
async function bar() {
  console.log("3");
}

console.log("4");
foo();
console.log("5");
Promise.resolve().then(() => console.log("6"));
setTimeout(() => console.log("7"), 0);
```
<details><summary>Answer</summary>

```
4
1
3
5
2
6
7
```
`foo()` runs synchronously through `console.log("1")` and into `bar()` (printing `3`). The `await` then suspends, queueing the rest as a microtask. `5` finishes the sync script. Microtask queue in order: `2` (queued first), then `6`. Timer last.
</details>

### Q17
```js
setTimeout(() => console.log("timeout 1"), 0);

Promise.resolve()
  .then(() => { console.log("promise 1"); setTimeout(() => console.log("timeout 2"), 0); })
  .then(() => console.log("promise 2"));

setTimeout(() => console.log("timeout 3"), 0);

console.log("sync");
```
<details><summary>Answer</summary>

```
sync
promise 1
promise 2
timeout 1
timeout 3
timeout 2
```
All microtasks drain before any timer — including `promise 2`, which is queued *during* the drain. `timeout 2` was registered later than 1 and 3, so it runs last.
</details>

### Q18
```js
console.log(1);
setTimeout(() => {
  console.log(2);
  Promise.resolve().then(() => console.log(3));
}, 0);
setTimeout(() => {
  console.log(4);
  Promise.resolve().then(() => console.log(5));
}, 0);
console.log(6);
```
<details><summary>Answer</summary>

```
1
6
2
3
4
5
```
The microtask queue is drained **after each macrotask**, not just at the end of the script. So `3` runs before the second timer.
</details>

### Q19 — Node only
```js
process.nextTick(() => console.log("nextTick"));
Promise.resolve().then(() => console.log("promise"));
setImmediate(() => console.log("immediate"));
setTimeout(() => console.log("timeout"), 0);
console.log("sync");
```
<details><summary>Answer</summary>

```
sync
nextTick
promise
timeout      ← order of these last two is not guaranteed
immediate      at the top level (depends on process start-up timing)
```
`process.nextTick` outranks Promise microtasks. Inside an **I/O callback**, `setImmediate` always fires before `setTimeout`.
</details>

---

## E. Closures

### Q20
```js
function counter() {
  let count = 0;
  return { inc: () => ++count, get: () => count };
}

const c1 = counter();
const c2 = counter();

c1.inc(); c1.inc();
console.log(c1.get(), c2.get());
```
<details><summary>Answer</summary>

```
2 0
```
Each call to `counter()` creates a **fresh closure** with its own `count`.
</details>

### Q21
```js
const fns = [];
for (var i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns.map(f => f()));
```
<details><summary>Answer</summary>

```
[3, 3, 3]
```
Same `var` closure trap as Q3 — all three arrows close over the one `i`. With `let`: `[0, 1, 2]`.
</details>

### Q22
```js
function outer() {
  let a = 1;
  function middle() {
    let b = 2;
    function inner() { return a + b; }
    a = 10;
    return inner;
  }
  return middle();
}
console.log(outer()());
```
<details><summary>Answer</summary>

```
12
```
Closures capture **variables, not values**. By the time `inner` runs, `a` is `10`.
</details>

---

## F. Objects, references & copying

### Q23
```js
const a = { x: 1 };
const b = { ...a };
const c = a;

b.x = 2;
c.x = 3;

console.log(a.x, b.x, c.x);
```
<details><summary>Answer</summary>

```
3 2 3
```
`b` is a copy; `c` is the *same object*.
</details>

### Q24
```js
const obj = { a: { b: 1 } };
const copy = { ...obj };
copy.a.b = 99;
console.log(obj.a.b);
```
<details><summary>Answer</summary>

```
99
```
Spread is shallow — `obj.a` and `copy.a` are the same object.
</details>

### Q25
```js
const o = { a: 1, b: 2 };
Object.defineProperty(o, "c", { value: 3 });

console.log(Object.keys(o));
console.log(JSON.stringify(o));
console.log(o.c);
console.log({ ...o });
```
<details><summary>Answer</summary>

```
[ 'a', 'b' ]
{"a":1,"b":2}
3
{ a: 1, b: 2 }
```
`defineProperty` defaults `enumerable` to `false`, so `c` is invisible to `Object.keys`, `JSON.stringify`, spread and `for...in` — but readable directly.
</details>

### Q26
```js
const obj = { 1: "a", "1": "b", true: "c" };
console.log(obj);
console.log(Object.keys(obj));
```
<details><summary>Answer</summary>

```
{ '1': 'b', true: 'c' }
[ '1', 'true' ]
```
Object keys are **strings** (or symbols). `1` and `"1"` are the same key, so the later value wins. `true` becomes `"true"`.
</details>

### Q27
```js
const obj = { b: 1, a: 2, 2: "two", 1: "one" };
console.log(Object.keys(obj));
```
<details><summary>Answer</summary>

```
[ '1', '2', 'b', 'a' ]
```
Key order: **integer-like keys first in ascending numeric order**, then string keys in insertion order, then symbols.
</details>

---

## G. Arrays

### Q28
```js
console.log([1, 2, 3] + [4, 5]);
console.log([10, 9, 1, 2].sort());
console.log([1, 2, 3].map(parseInt));
console.log(["1","2","3"].map(Number));
```
<details><summary>Answer</summary>

```
1,2,34,5
[ 1, 10, 2, 9 ]
[ 1, NaN, NaN ]
[ 1, 2, 3 ]
```
- `+` stringifies both arrays and concatenates.
- Default `sort` compares **strings**: `"10" < "9"`. Use `sort((a,b) => a-b)`.
- `map(parseInt)` passes `(value, index)` → `parseInt("1",0)`=1, `parseInt("2",1)`=NaN (radix 1 invalid), `parseInt("3",2)`=NaN (3 isn't a binary digit).
</details>

### Q29
```js
const arr = [1, 2, 3];
arr.length = 0;
console.log(arr);

const arr2 = [1, 2, 3];
arr2[10] = 11;
console.log(arr2.length, arr2);
```
<details><summary>Answer</summary>

```
[]
11 [ 1, 2, 3, <7 empty items>, 11 ]
```
`length` is writable — setting it to 0 truncates. Assigning past the end creates a **sparse** array (holes), and `length` becomes `index + 1`.
</details>

### Q30
```js
const sparse = [1, , 3];
console.log(sparse.length);
sparse.forEach(v => console.log("forEach:", v));
console.log(sparse.map(v => v * 2));
console.log([...sparse]);
```
<details><summary>Answer</summary>

```
3
forEach: 1
forEach: 3
[ 2, <1 empty item>, 6 ]
[ 1, undefined, 3 ]
```
`forEach`/`map`/`filter` **skip holes**; `map` preserves them in the result. Spread and `Array.from` **fill** them with `undefined`.
</details>

### Q31
```js
console.log([] == []);
console.log([] === []);
console.log([1,2,3] === [1,2,3]);
console.log(JSON.stringify([1,2]) === JSON.stringify([1,2]));
```
<details><summary>Answer</summary>

```
false
false
false
true
```
Objects compare by **reference**. Two separately-created arrays are never equal, however identical their contents.
</details>

### Q32
```js
const arr = new Array(3);
console.log(arr);
console.log(arr.map(() => 0));
console.log(Array.from({ length: 3 }, () => 0));
console.log(new Array(3).fill(0));
console.log(Array(3).join("-"));
```
<details><summary>Answer</summary>

```
[ <3 empty items> ]
[ <3 empty items> ]
[ 0, 0, 0 ]
[ 0, 0, 0 ]
--
```
`new Array(3)` makes holes, and `map` skips them. Use `Array.from({length:n}, fn)` or `.fill()`.
</details>

---

## H. Prototypes & classes

### Q33
```js
function Person(name) { this.name = name; }
Person.prototype.greet = function () { return `Hi ${this.name}`; };

const p = new Person("Anoop");
p.greet = function () { return "shadowed"; };

console.log(p.greet());
console.log(Object.getPrototypeOf(p).greet.call(p));
console.log(p.hasOwnProperty("greet"));
delete p.greet;
console.log(p.greet());
```
<details><summary>Answer</summary>

```
shadowed
Hi Anoop
true
Hi Anoop
```
Assignment creates an **own** property that shadows the prototype's. Deleting it reveals the prototype method again.
</details>

### Q34
```js
class A {
  constructor() { console.log("A ctor"); this.init(); }
  init() { console.log("A init"); }
}
class B extends A {
  constructor() { super(); console.log("B ctor"); }
  init() { console.log("B init"); }
}
new B();
```
<details><summary>Answer</summary>

```
A ctor
B init
B ctor
```
`this.init()` is dynamically dispatched to the **most derived** override — a real source of bugs when a base constructor calls an overridable method before the subclass has finished initialising.
</details>

### Q35
```js
console.log(typeof Person);
class Foo {}
console.log(typeof Foo);
console.log(Foo());
```
<details><summary>Answer</summary>

```
function
function
TypeError: Class constructor Foo cannot be invoked without 'new'
```
Classes **are** functions, but they carry an internal flag that forbids calling them without `new`. (`typeof Person` assumes `Person` from Q33 is in scope; standalone it would throw a `ReferenceError`.)
</details>

---

## I. Promises & async

### Q36
```js
Promise.resolve(1)
  .then((v) => { console.log(v); return v + 1; })
  .then((v) => { console.log(v); throw new Error("boom"); })
  .then((v) => console.log("skipped", v))
  .catch((e) => { console.log("caught:", e.message); return "recovered"; })
  .then((v) => console.log(v))
  .finally(() => console.log("finally"));
```
<details><summary>Answer</summary>

```
1
2
caught: boom
recovered
finally
```
A `then` with no matching value is skipped after a throw; `catch` **returns a resolved Promise**, so the chain continues. `finally` passes the value through untouched.
</details>

### Q37
```js
async function f() {
  return 1;
}
console.log(f());
f().then(console.log);

async function g() {
  throw new Error("x");
}
g().catch((e) => console.log("caught", e.message));
```
<details><summary>Answer</summary>

```
Promise { 1 }
1
caught x
```
`async` always wraps the return in a Promise and a `throw` becomes a rejection. `Promise { 1 }` prints **first** because `console.log(f())` is synchronous; the two handlers then run as microtasks in the order they were registered.
</details>

### Q38
```js
const p = new Promise((resolve, reject) => {
  console.log("executor");
  resolve("first");
  resolve("second");
  reject("third");
  console.log("after resolve");
});

p.then(console.log).catch(() => console.log("rejected"));
console.log("sync");
```
<details><summary>Answer</summary>

```
executor
after resolve
sync
first
```
The executor runs **synchronously**. A Promise settles **once** — later `resolve`/`reject` calls are ignored, and code after `resolve` keeps running.
</details>

### Q39
```js
async function run() {
  const t0 = Date.now();
  const delay = (ms, v) => new Promise(r => setTimeout(() => r(v), ms));

  const a = await delay(100, "a");
  const b = await delay(100, "b");
  console.log("sequential:", Date.now() - t0 >= 200);

  const t1 = Date.now();
  const [c, d] = await Promise.all([delay(100, "c"), delay(100, "d")]);
  console.log("parallel:", Date.now() - t1 < 150);
}
run();
```
<details><summary>Answer</summary>

```
sequential: true
parallel: true
```
Sequential `await` = 200 ms. `Promise.all` = ~100 ms. This is the single most common real-world async performance bug.
</details>

### Q40
```js
const results = [];
[1, 2, 3].forEach(async (n) => {
  await new Promise(r => setTimeout(r, 10));
  results.push(n);
});
console.log(results);
setTimeout(() => console.log(results), 50);
```
<details><summary>Answer</summary>

```
[]
[ 1, 2, 3 ]
```
`forEach` does **not** await. The synchronous log sees an empty array. Use `for...of` with `await`, or `await Promise.all(arr.map(...))`.
</details>

### Q41
```js
Promise.allSettled([
  Promise.resolve(1),
  Promise.reject(new Error("fail")),
  Promise.resolve(3),
]).then((r) => console.log(r.map(x => x.status)));

Promise.all([
  Promise.resolve(1),
  Promise.reject(new Error("fail")),
]).catch((e) => console.log("all rejected:", e.message));
```
<details><summary>Answer</summary>

```
[ 'fulfilled', 'rejected', 'fulfilled' ]
all rejected: fail
```
`all` short-circuits on the first rejection; `allSettled` always fulfils with a status report.

Why `allSettled` logs first: it was called first, so its three internal handlers are queued ahead of `all`'s. `allSettled` finishes its batch and queues its `.then` callback before `all`'s rejecting handler gets to queue the `.catch`. **Don't rely on cross-chain ordering like this in real code** — the lesson to state is the short-circuit difference, not the tick count.
</details>

---

## J. Spread, destructuring & default params

### Q42
```js
const { a = 1, b = 2, c = 3 } = { a: undefined, b: null, c: 0 };
console.log(a, b, c);
```
<details><summary>Answer</summary>

```
1 null 0
```
Defaults apply **only for `undefined`**, not for any falsy value.
</details>

### Q43
```js
function f(a, b = a + 1, c = b + 1) { return [a, b, c]; }
console.log(f(1));
console.log(f(1, undefined, 10));
console.log(f.length);
```
<details><summary>Answer</summary>

```
[ 1, 2, 3 ]
[ 1, 2, 10 ]
1
```
Defaults are evaluated left to right and can reference earlier parameters. `fn.length` counts only parameters **before** the first default.
</details>

### Q44
```js
const { x: { y } = {} } = {};
console.log(y);

const [p = 1, q = 2] = [undefined, 5];
console.log(p, q);

const { length } = "hello";
console.log(length);
```
<details><summary>Answer</summary>

```
undefined
1 5
5
```
Nested destructuring with a default object avoids the `Cannot destructure property 'y' of undefined` crash. Destructuring works on any object — including boxed strings.
</details>

---

## K. Miscellaneous favourites

### Q45
```js
console.log((function () { return typeof arguments; })());
console.log((() => { try { return typeof arguments; } catch { return "ReferenceError"; } })());
```
<details><summary>Answer</summary>

```
object
ReferenceError
```
Arrow functions have no `arguments` binding (at module top level there's no enclosing one to inherit either). Use rest params: `(...args) => {}`.
</details>

### Q46
```js
let a = { n: 1 };
let b = a;
a.x = a = { n: 2 };

console.log(a);
console.log(b);
```
<details><summary>Answer</summary>

```
{ n: 2 }
{ n: 1, x: { n: 2 } }
```
Evil but fair. The **left-hand reference `a.x` is resolved first** (pointing at the original object), then the right side evaluates right-to-left: `a` is reassigned to `{n:2}`, and that value is written into the *original* object's `x` — which `b` still points to.
</details>

### Q47
```js
console.log([..."hello"]);
console.log([...new Set([1,1,2,2,3])]);
console.log(Object.entries({a:1,b:2}));
console.log([...new Map([["a",1]])]);
```
<details><summary>Answer</summary>

```
[ 'h', 'e', 'l', 'l', 'o' ]
[ 1, 2, 3 ]
[ [ 'a', 1 ], [ 'b', 2 ] ]
[ [ 'a', 1 ] ]
```
Spread works on anything **iterable** — strings, Sets, Maps, NodeLists, generators. Plain objects aren't iterable (object spread is a separate, newer feature).
</details>

### Q48
```js
const s1 = Symbol("id");
const s2 = Symbol("id");
console.log(s1 === s2);
console.log(Symbol.for("id") === Symbol.for("id"));

const o = { [s1]: 1, normal: 2 };
console.log(Object.keys(o));
console.log(JSON.stringify(o));
console.log(o[s1]);
```
<details><summary>Answer</summary>

```
false
true
[ 'normal' ]
{"normal":2}
1
```
Every `Symbol()` is unique; `Symbol.for` uses a global registry. Symbol keys are skipped by `Object.keys` and `JSON.stringify` — use `Object.getOwnPropertySymbols`.
</details>

### Q49
```js
console.log("b" + "a" + +"a" + "a");
console.log(!!"false" == !!"true");
console.log([,,,].length);
console.log(0.1 * 3);
console.log(9007199254740992 === 9007199254740993);
```
<details><summary>Answer</summary>

```
baNaNa
true
3
0.30000000000000004
true
```
- `+"a"` is `NaN`, which stringifies to `"NaN"`.
- Both non-empty strings are truthy.
- A trailing comma in an array literal is ignored → `[,,,]` has 3 holes.
- Beyond `Number.MAX_SAFE_INTEGER` (2^53 − 1), consecutive integers collapse. Use `BigInt`.
</details>

### Q50
```js
const obj = {
  name: "Anoop",
  toString() { return "custom toString"; },
  valueOf() { return 42; },
};

console.log(`${obj}`);
console.log(obj + 1);
console.log(String(obj));
console.log(obj * 2);
```
<details><summary>Answer</summary>

```
custom toString
43
custom toString
84
```
`toPrimitive` with hint **"string"** (template literals, `String()`) tries `toString` first; with hint **"default"** (`+`) or **"number"** (`*`) it tries `valueOf` first.
</details>

### Q51
```js
function sum(a) {
  return function (b) {
    if (b === undefined) return a;
    return sum(a + b);
  };
}
console.log(sum(1)(2)(3)());
console.log(typeof sum(1)(2));
```
<details><summary>Answer</summary>

```
6
function
```
Infinite currying — each call returns a new closure holding the running total until it's invoked with no argument.
</details>

### Q52
```js
const gen = (function* () {
  const x = yield 1;
  const y = yield x + 1;
  return x + y;
})();

console.log(gen.next());
console.log(gen.next(10));
console.log(gen.next(20));
console.log(gen.next());
```
<details><summary>Answer</summary>

```
{ value: 1, done: false }
{ value: 11, done: false }
{ value: 30, done: true }
{ value: undefined, done: true }
```
The value passed to `next()` becomes the result of the *paused* `yield`. The first `next()`'s argument is always discarded.
</details>

---

## How to answer these in the interview

1. **Say the category out loud first** — "this is a hoisting/TDZ question", "this is microtask vs macrotask". It shows you recognise the pattern rather than guessing.
2. **Walk the execution** — sync pass, then microtasks, then macrotasks. Narrate it.
3. **Name the rule**, not just the answer: *"spread is shallow"*, *"`var` is function-scoped so all three closures share one binding"*, *"defaults only trigger on `undefined`"*.
4. **Offer the fix** — `let` instead of `var`, `Promise.all` instead of sequential awaits, `structuredClone` instead of spread. That's what turns a right answer into a good answer.
