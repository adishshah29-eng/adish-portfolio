// Turns `npx ccusage daily --json` output into the small aggregate file the site reads.
// Usage:  npx ccusage daily --json > usage.json && node scripts/build-usage.mjs usage.json
// Only Claude models are counted, and only totals are written: no project names, prompts or file paths.
import { readFileSync, writeFileSync } from 'node:fs'
const src = JSON.parse(readFileSync(process.argv[2] || 'usage.json', 'utf8'))
const fam = (m) => (m.startsWith('claude-opus') ? 'Opus' : m.startsWith('claude-sonnet') ? 'Sonnet' : m.startsWith('claude-fable') ? 'Fable' : m.startsWith('claude-haiku') ? 'Haiku' : null)
const days = [], fams = {}
for (const d of src.daily) {
  let tokens = 0, out = 0, cost = 0
  for (const b of d.modelBreakdowns) {
    const f = fam(b.modelName); if (!f) continue
    const t = b.inputTokens + b.outputTokens + (b.cacheCreationTokens || 0) + b.cacheReadTokens
    tokens += t; out += b.outputTokens; cost += b.cost
    fams[f] = fams[f] || { tokens: 0, output: 0, cost: 0 }; fams[f].tokens += t; fams[f].output += b.outputTokens; fams[f].cost += b.cost
  }
  if (tokens) days.push([d.period, tokens, out, +cost.toFixed(2)])
}
const sum = (i) => days.reduce((a, d) => a + d[i], 0)
const data = { updated: new Date().toISOString().slice(0, 10), from: days[0][0], to: days.at(-1)[0], activeDays: days.length, tokens: sum(1), output: sum(2), cost: +sum(3).toFixed(2), families: fams, days }
writeFileSync(new URL('../src/data/claudeUsage.json', import.meta.url), JSON.stringify(data, null, 1) + '\n')
console.log(data.activeDays, 'active days,', data.tokens.toLocaleString(), 'tokens')
