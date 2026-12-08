import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import './App.css'
import { CalibrationGauge } from './CalibrationGauge'
import { CharacterSetup } from './CharacterSetup'
import { JsonDocument, SourcesDocument } from './DocumentViews'
import { ObservationContent } from './ObservationContent'
import { buildCharacterContext, emptyCharacterDraft } from './characterData'
import type { CharacterDraft, CharacterOptionCategory, CharacterOptionSet } from './characterData'
import { buildOptionPrompt, parseCharacterOptions } from './aiCharacterOptions'
import { buildTurnPrompt, maxPromptLength, randomScenario, signalRequiredMarker } from './sessionPrompt'
import type { TranscriptEntry } from './sessionPrompt'

type Provider = 'codex' | 'claude' | 'antigravity'
type DocumentName = 'observations.md' | 'context.json' | 'sources.md'
type Layout = 'full' | 'focus'
const sessionStorageKey = 'yield-research-session-v1'
const layoutStorageKey = 'yield-research-layout'
const documents: readonly DocumentName[] = ['observations.md', 'context.json', 'sources.md']
const profileCategories: readonly CharacterOptionCategory[] = ['archetype', 'origin', 'aptitude', 'flaw', 'bond', 'ambition']

const providers: Record<Provider, { label: string; model: string; tone: string }> = {
  codex: { label: 'OpenAI Codex', model: 'Workspace default', tone: 'Systems analysis' },
  claude: { label: 'Claude Code', model: 'Subscription default', tone: 'Narrative synthesis' },
  antigravity: { label: 'Antigravity', model: 'Gemini default', tone: 'Multimodal research' },
}

type SavedSession = Partial<{
  provider: string
  scenario: string
  profile: Partial<CharacterDraft>
  profileConfirmed: boolean
  generatedOptions: CharacterOptionSet | null
  transcript: TranscriptEntry[]
  awaitingSignal: boolean
  lastSignal: number | null
}>

function readSavedSession(): SavedSession {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(sessionStorageKey) || '{}')
    return saved && typeof saved === 'object' ? saved as SavedSession : {}
  } catch {
    return {}
  }
}

const initialTranscript: TranscriptEntry[] = [
  { role: 'system', text: 'Local workspace initialized. Provider authentication will be inherited from the selected CLI.', time: '09:41:02' },
]

function now() {
  return new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(new Date())
}

/** A d20 from crypto.getRandomValues with rejection sampling, so there is no modulo bias. */
function generateSignal() {
  const range = 2 ** 32
  const unbiasedLimit = range - (range % 20)
  const sample = new Uint32Array(1)
  do { crypto.getRandomValues(sample) } while (sample[0] >= unbiasedLimit)
  return (sample[0] % 20) + 1
}

function firstLine(text: string, length = 90) {
  const line = text.replace(/\*\*/g, '').split('\n').find((part) => part.trim()) || ''
  return line.length > length ? `${line.slice(0, length - 1).trimEnd()}…` : line
}

function App({ initialSetupStep = 0 }: { initialSetupStep?: number }) {
  const [saved] = useState(readSavedSession)
  const [provider, setProvider] = useState<Provider>(() => (saved.provider && saved.provider in providers ? saved.provider as Provider : 'codex'))
  const [command, setCommand] = useState('')
  const [awaitingSignal, setAwaitingSignal] = useState(() => Boolean(saved.awaitingSignal))
  const [lastSignal, setLastSignal] = useState<number | null>(() => (typeof saved.lastSignal === 'number' ? saved.lastSignal : null))
  const [commandCursor, setCommandCursor] = useState(-1)
  const commandInput = useRef<HTMLInputElement>(null)
  const documentBody = useRef<HTMLDivElement>(null)
  const [transcript, setTranscript] = useState<TranscriptEntry[]>(() => (Array.isArray(saved.transcript) ? saved.transcript : initialTranscript))
  const [busy, setBusy] = useState(false)
  const [activeDoc, setActiveDoc] = useState<DocumentName>('observations.md')
  const [layout, setLayout] = useState<Layout>(() => (localStorage.getItem(layoutStorageKey) === 'focus' ? 'focus' : 'full'))
  const [scenario, setScenario] = useState(() => saved.scenario || randomScenario())
  const [profile, setProfile] = useState<CharacterDraft>(() => ({ ...emptyCharacterDraft, ...saved.profile }))
  const [profileConfirmed, setProfileConfirmed] = useState(() => Boolean(saved.profileConfirmed && saved.profile?.archetype))
  const [generatedOptions, setGeneratedOptions] = useState<CharacterOptionSet | null>(() => saved.generatedOptions || null)
  const [optionsGenerating, setOptionsGenerating] = useState(false)
  const [generationError, setGenerationError] = useState('')
  const providerInfo = providers[provider]
  const commandHistory = useMemo(() => transcript.filter((entry) => entry.role === 'operator').map((entry) => entry.text).reverse(), [transcript])
  const profileContext = useMemo(() => buildCharacterContext(profile, generatedOptions || undefined), [profile, generatedOptions])
  const contextUsage = useMemo(() => {
    const prompt = buildTurnPrompt({ scenario, profileContext, transcript, instruction: '' })
    return Math.min(100, Math.round((prompt.length / maxPromptLength) * 100))
  }, [scenario, profileContext, transcript])
  const observationCount = transcript.filter((entry) => entry.role === 'assistant').length
  const instructionCount = commandHistory.length
  const calibrationCount = transcript.filter((entry) => entry.role === 'assistant' && /^(\*\*)?Çözümleme:/m.test(entry.text)).length
  const subjectLabels = profileCategories.flatMap((category) => {
    const option = generatedOptions?.[category].find((item) => item.id === profile[category])
    return option ? [option.label] : []
  })
  const outline = transcript.flatMap((entry, index) => (entry.role === 'system' ? [] : [{ index, role: entry.role, label: firstLine(entry.text) }]))
  const statusText = busy ? 'Processing context' : awaitingSignal ? 'Calibration requested' : profileConfirmed ? 'Session ready' : 'Subject record open'

  useEffect(() => {
    localStorage.setItem(sessionStorageKey, JSON.stringify({ provider, scenario, profile, profileConfirmed, generatedOptions, transcript, awaitingSignal, lastSignal }))
  }, [provider, scenario, profile, profileConfirmed, generatedOptions, transcript, awaitingSignal, lastSignal])

  useEffect(() => { localStorage.setItem(layoutStorageKey, layout) }, [layout])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey
      if (mod && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setActiveDoc('observations.md')
        commandInput.current?.focus()
      } else if (mod && event.shiftKey && event.key.toLowerCase() === 'f') {
        event.preventDefault()
        setLayout((current) => (current === 'full' ? 'focus' : 'full'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (profileConfirmed) commandInput.current?.focus()
  }, [profileConfirmed])

  // Follow the session as new observations arrive.
  useEffect(() => {
    if (activeDoc !== 'observations.md' || !profileConfirmed) return
    const body = documentBody.current
    body?.scrollTo({ top: body.scrollHeight, behavior: 'smooth' })
  }, [transcript.length, busy, activeDoc, profileConfirmed])

  async function runProvider(prompt: string) {
    const bridge = window.researchBridge
    if (!bridge) throw new Error('Desktop bridge is unavailable. Start the Electron application.')
    const result = await bridge.runProvider({ provider, prompt })
    if (!result.ok) throw new Error(result.error || 'Provider returned no result.')
    return result.output
  }

  async function generateOptions() {
    setOptionsGenerating(true)
    setGenerationError('')
    try {
      const options = parseCharacterOptions(await runProvider(buildOptionPrompt(profile)))
      setGeneratedOptions(options)
      setProfile((draft) => ({ ...draft, archetype: '', origin: '', aptitude: '', flaw: '', bond: '', ambition: '' }))
      return true
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : 'The subject choices could not be generated.')
      return false
    } finally { setOptionsGenerating(false) }
  }

  async function confirmProfile() {
    if (!generatedOptions || busy) return
    setProfileConfirmed(true)
    setBusy(true)
    setTranscript((entries) => [...entries, { role: 'system', text: 'Subject profile sealed. World synthesis started.', time: now() }])
    try {
      const output = await runProvider(buildTurnPrompt({ scenario, profileContext: buildCharacterContext(profile, generatedOptions), instruction: 'This is the first turn. Establish the world and opening situation now. Do not ask the player to type a wake command and do not offer an action menu. End where the protagonist can attempt their first action.' }))
      setTranscript((entries) => [...entries, { role: 'assistant', text: output, time: now() }])
    } catch (error) {
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'World synthesis failed.', time: now() }])
    } finally { setBusy(false) }
  }

  async function calibrateResolutionSignal() {
    if (!awaitingSignal || busy) return
    const signal = generateSignal()
    setLastSignal(signal)
    setAwaitingSignal(false)
    setBusy(true)
    try {
      const output = await runProvider(buildTurnPrompt({ scenario, profileContext, transcript, instruction: `The operator has generated the requested resolution signal: ${signal}. Resolve the most recent pending action now. Do not request another signal for that same action and do not emit ${signalRequiredMarker}.` }))
      setTranscript((entries) => [...entries, { role: 'assistant', text: output.replaceAll(signalRequiredMarker, '').trim(), time: now() }])
    } catch (error) {
      setAwaitingSignal(true)
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'Resolution failed.', time: now() }])
    } finally { setBusy(false) }
  }

  function startNewSession() {
    localStorage.removeItem(sessionStorageKey)
    setScenario(randomScenario())
    setProfile({ ...emptyCharacterDraft })
    setGeneratedOptions(null)
    setGenerationError('')
    setProfileConfirmed(false)
    setTranscript(initialTranscript.map((entry) => ({ ...entry, time: now() })))
    setCommand('')
    setAwaitingSignal(false)
    setLastSignal(null)
    setCommandCursor(-1)
    setActiveDoc('observations.md')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const input = command.trim()
    if (!input || busy) return
    const abandonedPendingAction = awaitingSignal
    setAwaitingSignal(false)
    setCommand('')
    setCommandCursor(-1)
    setBusy(true)
    setActiveDoc('observations.md')
    setTranscript((entries) => [...entries, { role: 'operator', text: input, time: now() }])
    try {
      const output = await runProvider(buildTurnPrompt({
        scenario,
        profileContext,
        transcript,
        instruction: `${abandonedPendingAction ? 'The operator abandoned the previously pending action without resolving it. Do not apply consequences from that abandoned attempt.\n\n' : ''}Operator instruction (an attempted action, not an established outcome): ${input}\nNo resolution signal has been generated yet. Decide whether one is required before resolving this action.`,
      }))
      setTranscript((entries) => [...entries, { role: 'assistant', text: output.replaceAll(signalRequiredMarker, '').trim(), time: now() }])
      setAwaitingSignal(output.includes(signalRequiredMarker))
    } catch (error) {
      setTranscript((entries) => [...entries, { role: 'system', text: error instanceof Error ? error.message : 'Provider process failed.', time: now() }])
    } finally { setBusy(false) }
  }

  function onCommandKey(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      void calibrateResolutionSignal()
    } else if (event.key === 'ArrowUp' && commandHistory.length) {
      event.preventDefault()
      const next = Math.min(commandCursor + 1, commandHistory.length - 1)
      setCommandCursor(next)
      setCommand(commandHistory[next])
    } else if (event.key === 'ArrowDown' && commandCursor >= 0) {
      event.preventDefault()
      const next = commandCursor - 1
      setCommandCursor(next)
      setCommand(next >= 0 ? commandHistory[next] : '')
    }
  }

  function revealEntry(index: number) {
    setActiveDoc('observations.md')
    requestAnimationFrame(() => document.getElementById(`entry-${index}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const providerSelect = (id: string) => (
    <select id={id} value={provider} onChange={(event) => setProvider(event.target.value as Provider)} disabled={busy}>
      {Object.entries(providers).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
    </select>
  )

  const contextDocument = {
    session: { provider: providerInfo.label, transport: 'local-cli/jsonl', status: statusText, instructions: instructionCount, observations: observationCount, calibrationPending: awaitingSignal, lastSignal },
    subject: { name: profile.name || null, fieldName: profile.fieldName || null, title: profile.title || null, sealed: profileConfirmed, profile: subjectLabels },
    contextWindow: { usedPercent: contextUsage, limitCharacters: maxPromptLength },
  }

  let observationNumber = 0

  return (
    <main className={`workbench layout-${layout}`}>
      <header className="titlebar">
        <div className="brand-mark" aria-hidden="true">YR</div>
        <div className="title-copy"><strong>Yield Research</strong><span>Context Analysis Workbench</span></div>
        <div className="title-actions">
          <span className={`title-status ${busy ? 'busy' : ''}`}><i aria-hidden="true" />{busy ? 'Provider active' : 'Secure local runtime'}</span>
          <button type="button" className="ghost-button" onClick={() => setLayout(layout === 'full' ? 'focus' : 'full')} aria-pressed={layout === 'focus'} title="Toggle focus layout (Ctrl+Shift+F)">
            {layout === 'full' ? 'Focus layout' : 'Full layout'}
          </button>
        </div>
      </header>

      <nav className="menubar" aria-hidden="true"><span>File</span><span>Edit</span><span>Selection</span><span>View</span><span>Run</span><span>Terminal</span><span>Help</span></nav>

      <section className="workspace">
        <nav className="activitybar" aria-label="Workspace sections">
          <button type="button" className="active" title="Explorer" aria-label="Explorer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h8l4 4v12H5z M13 4v4h4" /></svg></button>
          <button type="button" title="Search" aria-label="Search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5" /><path d="M15 15l5 5" /></svg></button>
          <button type="button" title="Sources" aria-label="Sources" onClick={() => setActiveDoc('sources.md')}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="6" r="2" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="9" r="2" /><path d="M7 8v8 M17 11c0 4-10 2-10 5" /></svg></button>
          <button type="button" title="Experiments" aria-label="Experiments"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6 M10 3v6l-5 10h14l-5-10V3" /></svg></button>
          <button type="button" title="Settings" aria-label="Settings" className="push-end"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.6 5.6l2.1 2.1 M16.3 16.3l2.1 2.1 M5.6 18.4l2.1-2.1 M16.3 7.7l2.1-2.1" /></svg></button>
        </nav>

        <aside className="sidebar" aria-label="Explorer">
          <div className="pane-title">Explorer</div>
          <div className="tree">
            <div className="tree-folder">yes-i-am-working</div>
            <div className="tree-folder nested">research</div>
            {documents.map((file) => (
              <button type="button" key={file} className={`tree-file ${activeDoc === file ? 'selected' : ''}`} onClick={() => setActiveDoc(file)} aria-current={activeDoc === file ? 'page' : undefined}>
                <span className={file.endsWith('.json') ? 'file-icon json' : 'file-icon md'} aria-hidden="true">{file.endsWith('.json') ? '{}' : 'M'}</span>{file}
                {file === 'observations.md' && busy && <span className="tree-badge" aria-label="Updating">●</span>}
              </button>
            ))}
            <div className="tree-folder nested collapsed">experiments</div>
            <div className="tree-folder nested collapsed">reports</div>
          </div>
          <div className="pane-title pane-title--section">Outline</div>
          <ol className="outline">
            {!profileConfirmed && <li><span className="outline-empty">Subject record</span></li>}
            {outline.map((item) => (
              <li key={item.index}>
                <button type="button" className={`outline-item ${item.role}`} onClick={() => revealEntry(item.index)} title={item.label}>{item.label || '…'}</button>
              </li>
            ))}
          </ol>
        </aside>

        <section className="editor">
          <div className="tabs" role="tablist" aria-label="Open documents">
            {documents.map((file) => (
              <button type="button" role="tab" key={file} aria-selected={activeDoc === file} className={`tab ${activeDoc === file ? 'active' : ''}`} onClick={() => setActiveDoc(file)}>
                <span className={file.endsWith('.json') ? 'file-icon json' : 'file-icon md'} aria-hidden="true">{file.endsWith('.json') ? '{}' : 'M'}</span>
                {file.endsWith('.md') ? `Preview ${file}` : file}
              </button>
            ))}
          </div>
          <div className="breadcrumb"><span>research</span><b aria-hidden="true">›</b><span>{activeDoc}</span>{activeDoc === 'observations.md' && <><b aria-hidden="true">›</b><span>{profileConfirmed ? 'Session log' : 'Subject record'}</span></>}</div>

          <div className="document" ref={documentBody}>
            {activeDoc === 'context.json' && <JsonDocument value={contextDocument} />}
            {activeDoc === 'sources.md' && <SourcesDocument seed={scenario} subject={[profile.title, profile.name].filter(Boolean).join(' ')} />}
            {activeDoc === 'observations.md' && (
              <div className="note">
                <header className="note-header">
                  <div>
                    <h1>Field observations</h1>
                    <p>{profileConfirmed ? `${profile.title ? `${profile.title} ` : ''}${profile.name}` : 'Subject record in progress'}<span className="sep" aria-hidden="true" />{providerInfo.label}</p>
                  </div>
                  <div className="note-actions">
                    <span className={`run-state ${busy ? 'busy' : awaitingSignal ? 'waiting' : ''}`}>{statusText}</span>
                    <button type="button" className="ghost-button" onClick={startNewSession} disabled={busy}>New session</button>
                  </div>
                </header>

                {!profileConfirmed && <CharacterSetup draft={profile} options={generatedOptions} generating={optionsGenerating} generationError={generationError} initialStep={initialSetupStep} onChange={setProfile} onGenerate={generateOptions} onConfirm={confirmProfile} />}

                {profileConfirmed && (
                  <div className="log" aria-live="polite">
                    {transcript.map((entry, index) => {
                      if (entry.role === 'system') return <p className="log-system" id={`entry-${index}`} key={index}><time>{entry.time}</time>{entry.text}</p>
                      if (entry.role === 'operator') {
                        return (
                          <div className="log-operator" id={`entry-${index}`} key={index}>
                            <span className="log-caret" aria-hidden="true">›</span>
                            <p>{entry.text}</p>
                            <time>{entry.time}</time>
                          </div>
                        )
                      }
                      observationNumber += 1
                      return (
                        <article className="log-observation" id={`entry-${index}`} key={index}>
                          <header><span>Observation {String(observationNumber).padStart(2, '0')}</span><time>{entry.time}</time></header>
                          <ObservationContent text={entry.text} />
                        </article>
                      )
                    })}
                    {busy && <div className="log-pending"><span /><span /><span />Synthesizing local context</div>}
                    {awaitingSignal && !busy && (
                      <div className="log-calibration" role="status">
                        <strong>Calibration requested.</strong> Press <kbd>CAL</kbd> or <kbd>Ctrl</kbd>+<kbd>Enter</kbd> to generate the signal, or enter a new instruction to drop the pending one.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <form className={`terminal ${awaitingSignal ? 'is-requested' : ''}`} onSubmit={submit}>
            <div className="terminal-head" aria-hidden="true"><span className="active">Terminal</span><span>Output</span><span>Problems <b>0</b></span></div>
            <div className="terminal-line">
              <label className="prompt" htmlFor="command">PS C:\Research\session&gt;</label>
              <input
                id="command"
                ref={commandInput}
                value={command}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => { setCommand(event.target.value); setCommandCursor(-1) }}
                onKeyDown={onCommandKey}
                placeholder={!profileConfirmed ? 'Complete the subject record to continue…' : awaitingSignal ? 'Generate the signal (Ctrl+Enter) or enter a new instruction…' : 'Enter research instruction…'}
                disabled={busy || !profileConfirmed}
              />
              <button className="signal-trigger" type="button" onClick={calibrateResolutionSignal} disabled={busy || !profileConfirmed || !awaitingSignal} title="Generate the requested signal (Ctrl+Enter)">CAL</button>
              <output className="signal-output" aria-label="Last resolution signal">{awaitingSignal ? '--' : lastSignal ? String(lastSignal).padStart(2, '0') : '··'}</output>
            </div>
          </form>
        </section>

        <aside className="inspector" aria-label="Runtime">
          <div className="pane-title">Runtime</div>
          <div className="inspector-block">
            <label className="field-label" htmlFor="provider">AI provider</label>
            {providerSelect('provider')}
            <dl className="runtime-card">
              <div><dt>Model</dt><dd>{providerInfo.model}</dd></div>
              <div><dt>Profile</dt><dd>{providerInfo.tone}</dd></div>
              <div><dt>Transport</dt><dd>Local CLI / JSONL</dd></div>
              <div><dt>Sandbox</dt><dd>Read-only</dd></div>
            </dl>
          </div>
          <div className="pane-title pane-title--section">Calibration</div>
          <div className="inspector-block">
            <CalibrationGauge requested={awaitingSignal} value={lastSignal} busy={busy} />
          </div>
          <div className="pane-title pane-title--section">Context</div>
          <div className="inspector-block">
            <div className="metric"><span>Context window</span><b>{contextUsage}%</b><i><em style={{ width: `${Math.max(2, contextUsage)}%` }} /></i></div>
            <dl className="counts">
              <div><dt>Instructions</dt><dd>{instructionCount}</dd></div>
              <div><dt>Observations</dt><dd>{observationCount}</dd></div>
              <div><dt>Calibrations</dt><dd>{calibrationCount}</dd></div>
            </dl>
          </div>
        </aside>
      </section>

      <footer className="statusbar">
        <span>main</span>
        <span className={busy ? 'status-busy' : ''}>{busy ? 'Running provider…' : 'Idle'}</span>
        <span className="grow" />
        <span>Ln {instructionCount + observationCount + 1}, Col 1</span>
        <span>UTF-8</span>
        <span>Research Markdown</span>
        <button type="button" className="status-button" onClick={() => setLayout(layout === 'full' ? 'focus' : 'full')}>{layout === 'full' ? 'Focus' : 'Full'}</button>
      </footer>
    </main>
  )
}

export default App
