// Smoke test for the built app: `npm run build && npm run smoke`.
// Starts the real Electron main process against dist/, checks that the renderer loads
// without console errors and that the IPC bridge answers, then exits with 0 or 1.
const { app } = require('electron')

const problems = []
app.on('browser-window-created', (_event, window) => {
  const contents = window.webContents
  window.hide()
  contents.on('console-message', (details) => {
    if (details.level === 'error' || details.level === 'warning') problems.push(`console ${details.level}: ${details.message}`)
  })
  contents.on('did-fail-load', (_e, code, description) => problems.push(`load failed: ${code} ${description}`))
  contents.once('did-finish-load', async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    try {
      const report = await contents.executeJavaScript(`(async () => ({
        workbench: Boolean(document.querySelector('.workbench')),
        csp: document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || '',
        bridge: typeof window.researchBridge?.runProvider,
        node: typeof window.require,
        unknownProvider: await window.researchBridge.runProvider({ provider: 'nope', prompt: 'x' }),
      }))()`)
      if (!report.workbench) problems.push('workbench did not render')
      if (!report.csp) problems.push('Content-Security-Policy meta missing')
      if (report.bridge !== 'function') problems.push('researchBridge.runProvider missing')
      if (report.node !== 'undefined') problems.push('renderer can reach Node.js')
      if (report.unknownProvider.ok || !/Unknown AI provider/.test(report.unknownProvider.error)) problems.push('IPC accepted an unknown provider')
      console.log(JSON.stringify(report, null, 2))
    } catch (error) {
      problems.push(`check failed: ${error.message}`)
    }
    console.log(problems.length ? `SMOKE FAIL\n${problems.join('\n')}` : 'SMOKE OK')
    app.exit(problems.length ? 1 : 0)
  })
})

setTimeout(() => {
  console.log('SMOKE FAIL: timed out')
  app.exit(1)
}, 30000)

require('../electron/main.cjs')
