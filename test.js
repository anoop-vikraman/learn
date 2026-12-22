// Run with: node test.js

// ======================================================
// 1. map polyfill
// ======================================================
Array.prototype.myMap = function (callback) {
  const result = [];
  for (let i = 0; i < this.length; i++) {
    result.push(callback(this[i], i, this)); // (value, index, array)
  }
  return result;
};

console.log("--- myMap ---");
console.log([1, 2, 3].myMap((n) => n * 2)); // [2, 4, 6]

// ======================================================
// 2. call, apply, bind (usage)
// ======================================================
const person = { name: "Anoop" };

function greet(city, country) {
  return `Hi, I am ${this.name} from ${city}, ${country}`;
}

console.log("--- call / apply / bind ---");
// call: args one by one, runs immediately
console.log(greet.call(person, "Kochi", "India"));
// Output: Hi, I am Anoop from Kochi, India

// apply: args as an array, runs immediately
console.log(greet.apply(person, ["Kochi", "India"]));
// Output: Hi, I am Anoop from Kochi, India

// bind: returns a NEW function (does not run yet); "Kochi" is preset
const boundGreet = greet.bind(person, "Kochi");
console.log(boundGreet("India"));
// Output: Hi, I am Anoop from Kochi, India

// Without call/apply/bind, `this` is lost:
// greet("Kochi", "India")  → TypeError in strict mode / "Hi, I am undefined from Kochi, India" otherwise

// ======================================================
// 3. call, apply, bind polyfills
// ======================================================
Function.prototype.myCall = function (context, ...args) {
  context = context || globalThis;
  const fnKey = Symbol();   // unique key so we don't overwrite anything
  context[fnKey] = this;    // `this` is the function: make it a method of context
  const result = context[fnKey](...args); // calling it as a method sets `this` = context
  delete context[fnKey];
  return result;
};

Function.prototype.myApply = function (context, args = []) {
  return this.myCall(context, ...args);
};

Function.prototype.myBind = function (context, ...presetArgs) {
  const fn = this;
  return function (...laterArgs) {
    return fn.myCall(context, ...presetArgs, ...laterArgs);
  };
};

console.log("--- myCall / myApply / myBind ---");
console.log(greet.myCall(person, "Kochi", "India"));
// Output: Hi, I am Anoop from Kochi, India

console.log(greet.myApply(person, ["Kochi", "India"]));
// Output: Hi, I am Anoop from Kochi, India

console.log(greet.myBind(person, "Kochi")("India"));
// Output: Hi, I am Anoop from Kochi, India

// ======================================================
// 4. useReducer
// ======================================================
// The reducer is a pure function: (state, action) => new state
function counterReducer(state, action) {
  switch (action.type) {
    case "increment":
      return { count: state.count + 1 };
    case "decrement":
      return { count: state.count - 1 };
    case "incrementBy":
      return { count: state.count + action.payload };
    case "reset":
      return { count: 0 };
    default:
      return state;
  }
}

// Plain JS demo of what React does on each dispatch
console.log("--- reducer demo ---");
let state = { count: 0 };
state = counterReducer(state, { type: "increment" });
state = counterReducer(state, { type: "incrementBy", payload: 5 });
state = counterReducer(state, { type: "decrement" });
console.log(state); // { count: 5 }

/*
  Using it in a React component:

  import { useReducer } from "react";

  function Counter() {
    const [state, dispatch] = useReducer(counterReducer, { count: 0 });

    return (
      <div>
        <h1>Count: {state.count}</h1>
        <button onClick={() => dispatch({ type: "increment" })}>+</button>
        <button onClick={() => dispatch({ type: "decrement" })}>-</button>
        <button onClick={() => dispatch({ type: "incrementBy", payload: 5 })}>+5</button>
        <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
      </div>
    );
  }

  useReducer vs useState: use useReducer when state has several related
  values or many ways to change, so all update logic lives in one place.
*/
