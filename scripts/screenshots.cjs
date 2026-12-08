// Regenerates the README screenshots from the real Electron window:
//   npm run screenshots
// Starts a Vite dev server, loads the development-only sample sessions (src/dev/demoSessions.ts)
// and saves PNGs to docs/images/. No AI provider is called.
const { app, BrowserWindow } = require('electron')
const fs = require('node:fs')
const path = require('node:path')

const port = 5189
const base = `http://localhost:${port}/`
const outDir = path.join(__dirname, '..', 'docs', 'images')
const shots = [
  { file: 'workbench-session.png', demo: 'session', width: 1440, height: 900 },
  { file: 'workbench-calibration.png', demo: 'signal', width: 1440, height: 900 },
  { file: 'subject-setup.png', demo: 'setup', width: 1280, height: 820 },
  { file: 'subject-choices.png', demo: 'choices', width: 1280, height: 820 },
  { file: 'workbench-focus.png', demo: 'session', width: 1100, height: 760, layout: 'focus' },
]

process.env.VITE_DEV_SERVER_URL = base

async function main() {
  const { createServer } = await import('vite')
  const server = await createServer({ root: path.join(__dirname, '..'), server: { port, strictPort: true }, logLevel: 'error' })
  await server.listen()
  require('../electron/main.cjs')
  await app.whenReady()
  await new Promise((resolve) => setTimeout(resolve, 300))
  const window = BrowserWindow.getAllWindows()[0]
  if (window.webContents.isLoading()) await new Promise((resolve) => window.webContents.once('did-stop-loading', resolve))
  window.setMenuBarVisibility(false)
  fs.mkdirSync(outDir, { recursive: true })
  for (const shot of shots) {
    window.setContentSize(shot.width, shot.height)
    await window.loadURL(`${base}?demo=${shot.demo}&layout=${shot.layout || 'full'}`)
    await new Promise((resolve) => setTimeout(resolve, 1200))
    const image = await window.webContents.capturePage()
    fs.writeFileSync(path.join(outDir, shot.file), image.toPNG())
    console.log(`saved docs/images/${shot.file} (${image.getSize().width}x${image.getSize().height})`)
  }
  await window.webContents.executeJavaScript(`localStorage.clear()`)
  await server.close()
  app.exit(0)
}

main().catch((error) => {
  console.error(error)
  app.exit(1)
})
