import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

async function start() {
  // Development only: ?demo=<name> loads a sample session (see src/dev/demoSessions.ts).
  const params = new URLSearchParams(location.search)
  const demo = import.meta.env.DEV ? params.get('demo') : null
  let initialStep = 0
  if (demo) {
    localStorage.setItem('yield-research-layout', params.get('layout') === 'focus' ? 'focus' : 'full')
    const { demoSession } = await import('./dev/demoSessions')
    const { setupStep, ...session } = { setupStep: 0, ...demoSession(demo) }
    localStorage.setItem('yield-research-session-v1', JSON.stringify(session))
    initialStep = setupStep
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App initialSetupStep={initialStep} />
    </StrictMode>,
  )
}

void start()
