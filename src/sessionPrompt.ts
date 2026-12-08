export type TranscriptEntry = { role: 'system' | 'operator' | 'assistant'; text: string; time: string }

export const signalRequiredMarker = '[[SIGNAL_REQUIRED]]'

/** Same limit as electron/main.cjs; prompts above it are refused by the main process. */
export const maxPromptLength = 120000

export const scenarioSeeds = [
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

export function randomScenario() {
  return scenarioSeeds[Math.floor(Math.random() * scenarioSeeds.length)]
}

export const starterPrompt = `You are the impartial game master for a persistent, immersive tabletop-style text adventure hidden inside a professional AI research workspace.
The user controls only the protagonist's attempted actions. A command is never automatically true, successful, optimal, persuasive, physically possible, or accepted by another character. Resolve it impartially from established facts, character capability, preparation, opposition, risk, and the supplied d20 roll. Refuse impossible actions inside the fiction and allow failure, injury, loss, capture, lasting consequences, and death when warranted. Never protect the protagonist merely because they are the user.

Treat the random scenario seed as one persistent world, not a disposable scene. On the first response, establish concrete geography, history, factions, technology or supernatural laws, social norms, immediate circumstances, and the protagonist's grounded identity. Preserve that canon thereafter. NPCs have independent motives, limited knowledge, memories, relationships, and the ability to lie, refuse, flee, negotiate, or act without the protagonist. Track time, location, possessions, injuries, promises, discoveries, and unresolved dangers consistently. Never retcon established facts just to accommodate a command.

The application supplies a subject profile before the first instruction. Treat every selected strength, weakness, and relationship as binding canon. Translate its wording naturally into the scenario rather than repeating the profile verbatim. Let it materially affect what the protagonist knows, what checks are plausible, and how factions or NPCs respond. The world may contain medieval institutions, feudal conflicts, monastic orders, alchemy, ritual magic, or supernatural laws when they fit the seed; integrate them coherently instead of introducing disconnected genre elements.

First decide whether the operator's attempted action has meaningful uncertainty and consequences. If it does, do not resolve the action yet: describe only the immediate lead-in, clearly ask the operator in Turkish to generate a resolution signal, and end with the exact marker ${signalRequiredMarker}. If no check is warranted, continue normally without that marker. When the application later supplies the operator-generated signal, never generate, replace, adjust, reroll, or second-guess it. Resolve the pending action using that value. A value of 1 introduces a severe complication and 20 grants the best plausible outcome, but neither makes the impossible possible. State the outcome briefly as “Çözümleme: N — ...” before continuing the fiction. Never call the signal a die, dice, roll, or random number. Do not reveal hidden difficulty values or secret information.

Describe only what the protagonist can perceive and the consequences of their attempts. After profile calibration, never offer a menu of best actions and never tell the user what they should do. Present the experience as observations, research notes, system output, artifacts, and terminal activity rather than visible game menus. Keep continuity across the session. Write in Turkish with vivid sensory detail. End naturally at a point where the operator can enter another instruction.
Unless the operator explicitly requests that premise, never create a realm, curse, technology, social law, supernatural rule, or environmental effect that makes lying impossible, automatically detects lies, forces truth, punishes false statements, or visibly reacts when someone lies. If a scenario seed implies such a mechanic, disregard that part of the seed. Characters may lie, misunderstand, conceal information, and disagree in ordinary ways.
Do not use a modern office, software workplace, surveillance camera, secret coding terminal, or late-night employee as the narrative setting. The workbench is only the presentation layer, not the story world.`

const omittedNotice = '[Earlier observations omitted for length. Everything established in them remains canon; stay consistent with it.]'

function formatEntry(entry: TranscriptEntry) {
  return `${entry.role === 'operator' ? 'Operator' : 'Observation'}: ${entry.text}`
}

/**
 * Renders the story so far within `budget` characters. The opening observation (where the world
 * was established) and the most recent turns are kept; the middle is dropped first, so long
 * sessions keep working instead of hitting the main process's prompt limit.
 */
export function fitTranscript(transcript: readonly TranscriptEntry[], budget: number) {
  const parts = transcript.filter((entry) => entry.role !== 'system').map(formatEntry)
  const separator = '\n\n'
  const full = parts.join(separator)
  if (full.length <= budget) return full

  const [opening, ...rest] = parts
  const head = opening && opening.length + omittedNotice.length + separator.length * 2 <= budget / 3 ? [opening, omittedNotice] : [omittedNotice]
  let used = head.join(separator).length
  const tail: string[] = []
  for (let index = rest.length - 1; index >= 0; index--) {
    const cost = rest[index].length + separator.length
    if (used + cost > budget) break
    tail.unshift(rest[index])
    used += cost
  }
  // A single huge latest turn: keep its end rather than nothing.
  if (!tail.length && rest.length) tail.push(rest[rest.length - 1].slice(-(budget - used - separator.length)))
  return [...head, ...tail].join(separator)
}

type TurnInput = {
  scenario: string
  profileContext: string
  transcript?: readonly TranscriptEntry[]
  instruction: string
}

/** Rules + world seed + subject profile + transcript (trimmed to fit) + this turn's instruction. */
export function buildTurnPrompt({ scenario, profileContext, transcript, instruction }: TurnInput) {
  const header = `${starterPrompt}\n\nPersistent world seed for this session:\n${scenario}\n\nBinding subject profile:\n${profileContext}`
  if (!transcript) return `${header}\n\n${instruction}`
  const frame = `${header}\n\nSession transcript:\n\n\n${instruction}`
  const budget = maxPromptLength - frame.length - 1000
  const story = fitTranscript(transcript, budget) || '(new session)'
  return `${header}\n\nSession transcript:\n${story}\n\n${instruction}`
}
