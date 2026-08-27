const { app, BrowserWindow, ipcMain } = require('electron')
const { spawn } = require('node:child_process')
const path = require('node:path')
const providerCommands = {
  codex: { command: 'codex.exe', args: ['exec', '--json', '--sandbox', 'read-only', '--ask-for-approval', 'never', '-'] },
  claude: { command: 'claude.exe', args: ['-p', '--output-format', 'json', '--permission-mode', 'plan'] },
  antigravity: { command: path.join(process.env.LOCALAPPDATA || '', 'agy', 'bin', 'agy.exe'), args: ['-p', '--output-format', 'json', '--mode', 'plan', '--sandbox'] },
}
function createWindow() {
  const window = new BrowserWindow({ width: 1420, height: 900, minWidth: 980, minHeight: 680, title: 'Yield Research — Context Analysis Workbench', backgroundColor: '#17191d', autoHideMenuBar: true, webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true } })
  if (!app.isPackaged) window.loadURL('http://localhost:5173'); else window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
}
function extractOutput(provider, stdout) {
  const text = stdout.trim(); if (!text) return ''
  if (provider === 'codex') { const messages = text.split(/\r?\n/).flatMap((line) => { try { const event = JSON.parse(line); return event.type === 'item.completed' && event.item?.type === 'agent_message' ? [event.item.text] : [] } catch { return [] } }); return messages.at(-1) || text }
  try { const result = JSON.parse(text); return result.result || result.response || result.message || result.content || text } catch { return text }
}
ipcMain.handle('provider:run', async (_event, input) => {
  const config = providerCommands[input?.provider]
  if (!config || typeof input?.prompt !== 'string' || input.prompt.length > 30000) return { ok: false, output: '', error: 'Invalid provider request.' }
  return new Promise((resolve) => {
    const child = spawn(config.command, config.args, { cwd: app.getPath('userData'), windowsHide: true, shell: false, stdio: ['pipe', 'pipe', 'pipe'] })
    let stdout = ''; let stderr = ''; let settled = false
    const finish = (result) => { if (settled) return; settled = true; clearTimeout(timer); resolve(result) }
    const timer = setTimeout(() => { child.kill(); finish({ ok: false, output: '', error: 'Provider timed out after five minutes.' }) }, 300000)
    child.stdout.setEncoding('utf8'); child.stderr.setEncoding('utf8'); child.stdout.on('data', (chunk) => { stdout += chunk }); child.stderr.on('data', (chunk) => { stderr += chunk })
    child.on('error', (error) => finish({ ok: false, output: '', error: `${config.command} could not start: ${error.message}` }))
    child.on('close', (code) => code === 0 ? finish({ ok: true, output: extractOutput(input.provider, stdout) }) : finish({ ok: false, output: '', error: stderr.trim() || `Provider exited with code ${code}.` }))
    child.stdin.end(input.prompt, 'utf8')
  })
})
app.whenReady().then(() => { createWindow(); app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow() }) })
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })
