export type CharacterOptionCategory =
  | 'archetype'
  | 'origin'
  | 'aptitude'
  | 'flaw'
  | 'bond'
  | 'ambition'

export type GenreTag =
  | 'science-fiction'
  | 'fantasy'
  | 'historical'
  | 'horror'
  | 'intrigue'
  | 'exploration'
  | 'survival'
  | 'mystery'

export interface IdentityDraft {
  name: string
  fieldName: string
  title: string
}

export interface CharacterOption {
  id: string
  category: CharacterOptionCategory
  label: string
  summary: string
  strength: string
  complication: string
  canon: string
  tags: readonly GenreTag[]
}

export type CharacterOptionSet = Readonly<Record<CharacterOptionCategory, readonly CharacterOption[]>>

export interface WorldToneOption {
  id: string
  label: string
  summary: string
  directive: string
  dangerLevel: 'measured' | 'serious' | 'severe'
}

export interface SessionPaceOption {
  id: string
  label: string
  summary: string
  directive: string
  sceneDensity: 'focused' | 'balanced' | 'expansive'
}

export interface CharacterDraft extends IdentityDraft {
  archetype: string
  origin: string
  aptitude: string
  flaw: string
  bond: string
  ambition: string
  worldTone: string
  sessionPace: string
}

export interface CharacterFieldDefinition {
  key: keyof IdentityDraft
  label: string
  placeholder: string
  help: string
  maxLength: number
}

export const identityFields: readonly CharacterFieldDefinition[] = [
  {
    key: 'name',
    label: 'Subject name',
    placeholder: 'Leyla Erden',
    help: 'The name used in records, dialogue, and formal introductions.',
    maxLength: 48,
  },
  {
    key: 'fieldName',
    label: 'Field name',
    placeholder: 'Optional callsign or familiar name',
    help: 'An optional callsign, epithet, alias, or name used by close associates.',
    maxLength: 32,
  },
  {
    key: 'title',
    label: 'Recorded title',
    placeholder: 'Doctor, Warden, Adept, Envoy…',
    help: 'A professional, social, military, religious, or scholarly designation.',
    maxLength: 40,
  },
] as const

export const archetypes: readonly CharacterOption[] = [
  {
    id: 'methodical-investigator', category: 'archetype', label: 'Methodical Investigator',
    summary: 'Builds conclusions from physical traces, testimony, and contradictions.',
    strength: 'Excels at reconstructing events and detecting inconsistencies.',
    complication: 'Careful analysis takes time and can become fixation.',
    canon: 'The subject is trained to preserve evidence, challenge assumptions, and reconstruct hidden sequences of events.',
    tags: ['mystery', 'intrigue', 'historical'],
  },
  {
    id: 'frontier-naturalist', category: 'archetype', label: 'Frontier Naturalist',
    summary: 'Studies dangerous ecosystems through observation, sampling, and direct exposure.',
    strength: 'Recognizes biological hazards and unusual environmental behavior.',
    complication: 'Scientific curiosity can outweigh personal safety.',
    canon: 'The subject has survived prolonged fieldwork among poorly understood organisms and climates.',
    tags: ['science-fiction', 'exploration', 'survival'],
  },
  {
    id: 'ritual-scholar', category: 'archetype', label: 'Ritual Scholar',
    summary: 'Treats occult practice as a disciplined system of symbols, costs, and repeatable laws.',
    strength: 'Can interpret rites, wards, sacred protocols, and supernatural contracts.',
    complication: 'Knowledge has attracted the notice of forces that remember its use.',
    canon: 'The subject studies ritual magic without assuming it is benevolent, metaphorical, or safe.',
    tags: ['fantasy', 'horror', 'mystery'],
  },
  {
    id: 'expedition-medic', category: 'archetype', label: 'Expedition Medic',
    summary: 'Keeps people alive when equipment, time, and certainty are scarce.',
    strength: 'Skilled in triage, anatomy, stabilisation, and reading physical distress.',
    complication: 'Carries responsibility for patients who could not be saved.',
    canon: 'The subject has treated severe injuries under hostile field conditions and understands the limits of improvised care.',
    tags: ['survival', 'science-fiction', 'historical'],
  },
  {
    id: 'court-envoy', category: 'archetype', label: 'Court Envoy',
    summary: 'Navigates protocol, leverage, reputation, and carefully chosen truths.',
    strength: 'Reads status, motive, and the consequences of public language.',
    complication: 'Past compromises give rivals material for coercion.',
    canon: 'The subject has represented powerful institutions in negotiations where etiquette could conceal mortal threats.',
    tags: ['intrigue', 'fantasy', 'historical'],
  },
  {
    id: 'salvage-specialist', category: 'archetype', label: 'Salvage Specialist',
    summary: 'Recovers value from ruins, wrecks, sealed systems, and abandoned places.',
    strength: 'Understands access mechanisms, structural hazards, and improvised tools.',
    complication: 'Has previously removed something that should have remained buried.',
    canon: 'The subject earns trust through practical recovery work and knows that apparently dead systems may still defend themselves.',
    tags: ['science-fiction', 'exploration', 'horror'],
  },
  {
    id: 'disgraced-commander', category: 'archetype', label: 'Disgraced Commander',
    summary: 'Retains operational discipline after losing rank, command, or public trust.',
    strength: 'Plans under pressure and recognizes tactical intent.',
    complication: 'Former subordinates and enemies remember the event that ended the command.',
    canon: 'The subject once held authority over lives and resources, and the record of that command remains contested.',
    tags: ['intrigue', 'survival', 'historical'],
  },
  {
    id: 'memory-cartographer', category: 'archetype', label: 'Memory Cartographer',
    summary: 'Maps altered recollections, inherited dreams, and places that retain experience.',
    strength: 'Can separate sensory memory from suggestion and identify missing intervals.',
    complication: 'Personal memories contain sections of uncertain ownership.',
    canon: 'The subject is trained to document memory as evidence while accepting that identity can be contaminated.',
    tags: ['science-fiction', 'horror', 'mystery'],
  },
] as const

export const origins: readonly CharacterOption[] = [
  {
    id: 'monastery-gardens', category: 'origin', label: 'Monastery Gardens',
    summary: 'Raised among medicinal beds, illuminated herbals, and vows spoken over seeds.',
    strength: 'Knows traditional remedies, old liturgies, and cultivated poisons.',
    complication: 'A broken vow still binds the subject to the old community.',
    canon: 'The subject learned observation and restraint in an isolated botanical order with guarded practices.',
    tags: ['fantasy', 'historical', 'mystery'],
  },
  {
    id: 'orbital-foundry', category: 'origin', label: 'Orbital Foundry Habitat',
    summary: 'Grew up where air, heat, pressure, and every gram of material were accounted for.',
    strength: 'Understands closed systems, maintenance culture, and resource discipline.',
    complication: 'Open skies and uncontrolled environments provoke unease.',
    canon: 'The subject was formed by a crowded industrial habitat where negligence endangered entire compartments.',
    tags: ['science-fiction', 'survival'],
  },
  {
    id: 'border-march', category: 'origin', label: 'Contested Border March',
    summary: 'Raised between rival laws, changing banners, and inherited grievances.',
    strength: 'Recognizes local power, coded loyalties, and the warning signs of violence.',
    complication: 'Both sides can plausibly call the subject a traitor.',
    canon: 'The subject learned early that maps, languages, and identities could change faster than families could flee.',
    tags: ['historical', 'fantasy', 'intrigue'],
  },
  {
    id: 'quarantine-generation', category: 'origin', label: 'Quarantine Generation',
    summary: 'Spent formative years inside medical cordons governed by emergency law.',
    strength: 'Understands contamination practice, ration systems, and institutional fear.',
    complication: 'Authorities retain sealed records about the subject’s exposure history.',
    canon: 'The subject survived an extended quarantine whose official explanation remains incomplete.',
    tags: ['horror', 'science-fiction', 'survival'],
  },
  {
    id: 'merchant-caravan', category: 'origin', label: 'Long-Road Caravan',
    summary: 'Learned languages, appraisal, and hospitality while moving between distant markets.',
    strength: 'Adapts quickly to unfamiliar customs and negotiates practical exchanges.',
    complication: 'An unpaid caravan debt is recognized across borders.',
    canon: 'The subject grew up among mobile traders who treated information, safe passage, and reputation as currency.',
    tags: ['historical', 'fantasy', 'exploration'],
  },
  {
    id: 'deep-ocean-enclave', category: 'origin', label: 'Deep-Ocean Enclave',
    summary: 'Raised beneath crushing water in a community dependent on absolute maintenance discipline.',
    strength: 'Remains functional in confinement, darkness, and structural emergencies.',
    complication: 'Certain low-frequency sounds trigger memories of a fatal pressure event.',
    canon: 'The subject comes from a submerged settlement where every wall carried the weight of the world outside.',
    tags: ['science-fiction', 'horror', 'survival'],
  },
  {
    id: 'fallen-dynasty', category: 'origin', label: 'House in Decline',
    summary: 'Inherited a respected name stripped of most wealth and protection.',
    strength: 'Knows heraldry, lineage, elite etiquette, and concealed family politics.',
    complication: 'The family name opens doors and awakens old claims in equal measure.',
    canon: 'The subject carries the education and obligations of a dynasty whose fall remains politically useful to others.',
    tags: ['intrigue', 'historical', 'fantasy'],
  },
  {
    id: 'archive-ward', category: 'origin', label: 'Archive Ward',
    summary: 'Educated by custodians of records after arriving without a verifiable past.',
    strength: 'Skilled with catalogues, provenance, dead languages, and document anomalies.',
    complication: 'The earliest file bearing the subject’s name is demonstrably forged.',
    canon: 'The subject was raised inside an archive whose keepers supplied knowledge but withheld the truth of that placement.',
    tags: ['mystery', 'historical', 'intrigue'],
  },
] as const

export const aptitudes: readonly CharacterOption[] = [
  {
    id: 'forensic-patience', category: 'aptitude', label: 'Forensic Patience',
    summary: 'Maintains attention through slow, repetitive, or emotionally charged examination.',
    strength: 'Finds small discrepancies and preserves procedural accuracy.',
    complication: 'May remain with a problem after the safe opportunity to leave has passed.',
    canon: 'The subject is unusually capable of sustained, methodical examination.',
    tags: ['mystery', 'science-fiction'],
  },
  {
    id: 'social-calibration', category: 'aptitude', label: 'Social Calibration',
    summary: 'Notices hierarchy, discomfort, concealed alliances, and changes in group mood.',
    strength: 'Reads negotiations and adapts presentation without surrendering intent.',
    complication: 'Constantly monitoring others makes uncomplicated trust difficult.',
    canon: 'The subject has learned to treat social behavior as consequential evidence.',
    tags: ['intrigue', 'historical'],
  },
  {
    id: 'field-engineering', category: 'aptitude', label: 'Field Engineering',
    summary: 'Repairs, bypasses, and constructs with incomplete tools and imperfect materials.',
    strength: 'Can judge mechanisms and improvise limited technical solutions.',
    complication: 'Improvised systems are temporary and often transfer risk elsewhere.',
    canon: 'The subject is practically competent with mechanisms but cannot create resources from nothing.',
    tags: ['science-fiction', 'survival', 'exploration'],
  },
  {
    id: 'occult-resonance', category: 'aptitude', label: 'Occult Resonance',
    summary: 'Perceives when places, objects, or words carry supernatural pressure.',
    strength: 'Can notice ritual boundaries and react to unseen influence.',
    complication: 'Perception does not grant control, and attention may be reciprocal.',
    canon: 'The subject has a genuine but imperfect sensitivity to supernatural forces.',
    tags: ['fantasy', 'horror'],
  },
  {
    id: 'crisis-command', category: 'aptitude', label: 'Crisis Command',
    summary: 'Turns confusion into immediate priorities when delay costs lives.',
    strength: 'Communicates clearly and makes defensible decisions under pressure.',
    complication: 'Decisiveness can be interpreted as domination outside emergencies.',
    canon: 'The subject has practiced directing people during severe, time-critical incidents.',
    tags: ['survival', 'intrigue'],
  },
  {
    id: 'adaptive-linguist', category: 'aptitude', label: 'Adaptive Linguist',
    summary: 'Builds working understanding of unfamiliar languages, symbols, and communication systems.',
    strength: 'Recognizes patterns and establishes basic communication quickly.',
    complication: 'Early interpretations remain fallible and culturally incomplete.',
    canon: 'The subject is trained to infer communication patterns without assuming fluency.',
    tags: ['exploration', 'historical', 'science-fiction'],
  },
  {
    id: 'steadfast-nerve', category: 'aptitude', label: 'Steadfast Nerve',
    summary: 'Functions despite fear, pain, isolation, or disturbing evidence.',
    strength: 'Resists panic and maintains deliberate action during terror.',
    complication: 'Others may mistake suppressed distress for indifference.',
    canon: 'The subject can act while afraid, but remains vulnerable to injury and trauma.',
    tags: ['horror', 'survival'],
  },
  {
    id: 'historical-instinct', category: 'aptitude', label: 'Historical Instinct',
    summary: 'Connects artifacts and customs to the societies that produced them.',
    strength: 'Identifies period, function, status, and likely cultural context.',
    complication: 'Analogy can mislead when encountering genuinely unprecedented cultures.',
    canon: 'The subject understands material history and treats objects as products of social systems.',
    tags: ['historical', 'mystery', 'fantasy'],
  },
] as const

export const flaws: readonly CharacterOption[] = [
  {
    id: 'compulsive-curiosity', category: 'flaw', label: 'Compulsive Curiosity',
    summary: 'Unanswered questions exert a pull stronger than prudence.',
    strength: 'Persists where others accept convenient explanations.',
    complication: 'May approach, open, read, or test what should be left undisturbed.',
    canon: 'The subject has repeatedly accepted personal risk to resolve uncertainty.',
    tags: ['mystery', 'horror', 'exploration'],
  },
  {
    id: 'authority-scar', category: 'flaw', label: 'Authority Scar',
    summary: 'Past institutional betrayal makes obedience feel dangerous.',
    strength: 'Questions coercive orders and notices abuses of procedure.',
    complication: 'Legitimate coordination can fail when trust in leadership is required.',
    canon: 'The subject’s relationship with formal authority was damaged by a consequential betrayal.',
    tags: ['intrigue', 'historical', 'science-fiction'],
  },
  {
    id: 'protective-reflex', category: 'flaw', label: 'Protective Reflex',
    summary: 'Moves to shield vulnerable people before fully assessing the situation.',
    strength: 'Acts when hesitation would abandon someone in danger.',
    complication: 'Can be manipulated through hostages, pleas, or apparent helplessness.',
    canon: 'The subject finds deliberate inaction during another person’s danger exceptionally difficult.',
    tags: ['survival', 'intrigue', 'horror'],
  },
  {
    id: 'forbidden-dependency', category: 'flaw', label: 'Forbidden Dependency',
    summary: 'Relies on a controlled medicine, ritual compound, symbiote, or stabilising procedure.',
    strength: 'Understands dosage, withdrawal, and clandestine supply networks.',
    complication: 'Loss of access will cause escalating impairment.',
    canon: 'The subject requires a restricted stabilising resource whose exact nature should fit the world.',
    tags: ['science-fiction', 'fantasy', 'horror'],
  },
  {
    id: 'unforgiven-oath', category: 'flaw', label: 'Unforgiven Oath',
    summary: 'A serious promise remains binding despite changed circumstances.',
    strength: 'Possesses a strong code and a reputation for commitment.',
    complication: 'Enemies can predict behavior by invoking the oath.',
    canon: 'The subject swore a specific, costly oath that has neither been fulfilled nor released.',
    tags: ['fantasy', 'historical', 'intrigue'],
  },
  {
    id: 'fractured-recall', category: 'flaw', label: 'Fractured Recall',
    summary: 'Certain memories are incomplete, contradictory, or vulnerable to false familiarity.',
    strength: 'Recognizes signs of memory alteration in others.',
    complication: 'Cannot always trust personal recollection as evidence.',
    canon: 'The subject knows that important parts of personal memory have been altered or removed.',
    tags: ['horror', 'science-fiction', 'mystery'],
  },
  {
    id: 'visible-outsider', category: 'flaw', label: 'Visible Outsider',
    summary: 'Accent, education, custom, or reputation marks the subject as foreign.',
    strength: 'Not bound by every local assumption or inherited loyalty.',
    complication: 'Faces suspicion, exclusion, and deliberate misinformation.',
    canon: 'The subject cannot easily pass as native to the principal society of the scenario.',
    tags: ['historical', 'fantasy', 'intrigue'],
  },
  {
    id: 'reckoning-delayed', category: 'flaw', label: 'Reckoning Delayed',
    summary: 'Appears calm during crisis but emotional consequences arrive later and without warning.',
    strength: 'Can postpone distress long enough to survive immediate danger.',
    complication: 'Delayed reactions may emerge during rest, intimacy, or later pressure.',
    canon: 'The subject’s composure is functional rather than effortless, and accumulated trauma has consequences.',
    tags: ['horror', 'survival'],
  },
] as const

export const bonds: readonly CharacterOption[] = [
  {
    id: 'missing-kin', category: 'bond', label: 'Missing Kin',
    summary: 'A close family member vanished under circumstances tied to the present investigation.',
    strength: 'Possesses private knowledge and a powerful reason to continue.',
    complication: 'Evidence involving the missing person is difficult to judge impartially.',
    canon: 'One of the unresolved disappearances concerns the subject’s family, a fact omitted from public records.',
    tags: ['mystery', 'horror'],
  },
  {
    id: 'former-rival', category: 'bond', label: 'Respected Rival',
    summary: 'A professional competitor remains the most reliable critic of the subject’s work.',
    strength: 'The relationship provides honest expertise and productive challenge.',
    complication: 'Mutual pride can turn cooperation into contest.',
    canon: 'The subject and a capable rival share history, respect, grievances, and unfinished work.',
    tags: ['intrigue', 'science-fiction', 'historical'],
  },
  {
    id: 'forbidden-fellowship', category: 'bond', label: 'Forbidden Fellowship',
    summary: 'Once belonged to a proscribed order, faith, research circle, or magical school.',
    strength: 'Knows the fellowship’s rites, codes, and internal disputes.',
    complication: 'Neither the fellowship nor its enemies consider the departure complete.',
    canon: 'The subject retains dangerous knowledge and personal ties from membership in a forbidden organisation.',
    tags: ['fantasy', 'intrigue', 'horror'],
  },
  {
    id: 'confidential-informant', category: 'bond', label: 'Confidential Informant',
    summary: 'Maintains a secret reporting relationship with an authority or resistance network.',
    strength: 'Can receive privileged information and discreet institutional support.',
    complication: 'Exposure would damage current relationships and personal safety.',
    canon: 'The subject has supplied secret reports to a faction whose agenda is not fully aligned with personal goals.',
    tags: ['intrigue', 'historical', 'science-fiction'],
  },
  {
    id: 'dependent-apprentice', category: 'bond', label: 'Dependent Apprentice',
    summary: 'A younger or less experienced person relies on the subject for instruction and protection.',
    strength: 'The apprentice offers loyalty, local perspective, and developing skill.',
    complication: 'The apprentice can act independently, make mistakes, or become leverage.',
    canon: 'The subject accepted responsibility for an apprentice with motives and judgments of their own.',
    tags: ['fantasy', 'historical', 'survival'],
  },
  {
    id: 'shared-survivor', category: 'bond', label: 'Shared Survivor',
    summary: 'Another person survived the same disaster and remembers it differently.',
    strength: 'Shares hard-earned trust and knowledge unavailable to outsiders.',
    complication: 'Contradictory memories threaten both the relationship and the accepted account.',
    canon: 'The subject and another survivor are permanently linked by a disaster whose facts remain disputed.',
    tags: ['horror', 'survival', 'mystery'],
  },
  {
    id: 'inherited-companion', category: 'bond', label: 'Inherited Companion',
    summary: 'A strange animal, construct, relic intelligence, or household spirit was left in the subject’s care.',
    strength: 'The companion has specialised senses, knowledge, or access.',
    complication: 'Its loyalty, interpretation of orders, and original purpose are not identical.',
    canon: 'The subject is custodian of an independently motivated nonhuman companion inherited from someone absent.',
    tags: ['fantasy', 'science-fiction', 'exploration'],
  },
  {
    id: 'enemy-with-mercy', category: 'bond', label: 'Enemy Owed Mercy',
    summary: 'A dangerous adversary once spared the subject for reasons never explained.',
    strength: 'The enemy may permit communication where others receive violence.',
    complication: 'The unpaid mercy carries an expectation that can be called in.',
    canon: 'A capable enemy deliberately spared the subject and regards that decision as an unfinished transaction.',
    tags: ['intrigue', 'fantasy', 'historical'],
  },
] as const

export const ambitions: readonly CharacterOption[] = [
  {
    id: 'publish-the-truth', category: 'ambition', label: 'Establish the Truth',
    summary: 'Produce evidence strong enough that no institution can quietly erase the findings.',
    strength: 'Values corroboration, provenance, and durable records.',
    complication: 'May endanger witnesses by insisting on a complete public account.',
    canon: 'The subject seeks a defensible truth that can survive censorship, denial, and personal bias.',
    tags: ['mystery', 'intrigue', 'science-fiction'],
  },
  {
    id: 'restore-a-home', category: 'ambition', label: 'Restore a Lost Home',
    summary: 'Recover a settlement, estate, habitat, homeland, or sanctuary thought beyond saving.',
    strength: 'Possesses deep historical and emotional investment in a place.',
    complication: 'Restoration may preserve old injustices or require impossible sacrifices.',
    canon: 'The subject intends to reclaim and rebuild a lost home rather than merely mourn it.',
    tags: ['historical', 'fantasy', 'survival'],
  },
  {
    id: 'break-the-cycle', category: 'ambition', label: 'Break the Inheritance',
    summary: 'End a curse, feud, experiment, doctrine, or recurring catastrophe passed between generations.',
    strength: 'Studies long patterns and refuses fatalistic explanations.',
    complication: 'Breaking the cycle may also destroy benefits others depend upon.',
    canon: 'The subject is determined to end a repeating harm embedded in family, institution, or world.',
    tags: ['fantasy', 'horror', 'historical'],
  },
  {
    id: 'recover-the-vanished', category: 'ambition', label: 'Recover the Vanished',
    summary: 'Find missing people and determine whether return remains possible or desirable.',
    strength: 'Maintains focus through uncertainty and resists convenient declarations of death.',
    complication: 'May refuse necessary closure or misunderstand what has returned.',
    canon: 'The subject’s principal objective is the recovery of missing people, not merely explanation of their disappearance.',
    tags: ['horror', 'mystery', 'exploration'],
  },
  {
    id: 'master-forbidden-law', category: 'ambition', label: 'Master a Forbidden Law',
    summary: 'Understand and safely wield a phenomenon officially judged too dangerous to study.',
    strength: 'Accepts intellectual difficulty and challenges inherited limits.',
    complication: 'Mastery can become indistinguishable from dependence or corruption.',
    canon: 'The subject seeks working command of a prohibited scientific or supernatural principle.',
    tags: ['science-fiction', 'fantasy', 'horror'],
  },
  {
    id: 'earn-exoneration', category: 'ambition', label: 'Earn Exoneration',
    summary: 'Prove innocence, expose a false account, or make restitution for a genuine failure.',
    strength: 'Has reason to revisit evidence others consider settled.',
    complication: 'The pursuit may be driven as much by reputation as justice.',
    canon: 'The subject carries public blame and seeks a resolution that cannot be achieved through simple denial.',
    tags: ['intrigue', 'historical', 'mystery'],
  },
  {
    id: 'found-a-sanctuary', category: 'ambition', label: 'Found a Sanctuary',
    summary: 'Create a durable refuge for people, knowledge, or species threatened with extinction.',
    strength: 'Thinks in terms of systems, continuity, and collective survival.',
    complication: 'Every sanctuary creates borders, rules, and difficult decisions about admission.',
    canon: 'The subject aims to establish a lasting refuge, accepting that protection requires governance and resources.',
    tags: ['survival', 'science-fiction', 'fantasy'],
  },
  {
    id: 'choose-own-legacy', category: 'ambition', label: 'Choose a Legacy',
    summary: 'Escape a destiny imposed by lineage, prophecy, manufacture, or institutional design.',
    strength: 'Resists roles presented as inevitable.',
    complication: 'Rejecting the assigned role may harm people who prepared their lives around it.',
    canon: 'The subject intends to define a personal legacy against powerful claims of predetermined purpose.',
    tags: ['fantasy', 'science-fiction', 'intrigue'],
  },
] as const

export const worldTones: readonly WorldToneOption[] = [
  {
    id: 'grounded-mystery', label: 'Grounded Mystery', dangerLevel: 'serious',
    summary: 'Evidence matters, explanations are discoverable, and extraordinary claims require support.',
    directive: 'Keep causes coherent and clues recoverable. Use ambiguity without making investigation arbitrary.',
  },
  {
    id: 'gothic-dread', label: 'Gothic Dread', dangerLevel: 'severe',
    summary: 'Old institutions, intimate secrets, bodily unease, and supernatural costs shape the world.',
    directive: 'Emphasise atmosphere, legacy, temptation, and consequential horror without relying on constant shock.',
  },
  {
    id: 'frontier-survival', label: 'Frontier Survival', dangerLevel: 'severe',
    summary: 'Environment, scarcity, distance, and preparation are as dangerous as deliberate enemies.',
    directive: 'Track supplies, injuries, exposure, travel time, and the practical consequences of field decisions.',
  },
  {
    id: 'court-intrigue', label: 'Court Intrigue', dangerLevel: 'serious',
    summary: 'Reputation, obligation, factional conflict, and selective truth drive consequential social play.',
    directive: 'Give every faction credible interests. Let promises, witnesses, etiquette, and public perception persist.',
  },
  {
    id: 'mythic-wonder', label: 'Mythic Wonder', dangerLevel: 'serious',
    summary: 'The world contains beauty and awe large enough to inspire devotion, rivalry, and fear.',
    directive: 'Present the extraordinary with sensory specificity and firm laws; wonder must not erase danger or agency.',
  },
  {
    id: 'pulp-expedition', label: 'Pulp Expedition', dangerLevel: 'measured',
    summary: 'Discovery, hazardous ruins, daring reversals, and vivid locations take priority.',
    directive: 'Maintain impartial consequences while favoring momentum, legible stakes, and frequent material discoveries.',
  },
  {
    id: 'bleak-cosmic', label: 'Cosmic Isolation', dangerLevel: 'severe',
    summary: 'Human systems confront phenomena vast, indifferent, and only partially comprehensible.',
    directive: 'Preserve meaningful local choices even when ultimate explanations exceed human scale.',
  },
  {
    id: 'hope-under-pressure', label: 'Hope Under Pressure', dangerLevel: 'serious',
    summary: 'Loss is real, but trust, solidarity, and repair can create earned improvements.',
    directive: 'Allow severe consequences without treating cruelty as wisdom or hope as automatic success.',
  },
] as const

export const sessionPaces: readonly SessionPaceOption[] = [
  {
    id: 'compact', label: 'Compact', sceneDensity: 'focused',
    summary: 'Short observations, rapid turns, and minimal recap.',
    directive: 'Use concise sensory description and resolve one immediate beat per response. Preserve depth through details, not length.',
  },
  {
    id: 'balanced', label: 'Balanced', sceneDensity: 'balanced',
    summary: 'A steady mix of investigation, dialogue, travel, danger, and reflection.',
    directive: 'Use moderate response length. Let scenes breathe while ending at a clear point for the next instruction.',
  },
  {
    id: 'immersive', label: 'Immersive', sceneDensity: 'expansive',
    summary: 'Rich environmental detail, layered conversations, artifacts, and slower discovery.',
    directive: 'Develop scenes at length with tactile detail and subtext, while avoiding repetition or unsolicited action menus.',
  },
] as const

export const characterOptionsByCategory: CharacterOptionSet = {
  archetype: archetypes,
  origin: origins,
  aptitude: aptitudes,
  flaw: flaws,
  bond: bonds,
  ambition: ambitions,
}

export const emptyCharacterDraft: CharacterDraft = {
  name: '',
  fieldName: '',
  title: '',
  archetype: '',
  origin: '',
  aptitude: '',
  flaw: '',
  bond: '',
  ambition: '',
  worldTone: 'grounded-mystery',
  sessionPace: 'balanced',
}

export function findCharacterOption(category: CharacterOptionCategory, id: string): CharacterOption | undefined {
  return characterOptionsByCategory[category].find((option) => option.id === id)
}

export function buildCharacterContext(draft: CharacterDraft, options: CharacterOptionSet = characterOptionsByCategory): string {
  const identity = [draft.title, draft.name || 'Unnamed subject'].filter(Boolean).join(' ')
  const fieldName = draft.fieldName ? `Field name: ${draft.fieldName}.` : ''
  const selections = (Object.keys(options) as CharacterOptionCategory[])
    .map((category) => options[category].find((option) => option.id === draft[category]))
    .filter((option): option is CharacterOption => Boolean(option))
  const tone = worldTones.find((option) => option.id === draft.worldTone)
  const pace = sessionPaces.find((option) => option.id === draft.sessionPace)

  return [
    `Subject: ${identity}. ${fieldName}`.trim(),
    ...selections.map((option) => `${option.category}: ${option.label}. ${option.canon} Strength: ${option.strength} Cost: ${option.complication}`),
    tone ? `World tone: ${tone.label}. ${tone.directive}` : '',
    pace ? `Session pace: ${pace.label}. ${pace.directive}` : '',
    'Treat these selections as binding canon. Strengths expand plausible actions but never guarantee success; complications must create fair, persistent consequences.',
  ].filter(Boolean).join('\n')
}
