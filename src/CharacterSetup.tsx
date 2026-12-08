import { useMemo, useState } from 'react'
import { identityFields, sessionPaces, worldTones } from './characterData'
import type { CharacterDraft, CharacterOptionCategory, CharacterOptionSet } from './characterData'
import './CharacterSetup.css'

type SetupStep = 'identity' | CharacterOptionCategory | 'experience'
const steps: readonly { id: SetupStep; label: string }[] = [
  { id: 'identity', label: 'Identity' }, { id: 'archetype', label: 'Role' }, { id: 'origin', label: 'Origin' },
  { id: 'aptitude', label: 'Aptitude' }, { id: 'flaw', label: 'Fault' }, { id: 'bond', label: 'Bond' },
  { id: 'ambition', label: 'Drive' }, { id: 'experience', label: 'Protocol' },
]
const randomFrom = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

interface Props {
  draft: CharacterDraft; options: CharacterOptionSet | null; generating: boolean; generationError: string; initialStep?: number
  onChange: (draft: CharacterDraft) => void; onGenerate: () => Promise<boolean>; onConfirm: () => void
}

export function CharacterSetup({ draft, options, generating, generationError, initialStep = 0, onChange, onGenerate, onConfirm }: Props) {
  const [stepIndex, setStepIndex] = useState(initialStep)
  const step = steps[stepIndex]
  const category: CharacterOptionCategory | null = step.id === 'identity' || step.id === 'experience' ? null : step.id
  const complete = Boolean(draft.name.trim() && draft.archetype && draft.origin && draft.aptitude && draft.flaw && draft.bond && draft.ambition)
  const selectedLabels = useMemo(() => steps.flatMap(({ id }) => {
    if (id === 'identity' || id === 'experience') return []
    const selected = options?.[id].find((option) => option.id === draft[id])
    return selected ? [selected.label] : []
  }), [draft, options])

  function update<K extends keyof CharacterDraft>(key: K, value: CharacterDraft[K]) { onChange({ ...draft, [key]: value }) }
  function randomize() {
    if (!options) return
    onChange({ ...draft, archetype: randomFrom(options.archetype).id, origin: randomFrom(options.origin).id,
      aptitude: randomFrom(options.aptitude).id, flaw: randomFrom(options.flaw).id, bond: randomFrom(options.bond).id,
      ambition: randomFrom(options.ambition).id, worldTone: randomFrom(worldTones).id, sessionPace: randomFrom(sessionPaces).id })
  }
  async function generateAndContinue() { if (await onGenerate()) setStepIndex(1) }

  return <section className="dossier" aria-label="Subject profile calibration">
    <div className="dossier-topline"><div><span className="eyebrow">SUBJECT SYNTHESIS</span><h2>Build a persistent protagonist</h2></div><button type="button" className="randomize" onClick={randomize} disabled={!options || generating}>Randomize choices</button></div>
    <nav className="setup-steps" aria-label="Profile sections">{steps.map((item, index) => <button type="button" key={item.id} disabled={index > 0 && !options} className={`${index === stepIndex ? 'active' : ''} ${item.id !== 'identity' && item.id !== 'experience' && draft[item.id] ? 'complete' : ''}`} onClick={() => setStepIndex(index)}><i>{index + 1}</i><span>{item.label}</span></button>)}</nav>
    <div className="setup-stage">
      {step.id === 'identity' && <div className="identity-grid"><div className="stage-intro"><span>01 / 08</span><h3>Identity record</h3><p>Create the subject first. The selected local AI will then write choices specifically for this identity.</p></div>{identityFields.map((field) => <label key={field.key}><span>{field.label}</span><input value={draft[field.key]} maxLength={field.maxLength} placeholder={field.placeholder} onChange={(event) => update(field.key, event.target.value)} disabled={generating} /><small>{field.help}</small></label>)}</div>}
      {category && <div><div className="stage-intro"><span>{String(stepIndex + 1).padStart(2, '0')} / 08</span><h3>{step.label} record</h3><p>These choices were synthesized from the subject identity. Every capability carries a persistent cost.</p></div>{options && <div className="choice-grid" role="radiogroup" aria-label={step.label}>{options[category].map((option) => <button type="button" role="radio" aria-checked={draft[category] === option.id} key={option.id} className={draft[category] === option.id ? 'selected' : ''} onClick={() => update(category, option.id)}><span className="choice-check">{draft[category] === option.id ? '✓' : '○'}</span><strong>{option.label}</strong><p>{option.summary}</p><dl><div><dt>Capability</dt><dd>{option.strength}</dd></div><div><dt>Cost</dt><dd>{option.complication}</dd></div></dl></button>)}</div>}</div>}
      {step.id === 'experience' && <div><div className="stage-intro"><span>08 / 08</span><h3>Observation protocol</h3><p>Choose the pressure and response density. Starting the world immediately asks the AI to establish the opening scene.</p></div><div className="protocol-section"><h4>World tone</h4><div className="tone-grid">{worldTones.map((tone) => <button type="button" key={tone.id} className={draft.worldTone === tone.id ? 'selected' : ''} onClick={() => update('worldTone', tone.id)}><strong>{tone.label}</strong><span>{tone.summary}</span><em>{tone.dangerLevel}</em></button>)}</div></div><div className="protocol-section"><h4>Session pace</h4><div className="pace-grid">{sessionPaces.map((pace) => <button type="button" key={pace.id} className={draft.sessionPace === pace.id ? 'selected' : ''} onClick={() => update('sessionPace', pace.id)}><strong>{pace.label}</strong><span>{pace.summary}</span></button>)}</div></div></div>}
    </div>
    <footer className="dossier-footer"><div className="profile-summary"><span>{draft.name || 'Unnamed subject'}</span><p>{selectedLabels.length ? selectedLabels.join(' · ') : 'AI choices have not been generated yet'}</p></div><div className="setup-actions"><button type="button" disabled={stepIndex === 0 || generating} onClick={() => setStepIndex((index) => Math.max(0, index - 1))}>Back</button>{stepIndex === 0 ? <button type="button" className="primary" disabled={!draft.name.trim() || generating} onClick={generateAndContinue}>{generating ? 'Generating…' : options ? 'Regenerate choices' : 'Generate choices'}</button> : stepIndex < steps.length - 1 ? <button type="button" className="primary" onClick={() => setStepIndex((index) => Math.min(steps.length - 1, index + 1))}>Continue</button> : <button type="button" className="primary" disabled={!complete || generating} onClick={onConfirm}>Start world</button>}</div></footer>
    {generationError && <div className="generation-error" role="alert">{generationError}</div>}
  </section>
}
