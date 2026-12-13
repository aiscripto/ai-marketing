// Demo server: serves the built frontend, the studio title cards, and a mock
// /api/v1 that returns fictional US-market data. No database, Redis, AI keys,
// or real customer data are needed.
//
//   node demo/mock-api/server.mjs            (port 4173)
//   DEMO_PORT=5000 DEMO_SPEED=1.5 node ...   (faster live audit)
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import * as D from './data.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.DEMO_PORT || 4173)
const SPEED = Number(process.env.DEMO_SPEED || 1)
const DIST = path.resolve(process.env.DEMO_DIST || path.join(here, '../../web-app/frontend/dist'))
const STUDIO = path.resolve(here, '../studio')
const AUDIO = path.resolve(here, '../output')

const state = D.buildState()
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' }

// ---------- Live audit simulation ----------
const T = (s) => (s * 1000) / SPEED
const liveScript = (site) => [
  [0.3, null, 'info', `Audit queued for ${site}`],
  [1.0, null, 'info', 'Crawling the homepage and 23 linked pages'],
  [2.2, null, 'success', 'Crawl complete: 24 pages, 612 Google reviews referenced, mobile load 4.6s'],
  [3.0, null, 'info', 'Scanning 3 competitor websites you supplied'],
  [3.8, null, 'info', 'Dispatching five specialist agents in parallel', { start: true }],
  [4.6, 'content', 'info', 'Reviewing headlines and value propositions on 24 pages'],
  [5.4, 'conversion', 'info', 'Checking calls to action, forms, and trust signals on mobile'],
  [6.2, 'technical', 'info', 'Checking title tags, schema markup, and page speed'],
  [7.0, 'competitive', 'info', 'Comparing offers with Mile High Air Pros, Front Range Climate, and Rocky Ridge Heating'],
  [7.8, 'strategy', 'info', 'Evaluating brand trust, reviews, and growth channels'],
  [9.0, 'conversion', 'warning', 'Phone number is not tap-to-call on mobile'],
  [10.0, 'technical', 'warning', '9 service pages share the same title tag'],
  [11.0, 'content', 'success', 'Content & Messaging complete · score 62/100', { done: 'content', score: 62 }],
  [12.0, 'competitive', 'info', 'Competitors promote winter offers ($79 tune-up); Peak Comfort shows none'],
  [13.0, 'technical', 'success', 'Technical SEO complete · score 55/100', { done: 'technical', score: 55 }],
  [13.8, 'conversion', 'success', 'Conversion Optimization complete · score 48/100', { done: 'conversion', score: 48 }],
  [14.6, 'competitive', 'success', 'Competitive Intelligence complete · score 60/100', { done: 'competitive', score: 60 }],
  [15.4, 'strategy', 'success', 'Brand & Growth Strategy complete · score 64/100', { done: 'strategy', score: 64 }],
  [16.2, null, 'info', 'Combining weighted scores across six categories'],
  [17.0, null, 'success', 'Audit report saved · overall score 58/100 · 8 prioritized fixes', { finish: true }],
]

function startLive(type, projectId, title) {
  const project = state.projects.find((p) => p.id === projectId) || state.projects[0]
  state.runCount = (state.runCount || 0) + 1
  const id = `${type}-run-${state.runCount}`
  const taskId = `${id}-result`
  const task = { id: taskId, projectId: project.id, type, title: title || `Five-agent website audit — ${project.companyName}`, status: 'running', inputData: {}, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), project: { id: project.id, name: project.name, websiteUrl: project.websiteUrl } }
  state.tasks.unshift(task)
  state.live[id] = { id, taskId, startedAt: Date.now(), type, project, script: liveScript(new URL(project.websiteUrl).hostname.replace('www.', '')) }
  return { taskId, executionId: id }
}

function liveExecution(id) {
  const live = state.live[id]
  const elapsed = Date.now() - live.startedAt
  const events = live.script.filter(([at]) => T(at) <= elapsed)
  const started = events.some((e) => e[4]?.start)
  const finished = events.some((e) => e[4]?.finish)
  const agents = ['content', 'conversion', 'competitive', 'technical', 'strategy'].map((name) => {
    const done = events.find((e) => e[4]?.done === name)
    return { id: `${id}_${name}`, executionId: id, agentName: name, status: done ? 'completed' : started ? 'running' : 'pending', score: done ? done[4].score : null, startedAt: started ? new Date(live.startedAt + T(3.8)).toISOString() : null }
  })
  const logs = events.map(([at, agentName, level, message], i) => ({ id: `${id}_log_${i}`, level, agentName, message, createdAt: new Date(live.startedAt + T(at)).toISOString() }))
  const task = state.tasks.find((t) => t.id === live.taskId)
  if (finished) task.status = 'completed'
  return {
    id, taskId: live.taskId, status: finished ? 'completed' : 'running', startedAt: new Date(live.startedAt).toISOString(),
    completedAt: finished ? new Date(live.startedAt + T(17)).toISOString() : null, durationMs: finished ? 142_800 : null,
    errorMessage: null, task: { ...task, project: task.project }, agentExecutions: live.type === 'audit' ? agents : [], executionLogs: logs,
  }
}

function staticExecution(e) {
  const task = state.tasks.find((t) => t.id === e.taskId)
  return { ...e, task }
}

function allExecutions() {
  const live = Object.keys(state.live).map(liveExecution)
  return [...live, ...state.executions.map(staticExecution)].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
}

// ---------- API router ----------
function api(method, route, query, res, req) {
  const send = (body, status = 200) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); res.end(JSON.stringify(body)) }
  const m = (pattern) => { const r = new RegExp(`^${pattern.replace(/:[a-zA-Z]+/g, '([^/]+)')}$`).exec(route); return r ? r.slice(1).map(decodeURIComponent) : null }
  let p

  if (method === 'GET') {
    if (route === '/auth/me') return send({ user: D.user, workspace: D.workspace })
    if (route === '/workspaces') return send({ workspaces: D.workspaces })
    if (route === '/notifications') { const n = D.notifications(); return send({ notifications: n, unreadCount: n.filter((x) => !x.isRead).length }) }
    if (route === '/dashboard') {
      const execs = allExecutions()
      return send({
        stats: { totalProjects: state.projects.length, websitesAnalyzed: 8, avgMarketingScore: Math.round(state.projects.reduce((s, x) => s + x.latestAudit.overallScore, 0) / state.projects.length), seoPerformanceScore: 66, competitorsMonitored: state.projects.reduce((s, x) => s + x.competitors.length, 0), contentGenerated: 46, campaignsCreated: 12, aiAgentExecutions: 215, auditReports: 14 },
        recentReports: [...state.reports].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 5),
        recentActivities: D.activities(), pendingTasks: [], failedExecutions: [],
        agents: ['content', 'conversion', 'competitive', 'technical', 'strategy'].map((agentName) => ({ agentName, status: 'completed', startedAt: execs[0]?.startedAt })),
      })
    }
    if (route === '/projects') return send({ projects: state.projects })
    if ((p = m('/projects/:id'))) { const project = D.projectDetail(p[0], state); return project ? send({ project }) : send({ error: 'Not found' }, 404) }
    if ((p = m('/projects/:id/documents/:doc'))) { const doc = D.projectDetail(p[0], state)?.documents.find((d) => d.id === p[1]); return send({ document: doc }) }
    if (route === '/executions') return send({ executions: allExecutions().slice(0, 100) })
    if ((p = m('/executions/:id/events'))) return sse(p[0], req, res)
    if ((p = m('/executions/:id'))) {
      if (state.live[p[0]]) return send({ execution: liveExecution(p[0]) })
      const e = state.executions.find((x) => x.id === p[0]); return e ? send({ execution: { ...staticExecution(e), executionLogs: [] } }) : send({ error: 'Not found' }, 404)
    }
    if ((p = m('/audit/:taskId/report'))) {
      const task = state.tasks.find((t) => t.id === p[0]) || state.tasks.find((t) => t.id === 'peak-comfort-audit')
      const project = state.projects.find((x) => x.id === task.projectId)
      const report = state.reports.find((r) => r.id === 'peak-comfort-marketing-audit')
      const result = { ...project.latestAudit, createdAt: task.createdAt }
      const execution = allExecutions().find((e) => e.taskId === task.id) || null
      return send({ task: { ...task, status: 'completed' }, report, result, execution })
    }
    if ((p = m('/tools/:tool/results/:taskId'))) return send(toolResult(p[0], p[1]))
    if (route === '/reports') {
      let rows = [...state.reports].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      if (query.get('search')) rows = rows.filter((r) => r.title.toLowerCase().includes(query.get('search').toLowerCase()))
      if (query.get('type')) rows = rows.filter((r) => r.type === query.get('type'))
      return send({ reports: rows })
    }
    if ((p = m('/reports/:id'))) { const report = state.reports.find((r) => r.id === p[0]); return report ? send({ report }) : send({ error: 'Not found' }, 404) }
    if (route === '/content/calendars') return send({ calendars: D.calendars() })
    if (route === '/agents') return send({ agents: D.agents() })
    if ((p = m('/agents/:name/history'))) return send({ executions: [] })
    if (route === '/integrations') return send({ selectedAiProvider: 'anthropic', integrations: [
      { id: 'anthropic', name: 'Anthropic', kind: 'ai', description: 'Claude models', connected: true, status: 'connected', configurationSource: 'workspace', model: 'claude-sonnet-5', supported: true, lastUpdatedAt: D.ago(86_400_000 * 10) },
      { id: 'openai', name: 'OpenAI', kind: 'ai', description: 'GPT models', connected: false, status: 'not_configured', configurationSource: null, model: null, supported: true, lastUpdatedAt: null },
    ] })
    if ((p = m('/workspaces/:id/members'))) return send({ members: D.members() })
    if ((p = m('/workspaces/:id/invitations'))) return send({ invitations: [] })
    return send({ error: `No demo data for ${route}` }, 404)
  }

  if (method === 'POST') {
    if (route === '/auth/login' || route === '/auth/register') return send({ token: 'demo-token' })
    if (route === '/audit/start') return readBody(req).then((b) => send(startLive('audit', b.projectId)))
    if ((p = m('/tools/:tool/run'))) return readBody(req).then((b) => send(startLive(p[0], b.projectId, `${p[0]} workflow`)))
  }
  if (method === 'PUT' && (p = m('/tools/:tool/results/:taskId'))) return readBody(req).then((b) => send({ result: { ...toolResult(p[0], p[1]).task.resultData, ...b } }))
  // Writes are accepted and ignored so buttons never error during a recording.
  return send({ ok: true, message: 'Saved (demo mode)' })
}

function toolResult(tool, taskId) {
  const task = state.tasks.find((t) => t.id === taskId) || state.tasks.find((t) => t.type === tool) || state.tasks[0]
  const report = state.reports.find((r) => r.taskId === task.id) || null
  const resultData = { content: report?.content || '', structured: tool === 'emails' ? { emails: D.hvacEmails } : tool === 'social' ? { calendarId: 'cal_hvac' } : {}, evidence: { website: { url: task.project?.websiteUrl } } }
  return { task: { ...task, type: tool, status: 'completed', resultData, report, executions: [] }, execution: null }
}

function sse(id, req, res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' })
  const write = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`)
  if (!state.live[id]) { const e = state.executions.find((x) => x.id === id); write('snapshot', { execution: e ? { ...staticExecution(e), executionLogs: [] } : null }); return }
  let sent = 0
  let lastStatus = ''
  const first = liveExecution(id)
  write('snapshot', { execution: first })
  sent = first.executionLogs.length
  const timer = setInterval(() => {
    const e = liveExecution(id)
    for (const log of e.executionLogs.slice(sent)) { write('log', log); write('agent', { id }) }
    sent = e.executionLogs.length
    if (e.status !== lastStatus) { write('status', { status: e.status }); lastStatus = e.status }
    if (e.status === 'completed') { write('result', { taskId: e.taskId }); clearInterval(timer) }
  }, 150)
  req.on('close', () => clearInterval(timer))
}

function readBody(req) {
  return new Promise((resolve) => { let b = ''; req.on('data', (c) => { b += c }); req.on('end', () => { try { resolve(JSON.parse(b || '{}')) } catch { resolve({}) } }) })
}

function serveFile(root, rel, res, fallback) {
  const file = path.join(root, path.normalize(rel).replace(/^(\.\.[/\\])+/, ''))
  if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) {
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' })
    return fs.createReadStream(file).pipe(res)
  }
  if (fallback) return serveFile(root, fallback, res)
  res.writeHead(404); res.end('Not found')
}

http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' }); return res.end() }
  if (url.pathname.startsWith('/api/v1/')) return api(req.method, url.pathname.slice(7), url.searchParams, res, req)
  if (url.pathname.startsWith('/studio/')) return serveFile(STUDIO, url.pathname.slice(8) || 'index.html', res)
  if (url.pathname.startsWith('/output/')) return serveFile(AUDIO, url.pathname.slice(8), res)
  return serveFile(DIST, url.pathname === '/' ? 'index.html' : url.pathname.slice(1), res, 'index.html')
}).listen(PORT, () => console.log(`Demo server on http://localhost:${PORT}  (frontend: ${DIST})`))
