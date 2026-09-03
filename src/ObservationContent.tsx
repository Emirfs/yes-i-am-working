import './ObservationContent.css'

function cleanInlineMarkdown(text: string) {
  return text.replace(/^\*\*(.+)\*\*$/, '$1')
}

export function ObservationContent({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean)

  return <div className="observation-content">{blocks.map((block, index) => {
    if (/^(\*\*)?(Çözümleme|Resolution):/i.test(block)) return <aside className="resolution" key={index}>{cleanInlineMarkdown(block)}</aside>
    if (/^\*\*.+\*\*$/.test(block) && !block.includes('\n')) return <h2 key={index}>{cleanInlineMarkdown(block)}</h2>
    if (block.split('\n').every((line) => line.startsWith('>'))) return <blockquote key={index}>{block.split('\n').map((line) => line.replace(/^>\s?/, '')).join('\n')}</blockquote>
    return <p key={index}>{block}</p>
  })}</div>
}
