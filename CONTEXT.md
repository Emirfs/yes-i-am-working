# Project Context

## Purpose

Yes, I Am Working is an Electron desktop application whose visible interface resembles an AI research and code-analysis workbench. Beneath that interface, a selected local AI CLI generates and continues an immersive Turkish text narrative.

## Architecture

- `src/`: React renderer and workbench interface.
- `electron/main.cjs`: allowlisted provider process execution and response parsing.
- `electron/preload.cjs`: narrow IPC bridge exposed to the renderer.
- `dist/`: generated renderer output; never commit.

## Providers

- OpenAI Codex CLI through `codex exec`.
- Claude Code through print mode.
- Google Antigravity through `agy` print mode.

Authentication remains owned by each installed CLI and its existing subscription session. The application does not read or store provider credentials.
