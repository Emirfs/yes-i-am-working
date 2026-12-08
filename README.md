<h1 align="center">Yes, I Am Working</h1>

<p align="center">
  <b>A discreet desktop narrative experience presented as a professional AI research workbench.</b><br>
  To anyone walking past your desk, you are deep in a context-analysis session. You are actually exploring a salt-desert staircase that is on no survey map.
</p>

<p align="center">
  <a href="https://github.com/Emirfs/yes-i-am-working/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Emirfs/yes-i-am-working/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Electron 45" src="https://img.shields.io/badge/Electron-45-47848F?logo=electron&logoColor=white">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white">
  <img alt="No API keys" src="https://img.shields.io/badge/API%20keys-none-success">
  <img alt="License: Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue">
</p>

<p align="center">
  <img src="docs/images/workbench-session.png" alt="The Yield Research workbench: an IDE-style window with an explorer, a live research note full of narrative 'model observations', a terminal prompt and a runtime inspector" width="900">
</p>

## The joke

Every AI tool today looks the same: an editor, a file tree, a terminal, a panel that says *Provider active*, and a lot
of confident text scrolling by. So here is one more.

**Yield Research — Context Analysis Workbench** has all of it: menus, an explorer with `observations.md` and
`context.json`, line numbers, a minimap, `PROBLEMS 0`, a `Secure local runtime` badge, gauges for *Session memory* and
*Source confidence*, and a PowerShell prompt at the bottom waiting for your next *research instruction*.

Under the hood it is a **persistent, impartial tabletop-style text adventure**, run by the AI coding CLI you already pay
for. Your "research instructions" are your character's actions. The "model observations" are the game master
describing what happens next. And when the outcome is uncertain, the workbench politely asks you to press **CAL** to
generate a *resolution signal* — which is a d20, but it would never call itself that.

| What a colleague sees | What is actually going on |
|---|---|
| Subject synthesis / profile calibration | Character creation |
| `OPERATOR INPUT` | Your move |
| `MODEL OBSERVATION` | The game master's narration |
| `CAL` → `SIG 14` | A d20 roll (cryptographically fair) |
| `Çözümleme: 14 — …` (resolution) | The result of that roll |
| Session memory 18% · Observation depth 42% | Pure set dressing |

> [!NOTE]
> It is a playful side project about how "productive" AI tooling looks from the outside. Please don't use it to
> mislead anyone who is paying for your time. The story text is written in Turkish; the interface is in English.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/images/subject-setup.png" alt="Subject synthesis: identity record form with name, field name and recorded title"></td>
    <td width="50%"><img src="docs/images/subject-choices.png" alt="Role record: choice cards, each with a capability and a cost"></td>
  </tr>
  <tr>
    <td><b>Subject synthesis.</b> Create an identity; the selected AI then writes choices tailored to it.</td>
    <td><b>Role record.</b> Every capability comes with a persistent cost. Eight steps from identity to protocol.</td>
  </tr>
</table>

<sub>Screenshots are from the real React renderer served by Vite in a headless browser. Because the browser has no
Electron bridge to the AI CLIs, the session state was seeded: the choice cards show the built-in option catalogue
instead of freshly generated ones, and the transcript in the hero image is a sample written for the screenshot.</sub>

## Features

- **Bring your own subscription.** Works with **OpenAI Codex CLI**, **Claude Code** or **Google Antigravity** (`agy`),
  using the login those CLIs already have. No API keys are read, stored or required.
- **An impartial game master.** Actions are *attempts*, never automatic successes. The prompt asks the model to allow
  failure, injury, capture and death, give NPCs their own motives and the ability to lie or refuse, and never retcon
  established facts to please the player.
- **Persistent worlds.** Each session starts from one of eleven seeds (a flooded city with impossible radio signals, a
  generation ship that woke up centuries early, a museum whose paintings document events that haven't happened yet…)
  and keeps geography, factions, injuries, promises and possessions consistent.
- **AI-written character creation.** Identity → role → origin → aptitude → fault → bond → drive → protocol. The model
  generates three options per category for *your* character; every strength has a cost.
- **Tone and pace controls.** World tones from *Grounded Mystery* and *Court Intrigue* to *Gothic Dread* and *Cosmic
  Isolation*; pace from *Compact* to *Immersive*.
- **Fair resolution signals.** The model decides when a check is needed (`[[SIGNAL_REQUIRED]]`); the app — not the
  model — generates the number with `crypto.getRandomValues` and rejection sampling, so the d20 has no modulo bias and
  the model is told never to re-roll it.
- **Convincing camouflage.** IDE layout, terminal history with ↑/↓, `Ctrl+K` to jump to the prompt, a runtime inspector,
  status bar, and no game vocabulary in the window title, menus or saved data.
- **Autosave.** The session lives in `localStorage`; *New session* rolls a fresh world.
- **Long sessions keep going.** When the story outgrows the prompt budget, the opening observation and the most recent
  turns are kept and the middle is dropped with a note that it is still canon, so a long campaign never hits the limit.

## How it works

```mermaid
flowchart LR
    UI["React renderer<br/>(workbench UI)"] -- "runProvider({ provider, prompt })" --> PRE["preload.cjs<br/>contextBridge"]
    PRE -- "ipc: provider:run" --> MAIN["Electron main<br/>main.cjs"]
    MAIN -- "spawn, shell: false<br/>prompt via stdin" --> CLI{"allow-listed CLI"}
    CLI --> C1["codex exec --json<br/>--sandbox read-only"]
    CLI --> C2["claude -p --output-format json<br/>--permission-mode plan"]
    CLI --> C3["agy --output-format stream-json<br/>--mode plan --sandbox"]
    C1 & C2 & C3 -- "JSONL / JSON" --> MAIN
    MAIN -- "extracted final message" --> UI
```

Each turn, the renderer assembles a prompt from four parts (`src/sessionPrompt.ts`): the game-master rules, the
persistent world seed, the binding character profile, and the session transcript (trimmed to fit) plus your latest
instruction. The Electron main process pipes
it to the selected CLI over stdin and parses the provider-specific output (Codex `item.completed` events, Antigravity
`result` events, Claude JSON). If the reply contains `[[SIGNAL_REQUIRED]]`, the marker is stripped and the **CAL**
button lights up; the next call carries your signal and asks the model to resolve the pending action.

### Security model

Running other programs from a desktop app deserves care, so the bridge is intentionally narrow:

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` — the renderer has no Node.js access.
- The renderer can only call `runProvider`; it cannot choose a binary or arguments. Providers are a fixed allow-list in
  `electron/main.cjs`, and the main process only answers IPC from the app's own page.
- Processes are spawned with `shell: false`, in the app's `userData` directory, and only in **read-only / plan /
  sandbox** modes — the model can talk, not edit files. Running providers are killed when the app quits.
- The built renderer has a strict Content-Security-Policy (no network, no inline scripts), and the window refuses
  navigation and new windows.
- Prompts are capped at 120,000 characters and provider runs time out after five minutes.

## Quick start

Requirements: Node.js 24+ and at least one authenticated provider CLI (`codex`, `claude` or `agy`). On Windows the
app runs `codex.exe`, `claude.exe` and `%LOCALAPPDATA%\agy\bin\agy.exe`; on macOS and Linux it runs `codex`, `claude`
and `agy` from your `PATH`.

```bash
git clone https://github.com/Emirfs/yes-i-am-working.git
cd yes-i-am-working
npm install
npm run dev          # Vite + Electron together
```

Then: pick a provider in the **RUNTIME** panel, fill in the identity record, press **Generate choices**, walk through
the eight steps and press **Start world**. Type your actions into the terminal. When asked, press **CAL**.

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server + Electron window (`--dev` points Electron at `localhost:5173`) |
| `npm run dev:web` | Renderer only in the browser (UI work; the AI bridge is unavailable) |
| `npm run build` | Type-check and build the renderer into `dist/` |
| `npm start` | Run Electron against the built renderer in `dist/` |
| `npm test` | Unit tests for prompt assembly (`node --test`) |
| `npm run smoke` | Start the built app in a hidden window and check the renderer, CSP and IPC bridge |
| `npm run lint` | oxlint |

CI runs lint, tests, build and the smoke test on Windows for every pull request.

## Project layout

```text
electron/main.cjs          provider allow-list, process spawning, output parsing
electron/preload.cjs       the single IPC method exposed to the renderer
scripts/smoke.cjs          Electron smoke test for the built app
src/App.tsx                workbench UI, turn loop, resolution signals
src/sessionPrompt.ts       game-master rules, world seeds, prompt assembly and transcript trimming
src/CharacterSetup.tsx     eight-step subject synthesis
src/aiCharacterOptions.ts  prompt + strict JSON parsing for AI-generated choices
src/characterData.ts       built-in options, world tones, session pace, profile → prompt
src/ObservationContent.tsx renders narration (headings, quotes, resolution callouts)
tests/                     unit tests
```

## License

[Apache License 2.0](LICENSE) © 2026 Emir Furkan Sarı
