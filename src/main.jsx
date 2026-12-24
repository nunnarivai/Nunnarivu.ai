import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import '../styles.css'
import '../blog.css'
import './styles/app.css'
import { loadNewSite } from './new-site/loader'

const root = document.getElementById('root')

const mount = () =>
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )

// Pre-rendered main-site pages: load the page code first, then swap it in.
if (root.dataset.prerendered === 'main') loadNewSite().then(mount, mount)
else mount()
