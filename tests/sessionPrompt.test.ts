import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildTurnPrompt, fitTranscript, maxPromptLength, signalRequiredMarker, starterPrompt } from '../src/sessionPrompt.ts'
import type { TranscriptEntry } from '../src/sessionPrompt.ts'

const entry = (role: TranscriptEntry['role'], text: string): TranscriptEntry => ({ role, text, time: '00:00:00' })

test('short transcripts are passed through whole, without system lines', () => {
  const story = fitTranscript([entry('system', 'boot'), entry('assistant', 'A cold wind.'), entry('operator', 'Look up')], 10000)
  assert.equal(story, 'Observation: A cold wind.\n\nOperator: Look up')
})

test('long sessions stay under the prompt limit and keep the opening and the latest turn', () => {
  const transcript = [entry('assistant', 'OPENING the salt staircase')]
  for (let turn = 0; turn < 400; turn++) {
    transcript.push(entry('operator', `move ${turn}`), entry('assistant', `observation ${turn} ${'x'.repeat(900)}`))
  }
  transcript.push(entry('operator', 'LATEST move'))
  const prompt = buildTurnPrompt({ scenario: 'seed', profileContext: 'profile', transcript, instruction: 'Operator instruction: go' })
  assert.ok(prompt.length <= maxPromptLength, `prompt is ${prompt.length} characters`)
  assert.ok(prompt.includes('OPENING the salt staircase'))
  assert.ok(prompt.includes('Operator: LATEST move'))
  assert.ok(prompt.includes('Earlier observations omitted'))
  assert.ok(!prompt.includes('observation 0 '))
  assert.ok(prompt.endsWith('Operator instruction: go'))
})

test('the first turn has no transcript section', () => {
  const prompt = buildTurnPrompt({ scenario: 'seed', profileContext: 'profile', instruction: 'This is the first turn.' })
  assert.ok(prompt.startsWith(starterPrompt))
  assert.ok(!prompt.includes('Session transcript'))
})

test('the game-master rules name the exact signal marker', () => {
  assert.ok(starterPrompt.includes(`end with the exact marker ${signalRequiredMarker}.`))
})
