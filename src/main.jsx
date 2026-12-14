import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import { IS_DEMO } from './lib/demo'
import './styles/index.css'
import App from './App.jsx'

// En demo se usa HashRouter: funciona en GitHub Pages / hosting estático sin rewrites.
const Router = IS_DEMO ? HashRouter : BrowserRouter

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
)
