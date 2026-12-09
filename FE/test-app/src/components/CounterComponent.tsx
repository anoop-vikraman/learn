import { useSelector, useDispatch } from 'react-redux';
import {
    increment,
    decrement,
    incrementByAmount,
    incrementAsyncRequest,
} from '../redux-toolkit/counterSlice';

interface CounterRootState {
    counter: {
        value: number;
        loading: boolean;
    };
}

export default function CounterComponent() {
    const count = useSelector((state: CounterRootState) => state.counter.value);
    const loading = useSelector((state: CounterRootState) => state.counter.loading);
    const dispatch = useDispatch();

    return (
        <div>
            <h1>Count: {count}</h1>
            <button onClick={() => dispatch(increment())}>+</button>
            <button onClick={() => dispatch(decrement())}>-</button>
            <button onClick={() => dispatch(incrementByAmount(5))}>+5</button>
            <button
                onClick={() => dispatch(incrementAsyncRequest(5))}
                disabled={loading}
            >
                {loading ? 'Adding...' : '+5 Async (Saga)'}
            </button>
        </div>
    );
}
