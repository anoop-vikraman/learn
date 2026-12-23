//here the function receives the value and the interval and a state is created for the throttle value
//create a ref for storing the last updated value so that it does not change on rerender(the value it should have should be the Date.now())
//create the useEffect and save Date.now() to now. calculate the time elapsed: now-the current value in the ref
//if the time elapsed is greater that the interval then the ref should be updated to now and the throttle state should be set as value
//othervise in else create a setTimeout that updates the current to now when the time has passed the interval-timeElapsed mark
// now clear the timpou on return 
//outside the use effect return the throttledValue then outside that return the useTrottle

import { useActionState } from "react";

function useThrottle(value, interval) {
    const [throttledValue, setThrottledValue] = useEffect(value);
    const lastUpdated = useRef(Date.now());

    useEffect(() => {
        const now = Date.now();
        const timeDifference = lastUpdated - now
        if (timeDifference >= interval) {
            lastUpdated.current = now;
            setThrottledValue(value)
        }
        else {
            const timer = setTimeout(() => {
                lastUpdated.current = Date.now();
                setThrottledValue(value);
            }, interval - timeDifference)
            return () => clearTimeout(timer);
        }
    }, [value, interval]);
    return throttledValue;
}
export default useThrottle;