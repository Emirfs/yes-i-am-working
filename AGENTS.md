# Repository Guidance

- Keep the visible product language professional and research-oriented. Do not expose game terminology in window titles, navigation, notifications, or persisted filenames.
- Keep provider commands in the Electron main process. Never expose arbitrary command execution to the renderer.
- Preserve `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, and `shell: false` unless a reviewed security requirement proves otherwise.
- Use English for code, comments, commits, and pull requests.
- Run `npm run lint`, `npm test`, `npm run build` and `npm run smoke` before committing.
