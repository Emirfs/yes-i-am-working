# Yes, I Am Working

A discreet desktop narrative experience presented as a professional AI research workbench. The application uses locally authenticated Codex, Claude Code, or Antigravity CLI subscriptions; it does not require provider API keys.

## Requirements

- Node.js 24 LTS or newer
- At least one authenticated provider CLI: `codex`, `claude`, or `agy`

## Development

```powershell
npm install
npm run dev
```

Production renderer build:

```powershell
npm run build
```

Provider processes run without a shell and use read-only, plan, or sandbox modes. The renderer has no direct Node.js access.
