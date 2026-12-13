import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

/* Each page's stylesheet was written for a whole document (it styles :root, body, a, button, h1…).
   Now that the pages share one app, scope every rule to the page's wrapper class so they cannot
   leak into each other. home.css -> .pg-home, projects.css -> .pg-projects, shapes.css -> .pg-shapes, v2.css -> .pg-v2. */
const scopePages = () => ({
  postcssPlugin: 'scope-pages',
  Once(root) {
    const file = root.source?.input?.file || ''
    const m = path.basename(file).match(/^(home|projects|shapes|v2)\.css$/)
    if (!m) return
    const prefix = '.pg-' + m[1]
    root.walkRules((rule) => {
      let p = rule.parent
      while (p && p.type !== 'root') {
        if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return
        p = p.parent
      }
      rule.selectors = rule.selectors.map((s) => {
        s = s.trim()
        if (s.startsWith(prefix)) return s
        if (s === ':root' || s === 'html' || s === 'body') return prefix
        return prefix + ' ' + s
      })
    })
  },
})
scopePages.postcss = true

export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [scopePages()] } },
  build: { assetsDir: 'static', chunkSizeWarningLimit: 700 },
})
