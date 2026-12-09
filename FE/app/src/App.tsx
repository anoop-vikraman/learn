import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { DocPage } from './pages/DocPage'
import { FolderPage } from './pages/FolderPage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { Provider } from 'react-redux'
import { store } from './redux-toolkit/store'

export default function App() {
  return (
    <BrowserRouter>
      <Provider store={store}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path=":folder" element={<FolderPage />} />
            <Route path=":folder/:doc" element={<DocPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Provider>
    </BrowserRouter>
  )
}
