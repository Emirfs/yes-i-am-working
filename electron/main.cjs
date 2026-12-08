const { app, BrowserWindow, ipcMain, shell } = require('electron')
const { spawn } = require('node:child_process')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

const isWindows = process.platform === 'win32'
// `npm run dev` passes --dev; without it the app loads the built renderer from dist/.
const devServerUrl = process.env.VITE_DEV_SERVER_URL || (process.argv.includes('--dev') ? 'http://localhost:5173/' : undefined)
const rendererIndex = path.join(__dirname, '..', 'dist', 'index.html')
const maxPromptLength = 120000
const providerTimeoutMs = 5 * 60 * 1000

// Fixed allow-list. The renderer can only name a provider; it never chooses a binary or arguments.
// Every provider runs in a read-only / plan / sandbox mode: the model can answer, not edit files.
const providerCommands = {
  codex: {
    command: isWindows ? 'codex.exe' : 'codex',
    args: ['--ask-for-approval', 'never', 'exec', '--json', '--sandbox', 'read-only', '--skip-git-repo-check', '-'],
    promptMode: 'stdin',
  },
  claude: {
    command: isWindows ? 'claude.exe' : 'claude',
    args: ['-p', '--output-format', 'json', '--permission-mode', 'plan'],
    promptMode: 'stdin',
  },
  antigravity: {
    command: isWindows ? path.join(process.env.LOCALAPPDATA || '', 'agy', 'bin', 'agy.exe') : 'agy',
    args: ['--input-format', 'stream-json', '--output-format', 'stream-json', '--mode', 'plan', '--sandbox'],
    promptMode: 'stream-json',
  },
}

function isAppUrl(url) {
  if (devServerUrl) return url.startsWith(devServerUrl)
  return url === pathToFileURL(rendererIndex).href
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 680,
    minHeight: 560,
    title: 'Yield Research — Context Analysis Workbench',
    backgroundColor: '#07090b',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  // The renderer never navigates or opens windows; external links go to the default browser.
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url)
    return { action: 'deny' }
  })
  window.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) event.preventDefault()
  })

  if (devServerUrl) void window.loadURL(devServerUrl)
  else void window.loadFile(rendererIndex)
  return window
}

function parseJsonLines(text, pick) {
  return text.split(/\r?\n/).flatMap((line) => {
    try {
      const value = pick(JSON.parse(line))
      return typeof value === 'string' ? [value] : []
    } catch {
      return []
    }
  })
}

function extractOutput(provider, stdout) {
  const text = stdout.trim()
  if (!text) return ''
  if (provider === 'codex') {
    const messages = parseJsonLines(text, (event) => (event.type === 'item.completed' && event.item?.type === 'agent_message' ? event.item.text : undefined))
    return messages.at(-1) || text
  }
  if (provider === 'antigravity') {
    const responses = parseJsonLines(text, (event) => (event.event === 'result' ? event.result?.response : undefined))
    return responses.at(-1) || text
  }
  try {
    const result = JSON.parse(text)
    return result.result || result.response || result.message || result.content || text
  } catch {
    return text
  }
}

const running = new Set()

ipcMain.handle('provider:run', async (event, input) => {
  if (!isAppUrl(event.senderFrame?.url || '')) return { ok: false, output: '', error: 'Request rejected: unknown sender.' }
  const config = providerCommands[input?.provider]
  if (!config) return { ok: false, output: '', error: `Unknown AI provider: ${String(input?.provider || '(missing)')}.` }
  if (typeof input?.prompt !== 'string' || !input.prompt.trim()) return { ok: false, output: '', error: 'Provider prompt is missing.' }
  if (input.prompt.length > maxPromptLength) return { ok: false, output: '', error: `Provider prompt is too large (${input.prompt.length} / ${maxPromptLength} characters).` }

  return new Promise((resolve) => {
    const child = spawn(config.command, config.args, { cwd: app.getPath('userData'), windowsHide: true, shell: false, stdio: ['pipe', 'pipe', 'pipe'] })
    running.add(child)
    let stdout = ''
    let stderr = ''
    let settled = false
    const finish = (result) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      running.delete(child)
      resolve(result)
    }
    const timer = setTimeout(() => {
      child.kill()
      finish({ ok: false, output: '', error: 'Provider timed out after five minutes.' })
    }, providerTimeoutMs)

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk) => { stdout += chunk })
    child.stderr.on('data', (chunk) => { stderr += chunk })
    child.stdin.on('error', () => {})
    child.on('error', (error) => finish({ ok: false, output: '', error: `${config.command} could not start: ${error.message}` }))
    child.on('close', (code) => {
      if (code === 0) finish({ ok: true, output: extractOutput(input.provider, stdout) })
      else finish({ ok: false, output: '', error: stderr.trim() || `Provider exited with code ${code}.` })
    })

    if (config.promptMode === 'stream-json') child.stdin.end(`${JSON.stringify({ event: 'user', message: { content: input.prompt } })}\n`, 'utf8')
    else child.stdin.end(input.prompt, 'utf8')
  })
})

app.whenReady().then(() => {
  createWindow()
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Do not leave provider processes behind when the window closes mid-run.
app.on('before-quit', () => {
  for (const child of running) child.kill()
})
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
