

// The useDebounce gets a value to be debounced and the delat
// the value is saved as the initial value of the debounced state
// useEffect is used to add a timeout for setting the value to the debounced state
// in the return the clen up function is the cleartimeout and the deoendancy arrau contains the value and the delay
// then outside return the debounced value and then outside export the use debounce function

function useDebounce(value, delay) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => { setDebouncedValue(value), delay });
        return () => { clearTimeout(timer) }
    }, [value, delay])
    return debouncedValue;
}
export default useDebounce