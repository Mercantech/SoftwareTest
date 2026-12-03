import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

// Bruno runs in the collection directory. Only the finished HTML is published.
const output = process.argv[2]
const work = mkdtempSync(join(tmpdir(), 'festival-run-'))
const json = join(work, 'results.json')
const started = new Date()
const runId = randomUUID()
const escape = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function requestRow(result) {
  const { response, test, testResults = [], error } = result
  const checks = testResults.map(check =>
    `<li><b class="${check.status === 'pass' ? 'pass' : 'fail'}">${check.status === 'pass' ? '✓' : '✗'}</b> ${escape(check.description)}${check.error ? `<pre>${escape(check.error)}</pre>` : ''}</li>`
  ).join('')
  return `<section><h2>${escape(test.filename.replaceAll('\\', '/').replace(/\.bru$/, ''))}</h2>
    <p>${escape(result.request?.method)} · ${response?.status ? `HTTP ${escape(response.status)} ${escape(response.statusText)} · ${escape(response.responseTime)} ms` : 'Intet HTTP-svar'} · <strong>${result.status === 'pass' ? 'Bestået' : 'Fejlet'}</strong></p>
    ${error ? `<pre>${escape(error.message ?? error)}</pre>` : ''}<ul>${checks}</ul></section>`
}

try {
  const run = spawnSync('bru', ['run', '--env', 'docker', '--reporter-json', json, '--reporter-skip-all-headers', '--reporter-skip-body'], {
    stdio: 'inherit', timeout: 240_000
  })
  let iteration
  try {
    iteration = JSON.parse(readFileSync(json, 'utf8'))[0]
  } catch (error) {
    console.error('Kunne ikke læse Brunos kørselsdata.', error.message)
  }
  const summary = iteration?.summary
  const passed = run.status === 0 && summary?.totalRequests > 0 && summary.passedRequests === summary.totalRequests
  const environment = process.env.GITHUB_SHA ? 'GitHub Actions · isoleret API' : 'Deployment · Festival-API'
  const html = `<!doctype html>
<html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Bruno-testrapport · Festival</title>
<style>
:root { color-scheme:light dark; --accent:light-dark(#08695d,#5eead4); --line:light-dark(#cddbd8,#34464c) }
* { box-sizing:border-box }
body { max-width:56rem; margin:auto; padding:2rem 1rem; font:1rem/1.5 system-ui,sans-serif; background:light-dark(#f7faf9,#0f1a22); color:light-dark(#172c31,#e8f0f4) }
h1 { margin-bottom:.25rem; font-size:clamp(2rem,6vw,3rem); line-height:1.1 }
h2 { font-size:1.13rem; margin:0 }
section { border-top:1px solid var(--line); padding:1rem 0 }
section p { margin:.25rem 0; font-variant-numeric:tabular-nums }
ul { list-style:none; padding:0; margin:.6rem 0 }
.pass,a { color:var(--accent) } .fail { color:light-dark(#ae2020,#ff9999) }
.summary { padding:1rem; border-inline-start:4px solid currentColor; background:light-dark(#e4eeec,#192d34) }
pre,code { overflow-wrap:anywhere; white-space:pre-wrap } footer { margin-top:1rem }
</style></head><body><main>
<a href="/test/bruno-e2e#bruno-flow">← Bruno-lektionen</a><h1>Festivalens Bruno-testrapport</h1>
<p>${environment} · <time datetime="${started.toISOString()}">${started.toISOString().replace('T', ' ').slice(0, 19)} UTC</time></p>
<p class="summary"><strong class="${passed ? 'pass' : 'fail'}">${passed ? 'Bestået' : 'Fejlet'}</strong> · ${summary ? `${summary.passedRequests}/${summary.totalRequests} kald · ${summary.passedTests}/${summary.totalTests} tests bestået` : 'Bruno leverede ingen kørselsdata'} · ${((Date.now() - started.getTime()) / 1000).toFixed(1)} s</p>
${(iteration?.results ?? []).map(requestRow).join('\n')}
<footer>Kørsel <code>${runId}</code>${process.env.GITHUB_SHA ? ` · Commit <code>${escape(process.env.GITHUB_SHA)}</code>` : ''}</footer></main></body></html>`
  const pending = `${output}.${runId}.tmp`
  writeFileSync(pending, html)
  renameSync(pending, output)
  process.exitCode = passed ? 0 : 1
} finally {
  rmSync(work, { recursive: true, force: true })
}
