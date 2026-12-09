import { delay, put, takeLatest } from 'redux-saga/effects';
import { incrementAsyncRequest, incrementAsyncSuccess } from './counterSlice';

function* handleIncrementAsync(action) {
    yield delay(1000);
    yield put(incrementAsyncSuccess(action.payload));
}

export function* counterSaga() {
    yield takeLatest(incrementAsyncRequest.type, handleIncrementAsync);
}

