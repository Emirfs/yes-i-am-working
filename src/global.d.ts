export {}
declare global {
  interface Window {
    researchBridge?: { runProvider(input: { provider: 'codex' | 'claude' | 'antigravity'; prompt: string }): Promise<{ ok: boolean; output: string; error?: string }> }
  }
}
