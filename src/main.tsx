import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './styles/tokens.css'
import './styles/hd-bundle.css'
import './styles/skeleton.css'
import './styles/approval-states.css'
import './styles/gap-capacity.css'
import './styles/gap-goal.css'
import './styles/gap-workflow.css'
import './styles/workflow-questions.css'
import './styles/engine-runtime.css'
import './styles/app.css'

const root = document.getElementById('root')
if (!root) {
  throw new Error('Missing #root element')
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
