# 💼 LinkedIn FE — Interview Question Set

Answers to a frontend interview question set (JavaScript + React.js) circulated on LinkedIn.
Each answer follows the same shape: **one-line answer → syntax/code → use cases → traps → likely follow-ups**.

## Files

| # | File | Covers |
|---|------|--------|
| 01 | [JavaScript Questions](01-JavaScript-Questions.md) | Shallow vs deep copy, debounce vs throttle, prototypes, single immutable property, `forEach` vs `filter`, Promises vs async/await, the event loop, currying, generators |
| 02 | [JavaScript Output Questions](02-JS-Output-Questions.md) | 52 predict-the-output snippets across hoisting/TDZ, coercion, `this`, event-loop ordering, closures, objects, arrays, prototypes, Promises and destructuring — **every output verified by running it** |
| 03 | [React.js Questions](03-React-Questions.md) | Custom hooks, API integration with loading via a reusable hook, state vs props, the Virtual DOM, image optimization, preventing code duplication, deployment pipeline issues, the SIT environment |
| 04 | [React Output Questions](04-React-Output-Questions.md) | 40 predict-the-behaviour snippets on batching, stale closures, `useEffect` deps and cleanup, keys and identity, `memo`/`useMemo`/`useCallback`, Context, StrictMode, refs and forms |

---

## The original question set

### 🔹 JavaScript

| # | Question | → |
|---|----------|---|
| 1 | Explain Shallow Copy vs Deep Copy with syntax and examples | [01 §1](01-JavaScript-Questions.md#1-shallow-copy-vs-deep-copy) |
| 2 | Debouncing vs Throttling – explain with implementation | [01 §2](01-JavaScript-Questions.md#2-debouncing-vs-throttling) |
| 3 | What is a Prototype in JavaScript? Explain with an example | [01 §3](01-JavaScript-Questions.md#3-what-is-a-prototype-in-javascript) |
| 4 | How can you make only a specific property of an object immutable while keeping the rest mutable? | [01 §4](01-JavaScript-Questions.md#4-making-one-property-immutable-while-the-rest-stays-mutable) |
| 5 | `forEach()` vs `filter()` – differences, use cases, performance | [01 §5](01-JavaScript-Questions.md#5-foreach-vs-filter) |
| 6 | Promises vs Async/Await – if we prefer Async/Await, what do Promises still offer? | [01 §6](01-JavaScript-Questions.md#6-promises-vs-asyncawait--what-do-promises-still-offer) |
| 7 | Explain the Event Loop and JavaScript's execution mechanism | [01 §7](01-JavaScript-Questions.md#7-the-event-loop--javascripts-execution-mechanism) |
| 8 | What is Function Currying? | [01 §8](01-JavaScript-Questions.md#8-function-currying) |
| 9 | What are Generator Functions? | [01 §9](01-JavaScript-Questions.md#9-generator-functions) |
| 10 | Several output-based JavaScript questions | [02](02-JS-Output-Questions.md) |

### 🔹 React.js

| # | Question | → |
|---|----------|---|
| 1 | What are Custom Hooks? Write one with proper syntax | [03 §1](03-React-Questions.md#1-what-are-custom-hooks) |
| 2 | Implement API integration with loading using a Custom Hook, reused in two components | [03 §2](03-React-Questions.md#2-api-integration-with-loading-via-a-custom-hook-reused-in-two-components) |
| 3 | Difference between State and Props | [03 §3](03-React-Questions.md#3-state-vs-props) |
| 4 | What is the Virtual DOM? | [03 §4](03-React-Questions.md#4-what-is-the-virtual-dom) |
| 5 | How do you optimize images in a React application? | [03 §5](03-React-Questions.md#5-how-do-you-optimize-images-in-a-react-application) |
| 6 | How do you prevent code duplication in a React project? | [03 §6](03-React-Questions.md#6-how-do-you-prevent-code-duplication-in-a-react-project) |
| 7 | How do you minimize pipeline issues during deployment? | [03 §7](03-React-Questions.md#7-how-do-you-minimize-pipeline-issues-during-deployment) |
| 8 | What is the purpose of a SIT environment? | [03 §8](03-React-Questions.md#8-what-is-the-purpose-of-a-sit-environment) |
| 9 | Several output-based React questions | [04](04-React-Output-Questions.md) |

---

## How to use this folder

**3 days out** — read 01 and 03 straight through. Don't memorise; make sure every *"why"* lands.

**2 days out** — close the files and write these from memory, with no autocomplete:
`debounce`, `throttle`, `deepClone`, `curry`, `useFetch`, `useDebounce`, `usePrevious`. If you can't type `useFetch` with `AbortController` cleanup from scratch, you don't know it yet.

**1 day out** — the output questions (02 and 04). Cover the answer, commit to a prediction *out loud*, then check. Note every one you get wrong and re-do only those.

**Morning of** — the quick revision table at the bottom of each file.

## How to answer these in the room

1. **One-line answer first.** Don't build up to it — the interviewer needs to know you know.
2. **Then the mechanism.** *Why* is it that way: references vs values, closures, call order, reference equality.
3. **Then code.** Short, correct, and typed without hesitating.
4. **Then the trap.** "The thing people get wrong here is…" — this is what makes you sound experienced rather than revised.
5. **For output questions, name the category before the answer.** "This is a stale-closure question" beats a lucky `0`.
6. **Say what you'd actually do in production.** Hand-rolled `useFetch` → "but I'd use TanStack Query". Hand-rolled debounce → "or lodash". Knowing the real tool matters as much as knowing the implementation.

## Verification note

Every snippet in [02-JS-Output-Questions.md](02-JS-Output-Questions.md) was executed under Node (ESM) and the documented outputs match. Where browser and Node differ — `this` inside a `setTimeout` callback, `window.name`, `setImmediate` — both are noted. React behaviour in [04](04-React-Output-Questions.md) is described from the documented semantics of React 18, with development-only `StrictMode` behaviour flagged as such.

## Related material in this repo

- [FE/01-JavaScript](../FE/01-JavaScript/) and [FE/02-React](../FE/02-React/) — the full topic-by-topic notes
- [Target-Interview](../Target-Interview/README.md) — the focused interview pack (event loop, coding questions, system design, rapid-fire revision)
