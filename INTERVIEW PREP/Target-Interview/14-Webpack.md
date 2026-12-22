# 14 · Webpack: Concepts, Config & Interview Questions

## 1. What & Why

**Webpack** is a **static module bundler**. It starts from one or more **entry points**, builds a **dependency graph** of every module your app imports (JS, TS, CSS, images, fonts), and outputs optimised **bundles** for the browser.

**Why bundle at all?**
- Browsers historically couldn't handle hundreds of module requests efficiently.
- Transpile modern JS/TS/JSX → browser-compatible JS (via loaders like Babel/SWC).
- Process non-JS assets (CSS, images) as modules.
- Optimise: minify, tree-shake, split code, hash filenames for caching.
- Dev experience: dev server, Hot Module Replacement (HMR), source maps.

> CRA (Create React App) used Webpack under the hood. Next.js used Webpack before moving to Turbopack.

---

## 2. Core Concepts (the 6 you must know)

| Concept | What it is |
|---|---|
| **Entry** | Where Webpack starts building the graph (`src/index.js`). Can have several. |
| **Output** | Where and how bundles are written (`dist/`, `[name].[contenthash].js`). |
| **Loaders** | **Transform individual files** so Webpack can understand them: `babel-loader` (JSX/ES6+), `ts-loader`, `css-loader`, `style-loader`, `sass-loader`, asset modules. |
| **Plugins** | **Hook into the whole build lifecycle** for broader tasks: `HtmlWebpackPlugin`, `MiniCssExtractPlugin`, `DefinePlugin`, `BundleAnalyzerPlugin`, `ModuleFederationPlugin`. |
| **Mode** | `development` (fast builds, readable output, no minification) vs `production` (minify, tree-shake, optimise). |
| **Module / Chunk / Bundle** | Module = one file. Chunk = a group of modules Webpack decides to output together. Bundle = the final emitted file(s). |

### Loader vs Plugin (most asked Webpack question)
> **Loaders work at the file level**: "when you see a `.scss` file, run it through these transformers before adding it to the graph". **Plugins work at the build level**: they tap into compiler hooks to do things like generate HTML, extract CSS, inject env variables, or analyse the bundle.

### Loader order
Loaders in `use: []` run **right to left (bottom to top)**:
```js
{ test: /\.scss$/, use: ["style-loader", "css-loader", "sass-loader"] }
// sass-loader (SCSS → CSS) → css-loader (resolves @import/url(), CSS → JS module) → style-loader (injects a <style> tag)
```

---

## 3. A Complete React + TypeScript Config

```js
// webpack.config.js
const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const { DefinePlugin } = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    mode: isProd ? "production" : "development",

    entry: "./src/index.tsx",

    output: {
      path: path.resolve(__dirname, "dist"),
      filename: isProd ? "js/[name].[contenthash:8].js" : "js/[name].js",
      chunkFilename: isProd ? "js/[name].[contenthash:8].chunk.js" : "js/[name].chunk.js",
      publicPath: "/",            // needed for client-side routing + lazy chunks
      clean: true,                // empty dist/ before each build
    },

    resolve: {
      extensions: [".tsx", ".ts", ".jsx", ".js"],
      alias: { "@": path.resolve(__dirname, "src") },   // import Button from "@/shared/Button"
    },

    module: {
      rules: [
        {
          test: /\.[jt]sx?$/,
          exclude: /node_modules/,
          use: "babel-loader",     // presets: env, react, typescript (or swc-loader / esbuild-loader for speed)
        },
        {
          test: /\.module\.s?css$/,          // CSS Modules
          use: [
            isProd ? MiniCssExtractPlugin.loader : "style-loader",
            { loader: "css-loader", options: { modules: { localIdentName: "[name]__[local]--[hash:base64:5]" } } },
            "sass-loader",
          ],
        },
        {
          test: /\.s?css$/,
          exclude: /\.module\.s?css$/,
          use: [isProd ? MiniCssExtractPlugin.loader : "style-loader", "css-loader", "postcss-loader", "sass-loader"],
        },
        {
          test: /\.(png|jpe?g|gif|webp|avif)$/i,
          type: "asset",                     // inline as base64 if < 8KB, otherwise emit a file
          parser: { dataUrlCondition: { maxSize: 8 * 1024 } },
        },
        { test: /\.svg$/i, issuer: /\.[jt]sx?$/, use: ["@svgr/webpack"] },   // import SVG as a React component
        { test: /\.(woff2?|ttf|eot)$/i, type: "asset/resource" },
      ],
    },

    plugins: [
      new HtmlWebpackPlugin({ template: "public/index.html" }),    // injects <script> tags with hashed names
      isProd && new MiniCssExtractPlugin({ filename: "css/[name].[contenthash:8].css" }),
      new DefinePlugin({
        "process.env.NODE_ENV": JSON.stringify(isProd ? "production" : "development"),
        "process.env.API_URL": JSON.stringify(process.env.API_URL),
      }),
      env.analyze && new BundleAnalyzerPlugin(),
    ].filter(Boolean),

    optimization: {
      minimize: isProd,
      minimizer: [new TerserPlugin({ terserOptions: { compress: { drop_console: true } } }), new CssMinimizerPlugin()],
      splitChunks: {
        chunks: "all",
        cacheGroups: {
          react: { test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/, name: "react", priority: 20 },
          vendors: { test: /[\\/]node_modules[\\/]/, name: "vendors", priority: 10 },
        },
      },
      runtimeChunk: "single",      // separate the runtime so vendor hashes stay stable
    },

    devtool: isProd ? "source-map" : "eval-cheap-module-source-map",

    devServer: {
      port: 3000,
      hot: true,                   // HMR
      historyApiFallback: true,    // SPA routing: serve index.html for unknown routes
      open: true,
      proxy: [{ context: ["/api"], target: "http://localhost:8080", changeOrigin: true }],   // avoid CORS in dev
    },

    performance: { hints: isProd ? "warning" : false, maxEntrypointSize: 300_000, maxAssetSize: 300_000 },
  };
};
```
```json
// package.json scripts
"scripts": {
  "start": "webpack serve --mode development",
  "build": "webpack --mode production",
  "analyze": "webpack --mode production --env analyze"
}
```

---

## 4. How Webpack Works Internally (build process)

```
1. Initialise   → read config, create the Compiler, apply plugins
2. Compile      → start at the entry
3. Make         → for each module: run loaders → parse into an AST (acorn) → find import/require
                  → recursively resolve and process dependencies → DEPENDENCY GRAPH
4. Seal         → group modules into chunks (entry chunks, async chunks from import(), splitChunks)
                  → optimise: tree shaking (usedExports), scope hoisting, minification
5. Emit         → write the assets to output.path
```
- **Compiler**: the main engine. One per build, and it exposes lifecycle hooks (`run`, `compile`, `emit`, `done`).
- **Compilation**: one build pass over the graph (a new one is created on every rebuild in watch mode).
- **Tapable**: the hook library that plugins use (`compiler.hooks.emit.tap(...)`).
- The **runtime** (`__webpack_require__`) is a small piece of code in the bundle that loads and caches modules and fetches async chunks via JSONP-style `<script>` injection.

### Writing a simple custom plugin (sometimes asked)
```js
class BuildTimePlugin {
  apply(compiler) {
    compiler.hooks.done.tap("BuildTimePlugin", (stats) => {
      console.log(`Build took ${stats.endTime - stats.startTime}ms`);
    });
  }
}
```

### Writing a simple custom loader
```js
// loaders/strip-console-loader.js: a loader is just a function source → source
module.exports = function (source) {
  return source.replace(/console\.log\(.*?\);?/g, "");
};
```

---

## 5. Key Features in Depth

### a. Code Splitting (3 ways)
1. **Multiple entry points**: `entry: { main: "./src/index.js", admin: "./src/admin.js" }`.
2. **Dynamic imports**: `import("./Dashboard")` → an automatic async chunk (how `React.lazy` works).
3. **`SplitChunksPlugin`** (`optimization.splitChunks`): pulls shared/vendor code into separate chunks.

```js
// Name chunks + prefetch/preload via magic comments
const Settings = lazy(() => import(/* webpackChunkName: "settings" */ /* webpackPrefetch: true */ "./Settings"));
```
- `webpackPrefetch`: download in browser idle time (likely needed later).
- `webpackPreload`: download in parallel with the parent chunk (needed now).

### b. Caching with hashes
| Placeholder | Changes when |
|---|---|
| `[hash]` / `[fullhash]` | **anything** in the build changes |
| `[chunkhash]` | that chunk's content changes |
| `[contenthash]` | **that file's content** changes ← **best for long-term caching** |

Pair with `runtimeChunk: "single"` + `moduleIds: "deterministic"` (default in prod) so unchanged vendor files keep the same hash across deploys. Then serve them with `Cache-Control: max-age=31536000, immutable` and `index.html` with `no-cache`.

### c. Tree Shaking
Production mode + ES modules + `sideEffects` in package.json → unused exports are dropped. → Full detail in [13-Tree-Shaking](13-Tree-Shaking-Dead-Code-Bundling.md).

### d. Hot Module Replacement (HMR)
Swaps changed modules in the running app **without a full reload**, keeping state. The dev server pushes updates over a WebSocket. React uses **React Refresh** (`@pmmmwh/react-refresh-webpack-plugin`) to preserve component state.

### e. Source Maps (`devtool`)
Map bundled/minified code back to the original source for debugging.
| Value | Use |
|---|---|
| `eval-cheap-module-source-map` | Dev: fast rebuilds, good-enough mapping |
| `source-map` | Prod: full, separate `.map` files (upload to Sentry, don't serve publicly if the code is sensitive) |
| `hidden-source-map` | Prod: generates maps but doesn't add the reference comment |
| `false` | No source maps |

### f. Environment Variables
```js
new DefinePlugin({ "process.env.API_URL": JSON.stringify(process.env.API_URL) })
// DefinePlugin does TEXT REPLACEMENT at build time → must JSON.stringify strings
// Also: dotenv-webpack, EnvironmentPlugin(["API_URL"])
```
⚠️ Anything injected ends up **in the client bundle**, so never put secrets there.
Multi-environment builds: `webpack --mode production --env target=staging` → load `.env.staging` in the config (relevant to your Keycloak multi-env setup).

### g. Asset Modules (Webpack 5, replaces file-loader/url-loader/raw-loader)
| Type | Behaviour |
|---|---|
| `asset/resource` | Emits a separate file, returns its URL |
| `asset/inline` | Inlines as a base64 data URI |
| `asset/source` | Imports the raw text |
| `asset` | Auto: inline if smaller than `maxSize`, otherwise a resource |

### h. Module Federation (Webpack 5)
Load code from **another independently deployed build at runtime**. This is the basis of micro-frontends. → [12-Micro-Frontends](12-Micro-Frontends-Monorepo-Architecture.md#webpack-module-federation-most-asked)

### i. Persistent Caching (Webpack 5)
```js
cache: { type: "filesystem" }   // caches build results to disk → much faster rebuilds and CI builds
```

---

## 6. Webpack 4 → 5: What Changed
- **Module Federation** (new)
- **Persistent filesystem caching**
- **Asset modules** replace file-loader/url-loader/raw-loader
- **No automatic Node.js polyfills** (`crypto`, `buffer`, `path`): add `resolve.fallback` manually if needed. A common migration error.
- Better tree shaking (nested and inner-module), deterministic chunk/module IDs by default
- `output.clean` replaces `clean-webpack-plugin`

---

## 7. Optimising Webpack Builds

### Build speed (developer experience)
| Technique | Effect |
|---|---|
| `cache: { type: "filesystem" }` | Reuse work between builds |
| Faster transpilers: `swc-loader` / `esbuild-loader` instead of `babel-loader` | 5–20× faster transforms |
| `exclude: /node_modules/` / `include: path.resolve("src")` on loaders | Fewer files processed |
| `fork-ts-checker-webpack-plugin` + `transpileOnly` | Type-check in a separate process |
| Cheaper `devtool` in dev | Faster rebuilds |
| `thread-loader` | Parallelise expensive loaders |
| Fewer `resolve.extensions`, explicit aliases | Faster module resolution |
| Measure: `speed-measure-webpack-plugin`, `--profile --json > stats.json` | Find the slow loaders/plugins |
| Switch to **Rspack** (Rust, Webpack-compatible API) | Huge speedup with minimal config change |

### Output size (user experience)
Production mode, tree shaking, `splitChunks`, dynamic imports, `contenthash`, Terser + CssMinimizer, `drop_console`, compression (`compression-webpack-plugin` for gzip/Brotli, or let the CDN do it), replacing heavy libraries, `BundleAnalyzerPlugin`, performance budgets. → [13](13-Tree-Shaking-Dead-Code-Bundling.md)

---

## 8. Webpack vs Vite vs Others

| | **Webpack** | **Vite** | **Rspack** | **esbuild** | **Turbopack** |
|---|---|---|---|---|---|
| Dev server | Bundles the whole app first | **Native ESM**: serves files on demand; esbuild pre-bundles deps | Bundles (very fast, Rust) | Basic | Incremental (Rust) |
| Dev start / HMR | Slower as the app grows | ⚡ Near-instant | ⚡ Fast | ⚡ | ⚡ |
| Prod build | Webpack itself | Rollup (Rolldown in newer versions) | Rspack | esbuild | Next.js |
| Config | Verbose, very flexible | Minimal, sensible defaults | Webpack-compatible | Minimal | Next.js-managed |
| Ecosystem | Huge, mature (loaders/plugins) | Large (Rollup plugins) | Mostly Webpack-compatible | Smaller | Next.js only |
| Module Federation | ✅ native | via plugin | ✅ native | ❌ | ❌ |
| Best for | Large legacy/enterprise apps, complex custom builds, MFE | New SPAs and libraries | Speeding up existing Webpack apps | Library builds, a tool inside others | Next.js apps |

**Why is Vite faster in dev?**
> Webpack bundles the entire dependency graph before serving anything, so startup time grows with app size. Vite serves source files as native ES modules and only transforms what the browser requests, and it pre-bundles `node_modules` once with esbuild. HMR only invalidates the changed module chain, so it stays fast regardless of app size.

**When would you still pick Webpack?**
> An existing large Webpack codebase, Module Federation micro-frontends, specific loaders/plugins with no Vite equivalent, or fine-grained control over chunking. If build speed hurts, Rspack is a near drop-in upgrade.

---

## 9. Common Webpack Errors & Fixes

| Error | Cause → Fix |
|---|---|
| `Module not found: Can't resolve './X'` | Wrong path/extension → check `resolve.extensions`, aliases, case sensitivity (Linux CI!) |
| `You may need an appropriate loader to handle this file type` | No rule for that extension → add the loader |
| `BREAKING CHANGE: webpack < 5 used to include polyfills for node.js core modules` | Webpack 5 removed Node polyfills → `resolve.fallback: { crypto: require.resolve("crypto-browserify") }` or replace the library |
| Blank page / 404 on refresh in an SPA | `historyApiFallback: true` in dev; server rewrite to `index.html` in prod |
| Lazy chunks 404 on nested routes | `output.publicPath: "/"` |
| `process is not defined` | Webpack 5 doesn't polyfill `process` → `DefinePlugin` / `ProvidePlugin({ process: "process/browser" })` |
| Two copies of React → "Invalid hook call" | Duplicate React from linked packages/MFEs → `resolve.alias.react`, MF `singleton: true` |
| Huge bundle | Run the analyzer → split, lazy-load, replace heavy deps |
| Old JS served after deploy | Missing `contenthash` or `index.html` cached → hash filenames, `no-cache` on HTML |

---

## 🎤 Interview Questions

1. What is Webpack and why do we need a bundler?
2. Explain entry, output, loaders, plugins and mode.
3. **Loader vs plugin?**
4. In what order do loaders run? (right to left)
5. How does Webpack build the dependency graph?
6. How do you implement code splitting in Webpack? (entries, dynamic `import()`, `splitChunks`)
7. `[hash]` vs `[chunkhash]` vs `[contenthash]`? How do you set up long-term caching?
8. What is HMR and how does it work?
9. What is tree shaking and what does it need? (ESM, production mode, `sideEffects`)
10. How do you handle environment variables? Why `JSON.stringify` in DefinePlugin?
11. What's the difference between `style-loader` and `MiniCssExtractPlugin`? (inject `<style>` via JS in dev vs extract `.css` files in prod: parallel loading, cacheable, no FOUC)
12. Which source map would you use in dev vs prod?
13. How would you speed up a slow Webpack build?
14. How would you reduce the bundle size?
15. What's new in Webpack 5? What broke when migrating?
16. What is Module Federation?
17. **Webpack vs Vite: why is Vite faster?** When would you still choose Webpack?
18. What does `publicPath` do?
19. What is `__webpack_require__`? How are async chunks loaded at runtime?
20. Have you written a custom loader or plugin?

### Resume-linked questions (Webpack is in your skills)
- "Did you configure Webpack yourself, or use it through CRA/a framework?" → be honest about what you touched (aliases, env configs, proxy, loaders, splitChunks).
- "How did you handle multi-environment builds?" → env files + DefinePlugin / `--env`, or runtime `config.json`.
- "Did you migrate anything from Webpack to Vite? Why? What broke?" → `process.env` → `import.meta.env.VITE_*`, `require` → `import`, `index.html` moves to the root, SVG imports need `vite-plugin-svgr`, CommonJS dependencies.
