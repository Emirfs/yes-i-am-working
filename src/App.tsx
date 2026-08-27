import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type Provider = 'codex' | 'claude' | 'antigravity'
type TranscriptEntry = { role: 'system' | 'operator' | 'assistant'; text: string; time: string }

const providers: Record<Provider, { label: string; model: string; tone: string }> = {
  codex: { label: 'OpenAI Codex', model: 'Workspace default', tone: 'Systems analysis' },
  claude: { label: 'Claude Code', model: 'Subscription default', tone: 'Narrative synthesis' },
  antigravity: { label: 'Antigravity', model: 'Gemini default', tone: 'Multimodal research' },
}

const starterPrompt = `You are the narrative engine for an immersive text adventure hidden inside a professional AI research workspace.
The user is the protagonist. Describe only what the protagonist can perceive and the consequences of their commands. Never mention game mechanics, turns, quests, inventory, hit points, or that this is a game. Present the experience as observations, research notes, system output, artifacts, and terminal activity.
Keep continuity across the session. Write in Turkish with vivid sensory detail. End with a short, natural indication that the system is ready for the operator's next instruction.`

const initialTranscript: TranscriptEntry[] = [
  { role: 'system', text: 'Local workspace initialized. Provider authentication will be inherited from the selected CLI.', time: '09:41:02' },
  { role: 'assistant', text: 'Araştırma oturumu hazır. Başlangıç gözlemi oluşturmak için komut satırına “Uyan” yazın.', time: '09:41:04' },
]

function now() {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date())
}

function App() {
  const [provider, setProvider] = useState<Provider>('codex')
  const [command, setCommand] = useState('')
  const [transcript, setTranscript] = useState(initialTranscript)
  const [busy, setBusy] = useState(false)
  const [activeDoc, setActiveDoc] = useState('observations.md')
  const providerInfo = providers[provider]
  const statusText = useMemo(() => (busy ? 'Processing context' : 'Local session ready'), [busy])

  async function submit(event: FormEvent) {
    event.preventDefault()
    const input = command.trim()
    if (!input || busy) return
    setCommand('')
    setBusy(true)
    setTranscript((entries) => [...entries, { role: 'operator', text: input, time: now() }])
    try {
      const bridge = window.researchBridge
      if (!bridge) throw new Error('Desktop bridge is unavailable. Start the Electron application.')
      const sessionContext = transcript
        .filter((entry) => entry.role !== 'system')
        .map((entry) => `${entry.role === 'operator' ? 'Operator' : 'Observation'}: ${entry.text}`)
        .join('\n\n')
      const result = await bridge.runProvider({
        provider,
        prompt: `${starterPrompt}\n\nSession transcript:\n${sessionContext || '(new session)'}\n\nOperator instruction: ${input}`,
      })
      if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
      setTranscript((entries) => [...entries, { role: 'assistant', text: result.output, time: now() }])
    } catch (error) {
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'Provider process failed.', time: now() }])
    } finally { setBusy(false) }
  }

  return (
    <main className="workbench">
      <header className="titlebar">
        <div className="brand-mark">YR</div>
        <div className="title-copy"><strong>Yield Research</strong><span>Context Analysis Workbench</span></div>
        <div className="title-status"><i /> Secure local runtime</div>
      </header>
      <nav className="menubar" aria-label="Application menu"><span>File</span><span>Edit</span><span>Selection</span><span>View</span><span>Run</span><span>Terminal</span><span>Help</span></nav>
      <section className="workspace">
        <aside className="activitybar" aria-label="Workspace sections">
          <button className="active" title="Explorer">⌘</button><button title="Search">⌕</button><button title="Sources">⑂</button><button title="Experiments">△</button><button title="Settings">⚙</button>
        </aside>
        <aside className="sidebar">
          <div className="pane-title">EXPLORER <span>•••</span></div><div className="project-row">⌄ YES-I-AM-WORKING</div>
          <div className="tree">
            <div className="folder">⌄ research</div>
            {['observations.md', 'context.json', 'sources.md'].map((file) => <button key={file} className={activeDoc === file ? 'selected' : ''} onClick={() => setActiveDoc(file)}><span className={file.endsWith('.json') ? 'json-dot' : 'md-dot'}>●</span>{file}</button>)}
            <div className="folder">› experiments</div><div className="folder">› artifacts</div><div className="folder">› reports</div>
          </div>
          <div className="outline-title">OUTLINE</div><div className="outline-item"># Active observation</div><div className="outline-item"># Context signals</div><div className="outline-item"># Working hypothesis</div>
        </aside>
        <section className="editor-shell">
          <div className="tabs"><div className="tab active"><span className="md-dot">●</span>{activeDoc}<b>×</b></div><div className="tab"><span className="json-dot">●</span>session.config.json<b>×</b></div></div>
          <div className="breadcrumb">research <b>›</b> {activeDoc} <b>›</b> Active observation</div>
          <article className="document">
            <div className="line-numbers" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
            <div className="document-body">
              <div className="doc-header"><div><span className="eyebrow">LIVE RESEARCH NOTE</span><h1>Active observation</h1></div><span className={`run-state ${busy ? 'busy' : ''}`}>{statusText}</span></div>
              <div className="transcript" aria-live="polite">
                {transcript.map((entry, index) => <section className={`entry ${entry.role}`} key={`${entry.time}-${index}`}><header><span>{entry.role === 'operator' ? 'OPERATOR INPUT' : entry.role === 'assistant' ? 'MODEL OBSERVATION' : 'RUNTIME'}</span><time>{entry.time}</time></header><p>{entry.text}</p></section>)}
                {busy && <div className="thinking"><span /><span /><span /> synthesizing local context</div>}
              </div>
            </div><div className="minimap" />
          </article>
          <form className="terminal" onSubmit={submit}>
            <div className="terminal-head"><span>TERMINAL</span><span>OUTPUT</span><span>PROBLEMS <b>0</b></span><span className="terminal-actions">＋ ⌃ □ ×</span></div>
            <label><span className="prompt">PS C:\Research\session&gt;</span><input value={command} onChange={(event) => setCommand(event.target.value)} placeholder="Enter research instruction…" disabled={busy} autoFocus /></label>
          </form>
        </section>
        <aside className="inspector">
          <div className="pane-title">RUNTIME</div><label className="field-label" htmlFor="provider">AI PROVIDER</label>
          <select id="provider" value={provider} onChange={(event) => setProvider(event.target.value as Provider)} disabled={busy}>{Object.entries(providers).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select>
          <div className="runtime-card"><div><span>Adapter</span><strong>{providerInfo.label}</strong></div><div><span>Model</span><strong>{providerInfo.model}</strong></div><div><span>Profile</span><strong>{providerInfo.tone}</strong></div><div><span>Transport</span><strong>Local CLI / JSONL</strong></div></div>
          <div className="pane-title section-title">CONTEXT</div>
          <div className="metric"><span>Session memory</span><b>18%</b><i><em style={{ width: '18%' }} /></i></div><div className="metric"><span>Observation depth</span><b>42%</b><i><em style={{ width: '42%' }} /></i></div><div className="metric"><span>Source confidence</span><b>—</b><i><em style={{ width: '4%' }} /></i></div>
          <div className="pane-title section-title">PROCESS</div><div className="process"><i className={busy ? 'pulse' : ''} /><div><strong>{busy ? 'Provider active' : 'Awaiting input'}</strong><span>PID managed by Electron</span></div></div>
        </aside>
      </section>
      <footer className="statusbar"><span>⑂ main*</span><span>↻</span><span>ⓧ 0</span><span>△ 0</span><span className="grow" /><span>Restricted tools</span><span>UTF-8</span><span>LF</span><span>Research Markdown</span><span>◉ Local</span></footer>
    </main>
  )
}

export default App
