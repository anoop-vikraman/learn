# 13 · Tree Shaking, Dead Code Removal & Bundle Optimisation

## 1. Definitions

| Term | Meaning |
|---|---|
| **Dead code** | Code that is **never executed** or whose result is **never used** (unreachable branches, unused functions/variables, unused exports, unused files, unused dependencies). |
| **Dead Code Elimination (DCE)** | Removing dead code. Done by **minifiers** (Terser, esbuild, SWC) at the **statement/expression level** inside a file. |
| **Tree shaking** | A form of DCE at the **module/export level**: the bundler includes only the **exports that are actually imported** and drops the rest. The name comes from shaking the dependency tree so dead leaves fall off. |
| **Bundler** | Combines modules into optimised files: Webpack, Rollup, Vite (Rollup/Rolldown for prod), esbuild, Rspack, Parcel, Turbopack. |
| **Minification** | Removing whitespace/comments, shortening names, simplifying expressions. |

> **One line:** Tree shaking removes **unused exports between modules**. DCE/minification removes **unreachable code within code**. They work together: the bundler marks unused exports, then the minifier deletes them.

---

## 2. How Tree Shaking Works

1. Bundler builds a **module graph** starting from the entry point.
2. It statically analyses `import` / `export` statements to see **which exports are used**.
3. Unused exports are marked (Webpack: `/* unused harmony export */`).
4. The minifier (Terser) removes the marked code **if it has no side effects**.

```js
// math.js
export const add = (a, b) => a + b;
export const multiply = (a, b) => a * b;   // never imported
export const heavy = () => { /* 50KB of logic */ };

// app.js
import { add } from "./math.js";
console.log(add(2, 3));

// Production bundle contains only `add`. multiply and heavy are shaken out.
```

### Why it needs ES Modules (key interview point)
ESM `import`/`export` are **static**: top-level only, string literal paths, determined at **compile time**. The bundler knows exactly what's used without running code.

CommonJS is **dynamic**, so it can't be reliably tree-shaken:
```js
const lib = require("./lib");                // whole object, used at runtime
const name = cond ? "a" : "b";
const mod = require(`./mods/${name}`);       // path only known at runtime
module.exports[someKey] = fn;                // exports added dynamically
```

---

## 3. Requirements & Configuration

### 1. Use ES module syntax everywhere
Make sure Babel/TS **doesn't convert ESM to CommonJS** before bundling:
```json
// babel.config.json
{ "presets": [["@babel/preset-env", { "modules": false }]] }
```
```json
// tsconfig.json
{ "compilerOptions": { "module": "ESNext", "moduleResolution": "bundler" } }
```

### 2. Production mode
```js
// webpack.config.js
module.exports = {
  mode: "production",            // enables usedExports, minification, sideEffects, concatenation
  optimization: {
    usedExports: true,           // mark unused exports
    minimize: true,              // Terser removes them
    sideEffects: true,           // respect package.json "sideEffects"
    concatenateModules: true,    // scope hoisting
  },
};
```
Vite/Rollup tree-shake by default in `vite build`.

### 3. The `sideEffects` flag in package.json ⭐
A **side effect** = code that does something when the module is **imported**, beyond exporting (modifies globals, polyfills, injects CSS, registers things).

```js
// polyfill.js: has a side effect, no exports used
Array.prototype.last = function () { return this[this.length - 1]; };
import "./polyfill.js";   // must NOT be removed!
```

The bundler can't always prove a module is side-effect-free, so it keeps it to be safe. You tell it explicitly:
```json
// package.json
{ "sideEffects": false }                                  // all files are pure → drop unused ones freely
{ "sideEffects": ["*.css", "*.scss", "./src/polyfills.js"] } // these have side effects, keep them
```
⚠️ Setting `"sideEffects": false` while importing CSS like `import "./styles.css"` → **your CSS disappears** in prod. List CSS files.

### 4. `/*#__PURE__*/` annotations
Tell the minifier a function call has no side effects, so the result can be dropped if unused:
```js
export const Button = /*#__PURE__*/ React.forwardRef(...);
const x = /*#__PURE__*/ createSomething();   // removed if x is unused
```
(Babel/TS add these automatically for JSX and class transpilation.)

### 5. Avoid patterns that break tree shaking
```js
// ❌ Importing the whole library
import _ from "lodash";               _.debounce(fn);     // ~70KB
import * as utils from "./utils";     utils[dynamicKey](); // dynamic access → keeps everything

// ✅ Named imports from ESM builds
import { debounce } from "lodash-es";
import debounce from "lodash/debounce";   // per-method path

// ❌ Exporting one big object (properties can't be shaken)
export default { add, multiply, heavy };

// ✅ Separate named exports
export const add = ...; export const multiply = ...;

// ❌ Barrel files re-exporting everything with side effects
// src/components/index.js
export * from "./Button";
export * from "./Chart";   // if Chart has side effects (or the package lacks sideEffects:false) it may get pulled in
```

### Library authors checklist
- Ship an **ESM build** (`"module"` / `"exports"` field with `"import"` condition).
- Set `"sideEffects"` correctly.
- Prefer named exports, avoid top-level side effects.
- Mark `peerDependencies` (React) so it isn't bundled twice.

---

## 4. Dead Code Removal: Beyond Tree Shaking

### a. Compile-time constants (environment-based elimination)
```js
if (process.env.NODE_ENV !== "production") {
  console.warn("Dev only warning");   // removed in prod
}
if (__FEATURE_NEW_CHECKOUT__) { ... }  // feature flags via DefinePlugin / Vite `define`
```
The bundler replaces `process.env.NODE_ENV` with `"production"`, giving `if ("production" !== "production")` → `if (false)`, and the minifier deletes the block. That's how React strips dev warnings.

```js
// vite.config.js
export default { define: { __FEATURE_NEW_CHECKOUT__: JSON.stringify(false) } };
```

### b. Minifier DCE (Terser / esbuild / SWC)
Removes unreachable code after `return`, unused local variables, `if (false)` blocks, and can drop `console.*` and `debugger`:
```js
// Terser
terserOptions: { compress: { drop_console: true, drop_debugger: true, pure_funcs: ["console.info"] } }
// esbuild / Vite
esbuild: { drop: ["console", "debugger"] }
```

### c. Static analysis tools (find dead code in the **source** repo)
Tree shaking removes unused code from the **bundle**. These tools find it in the **source** so you can delete it:

| Tool | Finds |
|---|---|
| **ESLint** `no-unused-vars`, `no-unreachable` | Unused variables, unreachable statements |
| **TypeScript** `noUnusedLocals`, `noUnusedParameters` | Unused locals/params |
| **Knip** ⭐ | Unused **files, exports, dependencies, devDependencies** across the project |
| **ts-prune / ts-unused-exports** | Unused exports |
| **depcheck** | Unused/missing npm dependencies |
| **Chrome DevTools → Coverage tab** | JS/CSS bytes **loaded but not executed** on a page at runtime |

```bash
npx knip          # reports unused files, exports, deps
npx depcheck
```

### d. Unused CSS
- **PurgeCSS** / Tailwind's content scanning removes classes not found in templates.
- CSS Modules / CSS-in-JS: styles are tied to components, so deleting a component deletes its CSS.

### e. Remove dead feature flags & legacy code
Old flags that are always `true` leave a dead `else` branch. Clean them regularly (tickets, flag expiry dates).

### f. Dependency hygiene
- Replace heavy libs: `moment` (≈70KB + locales) → `date-fns` / `dayjs`, `lodash` → `lodash-es` or native methods.
- Check the cost before installing: **bundlephobia.com**.
- Use `import-cost` VS Code extension.

---

## 5. Related Bundle Optimisations

| Technique | What |
|---|---|
| **Code splitting** | Dynamic `import()` → separate chunks loaded on demand (see [06](06-Lazy-Loading-Performance.md)) |
| **Vendor splitting** | Put `node_modules` in their own chunk → cached longer, since app code changes more often |
| **Scope hoisting** (module concatenation) | Merge modules into one scope → smaller, faster code |
| **Content hashing** | `main.[contenthash].js` → long-term caching; only changed files are re-downloaded |
| **Compression** | gzip / **Brotli** (~15–20% smaller than gzip) on the server/CDN |
| **Modern builds** | Target modern browsers (`build.target: "es2020"`), so fewer polyfills and smaller output. Optionally differential serving. |
| **Polyfills on demand** | `core-js` with `useBuiltIns: "usage"` → only the polyfills you actually need |
| **Image optimisation** | WebP/AVIF, responsive sizes, SVG sprites |
| **Externals / CDN** | Load big libs from a CDN (less common now) |

```js
// webpack: split vendors
optimization: {
  splitChunks: {
    chunks: "all",
    cacheGroups: { vendor: { test: /[\\/]node_modules[\\/]/, name: "vendors" } },
  },
  runtimeChunk: "single",
}

// vite: manual chunks
build: { rollupOptions: { output: { manualChunks: { react: ["react", "react-dom"], charts: ["recharts"] } } } }
```

### Analysing the bundle (always mention you measure)
```bash
npx webpack-bundle-analyzer dist/stats.json     # treemap of what's inside
npx vite-bundle-visualizer                       # Vite
npx source-map-explorer dist/assets/*.js
```
Set a **performance budget** (e.g. initial JS < 170KB gzipped) and fail CI if exceeded (`size-limit`, Lighthouse CI, webpack `performance.maxAssetSize`).

---

## 6. Real-World Story Template (for "how did you reduce bundle size?")

> "Our initial bundle was ~1.2MB. I ran webpack-bundle-analyzer and found three problems: the full `lodash` and `moment` with every locale, and the chart library loaded on every page. I switched to `lodash-es` named imports and `dayjs`, set `sideEffects` in our internal UI package so its unused components got tree-shaken, and lazy-loaded the dashboard route and the chart component. I also ran Knip to delete unused files and exports. The initial JS dropped to ~400KB and LCP improved by about 1.2 seconds. Then we added a size-limit check in CI to stop it creeping back."

(Adapt the numbers to your own project.)

---

## 🎤 Interview Questions
1. What is tree shaking? How does it work?
2. Why does tree shaking need ES modules? Why can't CommonJS be shaken?
3. Tree shaking vs dead code elimination?
4. What is the `sideEffects` field? What breaks if you set it wrong?
5. Why might tree shaking not work in your project? → CJS transpilation, side-effectful modules, `import *` with dynamic access, default-export objects, barrel files, dev mode.
6. How do you remove dev-only code from production? → `process.env.NODE_ENV` + DefinePlugin + minifier.
7. How do you find unused code in a codebase? → ESLint, TS, Knip, Coverage tab.
8. How would you reduce bundle size? → analyse → replace/remove deps → tree shake → code split → compress → budget.
9. What is `/*#__PURE__*/`?
10. What's vendor chunk splitting and why does it help caching?

## ⚠️ Traps
- Tree shaking only works in **production builds**. Dev bundles include everything.
- `import "lib"` (side-effect import) is **never** shaken, by design.
- Barrel files can silently pull in large modules.
- Dynamic property access (`obj[key]`) on an imported namespace forces the bundler to keep everything.
- CSS lost in prod after `"sideEffects": false` → whitelist `*.css`.
