# yes-i-am-working — project map

Status: active
Stack: Electron 45 + React 19 + TypeScript 6, built with Vite 8. Target: desktop (developed on Windows).
Node.js 24 or newer.

A desktop app whose visible face is an AI research and code-analysis workbench. Underneath, the selected **local AI
CLI** runs an immersive text adventure, narrated in Turkish.

Provider authentication belongs to the installed CLI's own subscription login; the app never reads or stores provider
credentials. No API keys are needed.

## Running

| Command | What it does |
|---|---|
| `npm install` | Installs dependencies (the Electron binary download is approved in `allowScripts`) |
| `npm run dev` | Vite + Electron together (development, `--dev`) |
| `npm run dev:web` | Renderer only, in the browser, port 5174 (`?demo=session`, `signal`, `setup` or `choices` loads a sample) |
| `npm run build` | `tsc -b` + Vite production build into `dist/` |
| `npm start` | Runs Electron against the built `dist/` |
| `npm test` | Unit tests (`node --test tests/*.test.ts`) |
| `npm run smoke` | Electron smoke test against the built `dist/` |
| `npm run screenshots` | Regenerates `docs/images/` from Electron with the sample sessions |
| `npm run lint` | oxlint |

CI (`.github/workflows/ci.yml`) runs lint, test, build and smoke on Windows for pull requests and pushes to `main`.

## Files

| File | Job |
|---|---|
| `electron/main.cjs` | Main process: window hardening, allow-listed provider processes, output parsing |
| `electron/preload.cjs` | Narrow IPC bridge exposed to the renderer |
| `src/main.tsx`, `App.tsx` | React renderer entry and the workbench UI |
| `src/sessionPrompt.ts` | Game-master rules, world seeds, prompt assembly, transcript trimming |
| `src/CharacterSetup.tsx` | Character/scenario setup screen |
| `src/ObservationContent.tsx` | Renders the generated narration |
| `src/CalibrationGauge.tsx`, `DocumentViews.tsx` | Signal gauge; `context.json` and `sources.md` views |
| `src/dev/demoSessions.ts` | Development-only sample sessions, never bundled |
| `src/index.css` | Design tokens (colours, type stacks); `App.css` shell, `CharacterSetup.css` subject record |
| `scripts/smoke.cjs` | Smoke test for the built app |
| `scripts/screenshots.cjs` | README screenshots from Electron |
| `tests/` | Unit tests |
| `vite.config.ts`, `tsconfig*.json` | Build configuration (relative `base`, build-only CSP) |
| `docs/images/` | README screenshots (`npm run screenshots`, real Electron window) |
| `dist/` | Generated renderer output — never committed |
| `AGENTS.md` | Repository working rules |

## Providers

| Provider | Invocation |
|---|---|
| OpenAI Codex CLI | `codex exec --json --sandbox read-only` |
| Claude Code | `claude -p --output-format json --permission-mode plan` |
| Google Antigravity | `agy --output-format stream-json --mode plan --sandbox` |

At least one provider CLI must be installed and signed in.

## Watch out

- **The renderer has no direct Node.js access**; everything goes through the narrow IPC bridge in `preload.cjs`, and
  the main process only answers IPC from the app's own page.
- Provider processes run **without a shell** and in read-only / plan / sandbox modes. Do not loosen this.
- The provider list is an allow-list; adding a CLI is an explicit decision in `electron/main.cjs`.
- `maxPromptLength` in `src/sessionPrompt.ts` must match the limit in `electron/main.cjs`.
- `dist/` is generated output and is never committed.
