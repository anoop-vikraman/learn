import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    value: 0,
    loading: false,
};

const counterSlice = createSlice({
    name: 'counter',
    initialState,
    reducers: {
        increment: (state) => {
            state.value += 1;
        },
        decrement: (state) => {
            state.value -= 1;
        },
        incrementByAmount: (state, action) => {
            state.value += action.payload;
        },
        incrementAsyncRequest: {
            reducer: (state) => {
                state.loading = true;
            },
            prepare: (amount) => ({ payload: amount }),
        },
        incrementAsyncSuccess: (state, action) => {
            state.value += action.payload;
            state.loading = false;
        },
    },
});

export const {
    increment,
    decrement,
    incrementByAmount,
    incrementAsyncRequest,
    incrementAsyncSuccess,
} = counterSlice.actions;

export default counterSlice.reducer;
