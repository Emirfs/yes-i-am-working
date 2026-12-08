import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

// The built renderer runs from file:// with no network access at all. The dev server
// needs inline scripts for React Fast Refresh, so the policy is only added to builds.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

function buildCsp(): Plugin {
  return {
    name: 'build-csp',
    apply: 'build',
    transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy }, injectTo: 'head-prepend' }],
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so dist/index.html works when Electron loads it from disk.
  base: './',
  plugins: [react(), buildCsp()],
  server: { port: 5173, strictPort: true },
})
