import { createSlice } from "@reduxjs/toolkit";

const testSlice = createSlice({
    name: "test",
    initialState: { value: 0 },
    reducers: {
        increment: (state) => { state.value += 1 },
        decrement: (state) => { state.value -= 1 },
        resetCounter: (state) => { state.value = 0 }
    }
})

export const { increment, decrement } = testSlice.actions
export default testSlice.reducer