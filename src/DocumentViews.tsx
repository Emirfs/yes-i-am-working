import type { ReactNode } from 'react'

/** Read-only JSON view with light syntax colouring, like an editor tab. */
export function JsonDocument({ value }: { value: unknown }) {
  const lines = JSON.stringify(value, null, 2).split('\n')
  return (
    <pre className="code-view" aria-label="context.json">
      {lines.map((line, index) => <span className="code-line" key={index}><span className="code-gutter">{index + 1}</span><span>{colorize(line)}</span></span>)}
    </pre>
  )
}

function colorize(line: string): ReactNode[] {
  const parts: ReactNode[] = []
  const pattern = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g
  let last = 0
  for (const match of line.matchAll(pattern)) {
    const index = match.index ?? 0
    if (index > last) parts.push(line.slice(last, index))
    if (match[1] && match[2]) parts.push(<span className="tok-key" key={index}>{match[1]}</span>, match[2])
    else if (match[1]) parts.push(<span className="tok-string" key={index}>{match[1]}</span>)
    else if (match[3]) parts.push(<span className="tok-literal" key={index}>{match[3]}</span>)
    else parts.push(<span className="tok-number" key={index}>{match[4]}</span>)
    last = index + match[0].length
  }
  if (last < line.length) parts.push(line.slice(last))
  return parts
}

/** The session's source brief, rendered as a short Markdown note. */
export function SourcesDocument({ seed, subject }: { seed: string; subject: string }) {
  return (
    <div className="note-view">
      <h1>Source brief</h1>
      <p className="note-meta">Primary context for this session. It stays fixed until a new session starts.</p>
      <h2>Field context</h2>
      <blockquote>{seed}</blockquote>
      <h2>Subject of record</h2>
      <p>{subject || 'Not recorded yet. Complete the subject record in observations.md.'}</p>
      <h2>Method</h2>
      <ul>
        <li>Each operator instruction is treated as an attempt, not an outcome.</li>
        <li>Uncertain outcomes wait for an operator-generated calibration signal.</li>
        <li>Established observations are binding for the rest of the session.</li>
      </ul>
    </div>
  )
}
