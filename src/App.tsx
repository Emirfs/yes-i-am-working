import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'
import './Profile.css'
import './Readability.css'
import './ResolutionSignal.css'
import { CharacterSetup } from './CharacterSetup'
import { ObservationContent } from './ObservationContent'
import { buildCharacterContext, emptyCharacterDraft } from './characterData'
import type { CharacterDraft, CharacterOptionSet } from './characterData'
import { buildOptionPrompt, parseCharacterOptions } from './aiCharacterOptions'

type Provider = 'codex' | 'claude' | 'antigravity'
type TranscriptEntry = { role: 'system' | 'operator' | 'assistant'; text: string; time: string }
const sessionStorageKey = 'yield-research-session-v1'
const signalRequiredMarker = '[[SIGNAL_REQUIRED]]'

const providers: Record<Provider, { label: string; model: string; tone: string }> = {
  codex: { label: 'OpenAI Codex', model: 'Workspace default', tone: 'Systems analysis' },
  claude: { label: 'Claude Code', model: 'Subscription default', tone: 'Narrative synthesis' },
  antigravity: { label: 'Antigravity', model: 'Gemini default', tone: 'Multimodal research' },
}

const scenarioSeeds = [
  'A flooded coastal city where rooftops form the only safe routes and the tide carries impossible radio signals.',
  'A generation ship whose passengers have awakened centuries before the navigation system expected them.',
  'An archaeological expedition beneath a salt desert, following a staircase absent from every survey.',
  'A remote mountain village where every resident remembers tomorrow but nobody remembers yesterday.',
  'A diplomatic train crossing a continent fractured into moving territories and conflicting calendars.',
  'A deep-sea habitat that receives a maintenance request from a station abandoned thirty years earlier.',
  'A botanical research colony where newly grown plants reproduce the voices and memories of missing settlers.',
  'A polar observatory watching a second sunrise rise from beneath the ice.',
  'A courier crossing an endless vertical city to deliver a sealed object that changes weight near certain doors.',
  'A museum after closing time where restored paintings begin documenting events that have not happened yet.',
  'A salvage crew entering a silent orbital hotel whose rooms still prepare themselves for absent guests.',
]

function randomScenario() {
  return scenarioSeeds[Math.floor(Math.random() * scenarioSeeds.length)]
}

const starterPrompt = `You are the impartial game master for a persistent, immersive tabletop-style text adventure hidden inside a professional AI research workspace.
The user controls only the protagonist's attempted actions. A command is never automatically true, successful, optimal, persuasive, physically possible, or accepted by another character. Resolve it impartially from established facts, character capability, preparation, opposition, risk, and the supplied d20 roll. Refuse impossible actions inside the fiction and allow failure, injury, loss, capture, lasting consequences, and death when warranted. Never protect the protagonist merely because they are the user.

Treat the random scenario seed as one persistent world, not a disposable scene. On the first response, establish concrete geography, history, factions, technology or supernatural laws, social norms, immediate circumstances, and the protagonist's grounded identity. Preserve that canon thereafter. NPCs have independent motives, limited knowledge, memories, relationships, and the ability to lie, refuse, flee, negotiate, or act without the protagonist. Track time, location, possessions, injuries, promises, discoveries, and unresolved dangers consistently. Never retcon established facts just to accommodate a command.

The application supplies a subject profile before the first instruction. Treat every selected strength, weakness, and relationship as binding canon. Translate its wording naturally into the scenario rather than repeating the profile verbatim. Let it materially affect what the protagonist knows, what checks are plausible, and how factions or NPCs respond. The world may contain medieval institutions, feudal conflicts, monastic orders, alchemy, ritual magic, or supernatural laws when they fit the seed; integrate them coherently instead of introducing disconnected genre elements.

First decide whether the operator's attempted action has meaningful uncertainty and consequences. If it does, do not resolve the action yet: describe only the immediate lead-in, clearly ask the operator in Turkish to generate a resolution signal, and end with the exact marker [[SIGNAL_REQUIRED]]. If no check is warranted, continue normally without that marker. When the application later supplies the operator-generated signal, never generate, replace, adjust, reroll, or second-guess it. Resolve the pending action using that value. A value of 1 introduces a severe complication and 20 grants the best plausible outcome, but neither makes the impossible possible. State the outcome briefly as “Çözümleme: N — ...” before continuing the fiction. Never call the signal a die, dice, roll, or random number. Do not reveal hidden difficulty values or secret information.

Describe only what the protagonist can perceive and the consequences of their attempts. After profile calibration, never offer a menu of best actions and never tell the user what they should do. Present the experience as observations, research notes, system output, artifacts, and terminal activity rather than visible game menus. Keep continuity across the session. Write in Turkish with vivid sensory detail. End naturally at a point where the operator can enter another instruction.
Unless the operator explicitly requests that premise, never create a realm, curse, technology, social law, supernatural rule, or environmental effect that makes lying impossible, automatically detects lies, forces truth, punishes false statements, or visibly reacts when someone lies. If a scenario seed implies such a mechanic, disregard that part of the seed. Characters may lie, misunderstand, conceal information, and disagree in ordinary ways.
Do not use a modern office, software workplace, surveillance camera, secret coding terminal, or late-night employee as the narrative setting. The workbench is only the presentation layer, not the story world.`

const initialTranscript: TranscriptEntry[] = [
  { role: 'system', text: 'Local workspace initialized. Provider authentication will be inherited from the selected CLI.', time: '09:41:02' },
  { role: 'assistant', text: 'Araştırma oturumu hazır. Başlangıç gözlemi oluşturmak için komut satırına “Uyan” yazın.', time: '09:41:04' },
]

function now() {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date())
}

function App() {
  const [provider, setProvider] = useState<Provider>(() => {
    try { const saved = JSON.parse(localStorage.getItem(sessionStorageKey) || ''); return saved.provider in providers ? saved.provider : 'codex' } catch { return 'codex' }
  })
  const [command, setCommand] = useState('')
  const [resolutionSignal, setResolutionSignal] = useState('')
  const [awaitingSignal, setAwaitingSignal] = useState(false)
  const [commandCursor, setCommandCursor] = useState(-1)
  const commandInput = useRef<HTMLInputElement>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => {
    try { return JSON.parse(localStorage.getItem(sessionStorageKey) || '').transcript || initialTranscript } catch { return initialTranscript }
  })
  const [busy, setBusy] = useState(false)
  const [activeDoc, setActiveDoc] = useState('observations.md')
  const [scenario, setScenario] = useState(() => {
    try { return JSON.parse(localStorage.getItem(sessionStorageKey) || '').scenario || randomScenario() } catch { return randomScenario() }
  })
  const [profile, setProfile] = useState<CharacterDraft>(() => {
    try { const saved = JSON.parse(localStorage.getItem(sessionStorageKey) || '').profile; return saved ? { ...emptyCharacterDraft, ...saved } : { ...emptyCharacterDraft } } catch { return { ...emptyCharacterDraft } }
  })
  const [profileConfirmed, setProfileConfirmed] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(sessionStorageKey) || ''); return Boolean(saved.profileConfirmed && saved.profile?.archetype) } catch { return false }
  })
  const [generatedOptions, setGeneratedOptions] = useState<CharacterOptionSet | null>(() => {
    try { return JSON.parse(localStorage.getItem(sessionStorageKey) || '').generatedOptions || null } catch { return null }
  })
  const [optionsGenerating, setOptionsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const providerInfo = providers[provider]
  const statusText = useMemo(() => (busy ? 'Processing context' : awaitingSignal ? 'Calibration requested' : 'Local session ready'), [busy, awaitingSignal])
  const commandHistory = useMemo(() => transcript.filter((entry) => entry.role === 'operator').map((entry) => entry.text).reverse(), [transcript])

  useEffect(() => {
    localStorage.setItem(sessionStorageKey, JSON.stringify({ provider, scenario, profile, profileConfirmed, generatedOptions, transcript }))
  }, [provider, scenario, profile, profileConfirmed, generatedOptions, transcript])

  useEffect(() => {
    const focusComposer = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        commandInput.current?.focus()
      }
    }
    window.addEventListener('keydown', focusComposer)
    return () => window.removeEventListener('keydown', focusComposer)
  }, [])

  useEffect(() => {
    if (profileConfirmed) commandInput.current?.focus()
  }, [profileConfirmed])

  async function generateOptions() {
    setOptionsGenerating(true)
    setGenerationError('')
    try {
      const bridge = window.researchBridge
      if (!bridge) throw new Error('Desktop bridge is unavailable. Start the Electron application.')
      const result = await bridge.runProvider({ provider, prompt: buildOptionPrompt(profile) })
      if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
      const options = parseCharacterOptions(result.output)
      setGeneratedOptions(options)
      setProfile((draft) => ({ ...draft, archetype: '', origin: '', aptitude: '', flaw: '', bond: '', ambition: '' }))
      return true
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'Karakter seçenekleri üretilemedi.')
      return false
    } finally { setOptionsGenerating(false) }
  }

  async function confirmProfile() {
    if (!generatedOptions || busy) return
    setProfileConfirmed(true)
    setBusy(true)
    setTranscript((entries) => [...entries, { role: 'system', text: 'Subject profile sealed. World synthesis started.', time: now() }])
    try {
      const bridge = window.researchBridge
      if (!bridge) throw new Error('Desktop bridge is unavailable. Start the Electron application.')
      const result = await bridge.runProvider({ provider, prompt: `${starterPrompt}\n\nPersistent world seed for this session:\n${scenario}\n\nBinding subject profile:\n${buildCharacterContext(profile, generatedOptions)}\n\nThis is the first turn. Establish the world and opening situation now. Do not ask the player to type a wake command and do not offer an action menu. End where the protagonist can attempt their first action.` })
      if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
      setTranscript((entries) => [...entries, { role: 'assistant', text: result.output, time: now() }])
    } catch (error) {
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'World synthesis failed.', time: now() }])
    } finally { setBusy(false) }
  }

  async function calibrateResolutionSignal() {
    if (!awaitingSignal || busy) return
    let signal = Number(resolutionSignal)
    if (!Number.isInteger(signal) || signal < 1 || signal > 20) {
      const range = 2 ** 32
      const unbiasedLimit = range - (range % 20)
      const sample = new Uint32Array(1)
      do { crypto.getRandomValues(sample) } while (sample[0] >= unbiasedLimit)
      signal = (sample[0] % 20) + 1
      setResolutionSignal(String(signal))
    }
    setAwaitingSignal(false)
    setBusy(true)
    try {
      const bridge = window.researchBridge
      if (!bridge) throw new Error('Desktop bridge is unavailable. Start the Electron application.')
      const sessionContext = transcript.filter((entry) => entry.role !== 'system').map((entry) => `${entry.role === 'operator' ? 'Operator' : 'Observation'}: ${entry.text}`).join('\n\n')
      const result = await bridge.runProvider({ provider, prompt: `${starterPrompt}\n\nPersistent world seed for this session:\n${scenario}\n\nBinding subject profile:\n${buildCharacterContext(profile, generatedOptions || undefined)}\n\nSession transcript:\n${sessionContext}\n\nThe operator has generated the requested resolution signal: ${signal}. Resolve the most recent pending action now. Do not request another signal for that same action and do not emit ${signalRequiredMarker}.` })
      if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
      setTranscript((entries) => [...entries, { role: 'assistant', text: result.output, time: now() }])
      setResolutionSignal('')
    } catch (error) {
      setAwaitingSignal(true)
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'Resolution failed.', time: now() }])
    } finally { setBusy(false) }
  }

  function startNewSession() {
    const nextScenario = randomScenario()
    localStorage.removeItem(sessionStorageKey)
    setScenario(nextScenario)
    setProfile({ ...emptyCharacterDraft })
    setGeneratedOptions(null)
    setGenerationError('')
    setProfileConfirmed(false)
    setTranscript(initialTranscript.map((entry) => ({ ...entry, time: now() })))
    setCommand('')
    setResolutionSignal('')
    setAwaitingSignal(false)
    setCommandCursor(-1)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const input = command.trim()
    if (!input || busy) return
    const abandonedPendingAction = awaitingSignal
    setAwaitingSignal(false)
    setCommand('')
    setResolutionSignal('')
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
        prompt: `${starterPrompt}\n\nPersistent world seed for this session:\n${scenario}\n\nBinding subject profile:\n${buildCharacterContext(profile, generatedOptions || undefined)}\n\nSession transcript:\n${sessionContext || '(new session)'}\n\n${abandonedPendingAction ? 'The operator abandoned the previously pending action without resolving it. Do not apply consequences from that abandoned attempt.\n\n' : ''}Operator instruction (an attempted action, not an established outcome): ${input}\nNo resolution signal has been generated yet. Decide whether one is required before resolving this action.`,
      })
      if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
      const requiresSignal = result.output.includes(signalRequiredMarker)
      const visibleOutput = result.output.replaceAll(signalRequiredMarker, '').trim()
      setTranscript((entries) => [...entries, { role: 'assistant', text: visibleOutput, time: now() }])
      setAwaitingSignal(requiresSignal)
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
              <div className="doc-header"><div><span className="eyebrow">LIVE RESEARCH NOTE</span><h1>Active observation</h1></div><div className="session-controls"><label><span>AI</span><select value={provider} onChange={(event) => setProvider(event.target.value as Provider)} disabled={busy}>{Object.entries(providers).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label><button type="button" onClick={startNewSession} disabled={busy}>New session</button><span className={`run-state ${busy ? 'busy' : ''}`}>{statusText}</span></div></div>
              {!profileConfirmed && <CharacterSetup draft={profile} options={generatedOptions} generating={optionsGenerating} generationError={generationError} onChange={setProfile} onGenerate={generateOptions} onConfirm={confirmProfile} />}
              <div className={`transcript ${profileConfirmed ? '' : 'profile-pending'}`} aria-live="polite">
                {transcript.map((entry, index) => <section className={`entry ${entry.role}`} key={`${entry.time}-${index}`}><header><span>{entry.role === 'operator' ? 'OPERATOR INPUT' : entry.role === 'assistant' ? 'MODEL OBSERVATION' : 'RUNTIME'}</span><time>{entry.time}</time></header><ObservationContent text={entry.text} /></section>)}
                {busy && <div className="thinking"><span /><span /><span /> synthesizing local context</div>}
              </div>
            </div><div className="minimap" />
          </article>
          <form className="terminal" onSubmit={submit}>
            <div className="terminal-head"><span>TERMINAL</span><span>OUTPUT</span><span>PROBLEMS <b>0</b></span><span className="terminal-actions">＋ ⌃ □ ×</span></div>
            <label><span className="prompt">PS C:\Research\session&gt;</span><input ref={commandInput} value={command} onChange={(event) => { setCommand(event.target.value); setCommandCursor(-1) }} onKeyDown={(event) => { if (event.key === 'ArrowUp' && commandHistory.length) { event.preventDefault(); const next = Math.min(commandCursor + 1, commandHistory.length - 1); setCommandCursor(next); setCommand(commandHistory[next]) } else if (event.key === 'ArrowDown' && commandCursor >= 0) { event.preventDefault(); const next = commandCursor - 1; setCommandCursor(next); setCommand(next >= 0 ? commandHistory[next] : '') } }} placeholder={!profileConfirmed ? 'Complete subject calibration to continue…' : awaitingSignal ? 'Generate the signal or enter a new instruction…' : 'Enter research instruction…'} disabled={busy || !profileConfirmed} autoFocus /><button className={`signal-trigger ${awaitingSignal ? 'requested' : ''}`} type="button" onClick={calibrateResolutionSignal} disabled={busy || !profileConfirmed || !awaitingSignal} aria-label="Generate requested resolution signal">CAL</button><span className="signal-label">SIG</span><output className="signal-output" aria-label="Generated resolution signal">{resolutionSignal || (awaitingSignal ? '--' : '··')}</output></label>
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
