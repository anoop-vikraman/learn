// DEBOUNCE:
//The function and delay is passed to the function
//within debounce we have a private variable timer(due to closure)
//we return the wrapper function which receives the args
//within the function the previous timer is cleared and the timer receives the setTImeout with the function is applied with this and args
//since it is an arrow function it gets the this from the wrapper functhion which inturn gets it from the calling object


function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer)
        timer = setTimeout(() => fn.apply(this, args), delay)
    }
}
const debouncedFunction = debounce(() => console.log("hello"), 4000)
debouncedFunction()

//THROTTLE
//here the throttle function receives the function and the interval
//we keep track of the last called time in a private variable called last (due to closure)
//then the wrapper function is returned within which the args are passes and first the current time is takenas now
// the now-last is taken(time after last call) and if it is greater than the interval only the function is called and last is updated to now
// herer also we pass this and args and since here there is no function required like in set timeout we dont need an arrow function

function throttle(fn, interval) {
    let last = 0;
    return function (...args) {
        const now = Date.now();
        if (now - last >= interval) {
            fn.apply(this, args);
            last = now
        }
    }
}

// 1. Wrap a function so it runs at most once every 2000ms (2 seconds)
const onScroll = throttle((position) => {
    console.log("Scroll position recorded:", position);
}, 2000);

// 2. Simulate firing the event every 500ms
let scrollY = 0;
const spammer = setInterval(() => {
    scrollY += 100;
    console.log("Event fired at:", scrollY);
    onScroll(scrollY);
}, 500);

// Stop simulation after 5 seconds
setTimeout(() => clearInterval(spammer), 5000);




