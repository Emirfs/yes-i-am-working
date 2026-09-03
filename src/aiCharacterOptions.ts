import type { CharacterOption, CharacterOptionCategory, CharacterOptionSet, IdentityDraft } from './characterData'

const categories: readonly CharacterOptionCategory[] = ['archetype', 'origin', 'aptitude', 'flaw', 'bond', 'ambition']

export function buildOptionPrompt(identity: IdentityDraft): string {
  return `You design grounded protagonist choices for a persistent Turkish text adventure.
The player has created this identity:
- Name: ${identity.name.trim()}
- Familiar name: ${identity.fieldName.trim() || '(none)'}
- Title or occupation: ${identity.title.trim() || '(unspecified)'}

Create exactly 3 distinct, mutually meaningful options for each category: archetype, origin, aptitude, flaw, bond, ambition. Tailor every option to this identity without deciding the world or starting the story. Strengths must enable plausible actions but never guarantee success. Complications must create playable, lasting costs. Bonds must name or clearly describe another person, group, place, or oath.

Return only valid JSON with the six category keys. Every value is an array of exactly 3 objects with string fields: label, summary, strength, complication, canon. Write all player-facing text in Turkish. Do not use markdown or add commentary.`
}

function extractJson(output: string): unknown {
  const fenced = output.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1]
  const candidate = fenced || output.slice(output.indexOf('{'), output.lastIndexOf('}') + 1)
  return JSON.parse(candidate)
}

export function parseCharacterOptions(output: string): CharacterOptionSet {
  const parsed = extractJson(output)
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Yapay zekâ geçerli bir seçenek dosyası döndürmedi.')

  return Object.fromEntries(categories.map((category) => {
    const raw = (parsed as Record<string, unknown>)[category]
    if (!Array.isArray(raw) || raw.length !== 3) throw new Error(`Yapay zekâ ${category} için üç seçenek döndürmedi.`)
    const options = raw.map((value, index): CharacterOption => {
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`Geçersiz ${category} seçeneği.`)
      const record = value as Record<string, unknown>
      const fields = ['label', 'summary', 'strength', 'complication', 'canon'] as const
      if (fields.some((field) => typeof record[field] !== 'string' || !(record[field] as string).trim())) throw new Error(`Eksik ${category} seçeneği alanı.`)
      return {
        id: `ai-${category}-${index}`,
        category,
        label: (record.label as string).trim(),
        summary: (record.summary as string).trim(),
        strength: (record.strength as string).trim(),
        complication: (record.complication as string).trim(),
        canon: (record.canon as string).trim(),
        tags: [],
      }
    })
    return [category, options]
  })) as unknown as CharacterOptionSet
}
