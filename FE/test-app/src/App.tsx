import './App.css'
import CounterComponent from "./components/CounterComponent"
import SearchFilter from "./components/SearchFilter"
import { Provider } from 'react-redux'
import { store } from './redux-toolkit/store'
function App() {

  return (
    <>
      <Provider store={store}>
        <CounterComponent />
        <SearchFilter />
      </Provider>
    </>
  )
}
export default App
