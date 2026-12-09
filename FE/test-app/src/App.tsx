import './App.css'
import CounterComponent from "./components/CounterComponent"
import { Provider } from 'react-redux'
import { store } from './redux-toolkit/store'
function App() {

  return (
    <>
      <Provider store={store}>
        <CounterComponent />
      </Provider>
    </>
  )
}
export default App
