# 01 · JavaScript In Depth

## 1. Data Types

**Primitives (7):** `string`, `number`, `bigint`, `boolean`, `undefined`, `null`, `symbol`. They're immutable and **copied by value**.
**Non-primitive:** `object` (arrays, functions, dates, maps are all objects). **Copied by reference.**

```js
let a = 10; let b = a; b = 20;        // a is still 10
let o1 = { x: 1 }; let o2 = o1; o2.x = 2; // o1.x is 2 too (same reference)
```

```js
typeof null        // "object"  (historic bug)
typeof []          // "object"  → use Array.isArray([])
typeof function(){}// "function"
typeof NaN         // "number"
NaN === NaN        // false → use Number.isNaN(x)
```

## 2. `var` vs `let` vs `const`

| | `var` | `let` | `const` |
|---|---|---|---|
| Scope | Function | Block | Block |
| Hoisted | Yes, initialised to `undefined` | Yes, but in **TDZ** | Yes, but in **TDZ** |
| Re-declare | ✅ | ❌ | ❌ |
| Re-assign | ✅ | ✅ | ❌ (but object contents can mutate) |
| Creates `window` property (global) | ✅ | ❌ | ❌ |

**TDZ (Temporal Dead Zone):** the time between entering the scope and the declaration line. Accessing the variable in that window throws `ReferenceError`.

```js
console.log(x); // undefined
var x = 5;

console.log(y); // ReferenceError: Cannot access 'y' before initialization
let y = 5;

const arr = [1]; arr.push(2); // fine: the binding is constant, the value isn't
```

## 3. Hoisting

During the **creation phase** of an execution context, the engine allocates memory for declarations:
- `var` → `undefined`
- `function` declarations → the **whole function**
- `let/const/class` → uninitialised (TDZ)

```js
greet();             // "hi" ✅ function declaration is hoisted fully
function greet() { console.log("hi"); }

sayHi();             // TypeError: sayHi is not a function
var sayHi = function () {};  // only `var sayHi` is hoisted (undefined)
```

## 4. Scope & Scope Chain

- **Global scope**, **function scope**, **block scope** (`{}` with let/const).
- **Lexical scope**: scope is decided by *where code is written*, not where it's called.
- The **scope chain** is how a variable lookup walks outward: current scope → parent → … → global → `ReferenceError`.

```js
const name = "global";
function outer() {
  const name = "outer";
  function inner() { console.log(name); } // "outer" (lexical)
  return inner;
}
outer()();
```

## 5. `this` Keyword: The 5 Rules

`this` is decided by **how a function is called** (except for arrow functions).

| Call style | `this` |
|---|---|
| `obj.method()` | `obj` (implicit binding) |
| `fn()` plain | `undefined` in strict mode, `window`/`globalThis` otherwise |
| `fn.call(ctx)`, `apply`, `bind` | `ctx` (explicit) |
| `new Fn()` | the newly created object |
| Arrow function | **inherits `this` from the enclosing lexical scope**, can't be changed |

```js
const user = {
  name: "Anoop",
  regular() { return this.name; },
  arrow: () => this?.name,           // undefined: arrow takes outer (module/global) this
  delayed() { setTimeout(() => console.log(this.name), 0); } // "Anoop": arrow inherits from delayed
};
const fn = user.regular;
fn(); // undefined: lost binding (classic trap)
```

### call / apply / bind
```js
function intro(city, country) { return `${this.name} from ${city}, ${country}`; }
const p = { name: "Anoop" };
intro.call(p, "Kochi", "IN");      // args individually
intro.apply(p, ["Kochi", "IN"]);   // args as array
const bound = intro.bind(p, "Kochi"); // returns new function (partial application)
bound("IN");
```

## 6. Prototypes & Inheritance

Every object has a hidden `[[Prototype]]` (accessible via `Object.getPrototypeOf(obj)` / `__proto__`). Property lookup walks the **prototype chain** until `null`.

```js
function Person(name) { this.name = name; }
Person.prototype.greet = function () { return "Hi " + this.name; };
const p = new Person("A");
p.greet();                         // found on Person.prototype
p.__proto__ === Person.prototype   // true
Person.prototype.__proto__ === Object.prototype // true

// ES6 class is syntactic sugar over the same thing
class Animal { speak() { return "..."; } }
class Dog extends Animal { speak() { return "Woof " + super.speak(); } }
```

**What `new` does:** (1) creates an empty object, (2) links its prototype to `Fn.prototype`, (3) calls `Fn` with `this` = the object, (4) returns the object (unless Fn returns an object).

## 7. Equality & Coercion

- `===` strict: no type conversion. **Always prefer.**
- `==` loose: converts types first.

```js
0 == "0"          // true
0 == ""           // true
"0" == ""         // false   (not transitive!)
null == undefined // true
null === undefined// false
[] == false       // true    ([] → "" → 0, false → 0)
[] + []           // ""
[] + {}           // "[object Object]"
"5" - 2           // 3   (- forces number)
"5" + 2           // "52" (+ with string → concat)
```

**Falsy values (8):** `false, 0, -0, 0n, "", null, undefined, NaN`. Everything else is truthy, including `[]`, `{}`, `"0"`, `"false"`.

### `??` vs `||`
```js
0 || 10    // 10  (|| skips all falsy)
0 ?? 10    // 0   (?? skips only null/undefined)
user?.address?.city // optional chaining → undefined instead of throwing
```

## 8. Functions

- **First-class**: can be assigned, passed, returned.
- **Higher-order function**: takes or returns a function (`map`, `filter`, `reduce`, debounce).
- **Pure function**: same input → same output, no side effects (the basis of reducers and React rendering).
- **IIFE**: `(function () { /* private scope */ })();`
- **Arrow vs regular**: arrows have no own `this`, `arguments`, or `prototype`, and can't be used with `new`.

## 9. Array Methods You Must Know

```js
const nums = [1, 2, 3, 4];
nums.map(n => n * 2);              // [2,4,6,8], returns new array
nums.filter(n => n % 2);           // [1,3]
nums.reduce((acc, n) => acc + n, 0); // 10
nums.find(n => n > 2);             // 3
nums.some(n => n > 3);             // true
nums.every(n => n > 0);            // true
nums.includes(2);                  // true
nums.flat(); nums.flatMap(n => [n, n]);
[...nums].sort((a, b) => a - b);   // sort MUTATES. Copy first, or use toSorted()
```

**Mutating:** `push, pop, shift, unshift, splice, sort, reverse, fill`.
**Non-mutating:** `map, filter, reduce, slice, concat, toSorted, toReversed, with`.
React state needs the non-mutating ones.

## 10. Shallow vs Deep Copy

```js
const orig = { a: 1, nested: { b: 2 } };
const shallow = { ...orig };          // or Object.assign({}, orig)
shallow.nested.b = 99;                // also changes orig.nested.b ❗
const deep = structuredClone(orig);   // modern deep copy (handles Date, Map, cycles)
JSON.parse(JSON.stringify(orig));     // loses functions, undefined, Date → string
```

## 11. ES6+ Features Checklist

Destructuring, spread/rest, template literals, default params, arrow functions, classes, modules (`import/export`), Promises, `async/await`, `Map/Set/WeakMap/WeakSet`, optional chaining, nullish coalescing, `Array.prototype.at`, `Object.entries/fromEntries`, `structuredClone`.

```js
const { name, age = 18, ...rest } = user;     // object destructuring + default + rest
const [first, , third] = arr;                 // array destructuring with skip
function sum(...nums) { return nums.reduce((a, b) => a + b, 0); } // rest params
```

### Map vs Object, Set
- `Map`: any key type, keeps insertion order, has `.size`, better for frequent add/delete.
- `Set`: unique values. `[...new Set(arr)]` dedupes an array.
- `WeakMap`: keys must be objects and are weakly held (garbage-collectable), useful for private data and caches.

## 12. Modules: CommonJS vs ES Modules

| CommonJS | ES Modules |
|---|---|
| `require` / `module.exports` | `import` / `export` |
| Synchronous, runtime | Static, analysed at build time → enables **tree shaking** |
| Node default (historically) | Browser + modern Node (`"type": "module"`) |

## 🎤 Interview Questions

1. Difference between `let`, `const`, `var`? → scope, hoisting/TDZ, reassignment.
2. What is hoisting? → memory creation phase; show function vs function expression.
3. Explain `this`. → 5 rules; arrow functions inherit.
4. What is the prototype chain? → lookup walk to `null`; classes are sugar.
5. `==` vs `===`? → coercion; always `===` except `x == null` shortcut.
6. Shallow vs deep copy? → spread is shallow; `structuredClone`.
7. What is a pure function and why does React care? → predictable renders, reducers.
8. `map` vs `forEach`? → `map` returns a new array; `forEach` returns `undefined`, for side effects.

## ⚠️ Traps

- `typeof null === "object"`.
- `const` objects can still be mutated.
- `arr.sort()` without a comparator sorts as strings: `[10, 9, 1].sort()` → `[1, 10, 9]`.
- `0.1 + 0.2 !== 0.3` (floating point). Compare with `Math.abs(a - b) < Number.EPSILON`.
- Extracting a method (`const f = obj.method`) loses `this`.
