import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { ensureLatestBuild } from './lib/ensureLatestBuild'

ensureLatestBuild()

createRoot(document.getElementById("root")!).render(<App />);
