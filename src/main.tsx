import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { initExperiments } from './lib/experiments'

initExperiments();

createRoot(document.getElementById("root")!).render(<App />);
