const { app, BrowserWindow, ipcMain } = require('electron')
const { spawn } = require('node:child_process')
const path = require('node:path')
const providerCommands = {
  codex: { command: 'codex.exe', args: ['--ask-for-approval', 'never', 'exec', '--json', '--sandbox', 'read-only', '--skip-git-repo-check', '-'], promptMode: 'stdin' },
  claude: { command: 'claude.exe', args: ['-p', '--output-format', 'json', '--permission-mode', 'plan'], promptMode: 'stdin' },
  antigravity: { command: path.join(process.env.LOCALAPPDATA || '', 'agy', 'bin', 'agy.exe'), args: ['--input-format', 'stream-json', '--output-format', 'stream-json', '--mode', 'plan', '--sandbox'], promptMode: 'stream-json' },
}
function createWindow() {
  const window = new BrowserWindow({ width: 860, height: 760, minWidth: 680, minHeight: 560, title: 'Yield Research — Context Analysis Workbench', backgroundColor: '#07090b', autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } })
  if (!app.isPackaged) window.loadURL('http://localhost:5173'); else window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}
function extractOutput(provider, stdout) {
  const text = stdout.trim(); if (!text) return ''
  if (provider === 'codex') { const messages = text.split(/\r?\n/).flatMap((line) => { try { const event = JSON.parse(line); return event.type === 'item.completed' && event.item?.type === 'agent_message' ? [event.item.text] : [] } catch { return [] } }); return messages.at(-1) || text }
  if (provider === 'antigravity') { const responses = text.split(/\r?\n/).flatMap((line) => { try { const event = JSON.parse(line); return event.event === 'result' && typeof event.result?.response === 'string' ? [event.result.response] : [] } catch { return [] } }); return responses.at(-1) || text }
  try { const result = JSON.parse(text); return result.result || result.response || result.message || result.content || text } catch { return text }
}
ipcMain.handle('provider:run', async (_event, input) => {
  const config = providerCommands[input?.provider]
  if (!config) return { ok: false, output: '', error: `Unknown AI provider: ${String(input?.provider || '(missing)')}.` }
  if (typeof input?.prompt !== 'string' || !input.prompt.trim()) return { ok: false, output: '', error: 'Provider prompt is missing.' }
  if (input.prompt.length > 120000) return { ok: false, output: '', error: `Provider prompt is too large (${input.prompt.length} / 120000 characters).` }
  return new Promise((resolve) => {
    const args = config.args
    const child = spawn(config.command, args, { cwd: app.getPath('userData'), windowsHide: true, shell: false, stdio: ['pipe', 'pipe', 'pipe'] })
    let stdout = ''; let stderr = ''; let settled = false
    const finish = (result) => { if (settled) return; settled = true; clearTimeout(timer); resolve(result) }
    const timer = setTimeout(() => { child.kill(); finish({ ok: false, output: '', error: 'Provider timed out after five minutes.' }) }, 300000)
    child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8'); child.stdout.on('data', (chunk) => { stdout += chunk }); child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => finish({ ok: false, output: '', error: `${config.command} could not start: ${error.message}` }))
    child.on('close', (code) => code === 0 ? finish({ ok: true, output: extractOutput(input.provider, stdout) }) : finish({ ok: false, output: '', error: stderr.trim() || `Provider exited with code ${code}.` }))
    if (config.promptMode === 'stream-json') child.stdin.end(`${JSON.stringify({ event: 'user', message: { content: input.prompt } })}\n`, 'utf8')
    else child.stdin.end(input.prompt, 'utf8')
  })
})
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() }) })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
