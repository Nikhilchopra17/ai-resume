import { SITES } from './sites.js'
import { scanDoc } from './scan.js'
import { installWatcher } from './watch.js'
import { API, APP } from './config.js'

const DOMAINS = Object.keys(SITES)

const view = document.getElementById('view')
const bar = document.getElementById('bar')
const count = document.getElementById('count')
const sendBtn = document.getElementById('send')
const rescanBtn = document.getElementById('rescan')
const logoutBtn = document.getElementById('logout')

const descCache = new Map()
const NO_DESC = 'No description yet. Open this job on the page and it is captured.'

let jobs = []
let saved = new Set()
let signedIn = false
let busy = false
let scanning = false
let rerun = false
let deferred = false
let windowId
let activeTabId
let lastSig = ''
let loginNote = ''
let timer

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag)
  for (const [name, val] of Object.entries(props)) {
    if (name.startsWith('on')) el.addEventListener(name.slice(2), val)
    else if (name === 'class') el.className = val
    else if (['value', 'checked', 'disabled'].includes(name)) el[name] = val
    else if (val !== false && val != null) el.setAttribute(name, val)
  }
  el.append(...kids.flat().filter(k => k != null && k !== false))
  return el
}

const key = url => {
  if (!url) return ''
  try {
    const u = new URL(url)
    const jk = u.searchParams.get('jk')
    return jk ? `jk:${jk}` : u.origin + u.pathname.replace(/\/$/, '')
  } catch {
    return url
  }
}

async function request(method, path, body) {
  const { token } = await chrome.storage.local.get('token')

  let res
  try {
    res = await fetch(API + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new Error('Cannot reach the server')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && token) {
      loginNote = 'Session expired, connect again'
      await chrome.storage.local.remove('token')
    }
    const err = new Error(data.message || 'Something went wrong')
    err.status = res.status
    throw err
  }
  return data
}

function layout({ showBar = false, tools = true } = {}) {
  bar.hidden = !showBar
  rescanBtn.hidden = !tools
  logoutBtn.hidden = !tools
}

function showLogin(message = '') {
  layout({ tools: false })
  view.replaceChildren(
    h('div', { class: 'login' },
      h('h1', {}, 'Connect your account'),
      h('p', { class: 'sub' }, 'Sign in on the Tailorsume website and this panel connects automatically.'),
      h('button', {
        class: 'primary wide',
        onclick: () => chrome.tabs.create({ url: `${APP}/extension/connect` }),
      }, 'Connect with Tailorsume'),
      h('p', { class: 'msg' }, message))
  )
}

function showNote(title, text) {
  layout()
  view.replaceChildren(h('div', { class: 'note' }, h('h1', {}, title), h('p', {}, text)))
}

function showScanning() {
  layout()
  view.replaceChildren(h('div', { class: 'note' }, h('div', { class: 'spin' }), h('p', {}, 'Reading this page...')))
}

function setChecked(job, value) {
  job.checked = value
  job.ui.box.checked = value
  job.ui.el.classList.toggle('on', value)
  updateBar()
}

function setStatus(job, text, tone = '') {
  job.ui.status.textContent = text
  job.ui.status.className = `status ${tone}`
}

function paintDesc(job) {
  const el = job.ui.desc
  if (job.description) {
    el.className = 'snippet'
    el.textContent = job.description
  } else {
    el.className = 'meta warn'
    el.textContent = NO_DESC
  }
}

function updateBar() {
  const n = jobs.filter(j => j.checked && !j.done).length
  count.textContent = n ? `${n} selected` : 'Nothing selected'
  sendBtn.disabled = n === 0 || busy
  sendBtn.textContent = n > 1 ? `Save ${n} jobs` : 'Save job'
}

function card(job) {
  const box = h('input', {
    type: 'checkbox',
    checked: job.checked,
    disabled: job.done,
    onchange: () => setChecked(job, box.checked),
  })
  const role = h('input', {
    class: 'field role',
    value: job.role,
    placeholder: 'Job title',
    disabled: job.done,
    oninput: () => (job.role = role.value),
  })
  const company = h('input', {
    class: 'field company',
    value: job.company,
    placeholder: 'Company',
    disabled: job.done,
    oninput: () => (job.company = company.value),
  })
  const desc = h('p')
  const status = h('p', { class: 'status' }, job.done ? 'Already in Tailorsume' : '')

  const el = h('div', { class: `job${job.checked ? ' on' : ''}${job.done ? ' done' : ''}` },
    box,
    h('div', { class: 'body' },
      role,
      company,
      job.location ? h('p', { class: 'meta' }, job.location) : null,
      desc,
      status))

  job.ui = { el, box, role, company, desc, status }
  paintDesc(job)
  return el
}

function renderJobs({ kind, site }) {
  layout({ showBar: true })
  const open = jobs.filter(j => !j.done)

  const all = h('button', {
    class: 'text',
    onclick: () => {
      const next = open.some(j => !j.checked)
      open.forEach(j => setChecked(j, next))
    },
  }, 'Select all')

  view.replaceChildren(
    h('div', { class: 'summary' },
      h('div', {},
        h('h1', {}, kind === 'job' ? 'Job on this page' : `${jobs.length} jobs found`),
        h('p', { class: 'sub' }, `${site}, tick the ones you want`)),
      kind === 'list' && open.length > 1 ? all : null),
    ...jobs.map(card)
  )
  updateBar()
}

function patchDescriptions(found) {
  const byKey = new Map(jobs.map(j => [j.key, j]))
  for (const item of found) {
    const k = key(item.url)
    const job = byKey.get(k)
    const text = descCache.get(k) || item.description
    if (!job || !text || text === job.description) continue
    job.description = text
    job.full = !!descCache.get(k) || item.full
    paintDesc(job)
  }
}

async function scanOnce() {
  const [tab] = await chrome.tabs.query({ active: true, windowId })
  activeTabId = tab?.id
  const host = tab?.url ? new URL(tab.url).hostname : ''

  const note = (sig, title, text) => {
    if (lastSig === sig) return
    lastSig = sig
    jobs = []
    showNote(title, text)
  }

  if (!tab || !DOMAINS.some(d => host === d || host.endsWith('.' + d))) {
    return note('off', 'Open a job page', 'Go to a LinkedIn, Naukri or Indeed job or search page and the listings show up here.')
  }

  let result
  try {
    const target = { tabId: tab.id }
    const [, scanned] = await Promise.all([
      chrome.scripting.executeScript({ target, func: installWatcher }),
      chrome.scripting.executeScript({ target, func: scanDoc, args: [SITES] }),
    ])
    result = scanned[0].result
  } catch {
    return note('blocked', 'Cannot read this page', 'Reload the tab, then press Rescan.')
  }

  if (!result?.jobs?.length) {
    return note('none', 'No job found', 'This page does not look like a job or a list of jobs. If it should, wait for it to finish loading and press Rescan.')
  }

  result.jobs.forEach(j => {
    if (j.full && j.description) descCache.set(key(j.url), j.description)
  })

  const sig = result.kind + result.jobs.map(j => key(j.url)).join('|')

  if (sig === lastSig && jobs.length) {
    patchDescriptions(result.jobs)
    return
  }

  const typing = document.activeElement
  if (jobs.length && view.contains(typing) && typing.matches('input')) {
    deferred = true
    return
  }

  lastSig = sig
  const old = new Map(jobs.map(j => [j.key, j]))
  jobs = result.jobs.map(j => {
    const k = key(j.url)
    const prev = old.get(k)
    const done = saved.has(k)
    const cached = descCache.get(k)
    return {
      ...j,
      key: k,
      description: cached || j.description,
      full: !!cached || j.full,
      role: prev?.role ?? j.role,
      company: prev?.company ?? j.company,
      done,
      checked: !done && (prev?.checked ?? result.kind === 'job'),
    }
  })

  const top = view.scrollTop
  renderJobs(result)
  view.scrollTop = top
}

async function scan() {
  if (scanning) {
    rerun = true
    return
  }
  scanning = true
  try {
    do {
      rerun = false
      await scanOnce()
    } while (rerun)
  } finally {
    scanning = false
  }
}

function later() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    if (signedIn && !busy) scan()
  }, 300)
}

async function fullDescription(job) {
  const cached = descCache.get(job.key)
  if (cached) return cached
  if (job.full || !job.url) return job.description

  try {
    const res = await fetch(job.url, { credentials: 'include' })
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html')
    const text = scanDoc(SITES, doc, job.url, true).jobs[0]?.description || ''
    return text.length > job.description.length ? text : job.description
  } catch {
    return job.description
  }
}

async function send() {
  const picked = jobs.filter(j => j.checked && !j.done)
  if (!picked.length) return

  busy = true
  rescanBtn.disabled = true
  sendBtn.disabled = true
  let ok = 0

  for (const [i, job] of picked.entries()) {
    sendBtn.textContent = `Saving ${i + 1} of ${picked.length}...`
    setStatus(job, 'Saving...')
    try {
      const missing = []
      const role = job.role.trim() || (missing.push('job title'), 'Untitled Role')
      const company = job.company.trim() || (missing.push('company'), 'Unknown Company')

      const description = await fullDescription(job)
      await request('POST', '/applications', {
        role,
        company,
        status: 'Saved',
        jobUrl: job.url,
        jobDescription: description.slice(0, 8000),
        ...(job.location && { location: job.location }),
      })

      job.done = true
      job.checked = false
      saved.add(job.key)
      ok++

      const { el, box, role: roleInput, company: companyInput } = job.ui
      roleInput.value = role
      companyInput.value = company
      el.classList.remove('on')
      el.classList.add('done')
      box.checked = false
      box.disabled = roleInput.disabled = companyInput.disabled = true
      setStatus(
        job,
        missing.length
          ? `Saved — add ${missing.join(' & ')} manually in Tailorsume`
          : 'Saved',
        missing.length ? 'warn' : 'ok'
      )
    } catch (err) {
      setStatus(job, err.message, 'err')
      if (err.status === 401) break
    }
  }

  busy = false
  rescanBtn.disabled = false
  updateBar()
  if (ok) {
    count.replaceChildren(
      `${ok} saved · `,
      h('a', { href: `${APP}/applications`, target: '_blank', rel: 'noopener noreferrer' }, 'Open Tailorsume')
    )
  }
}

async function start() {
  const { token } = await chrome.storage.local.get('token')

  if (!token) {
    signedIn = false
    jobs = []
    lastSig = ''
    const note = loginNote
    loginNote = ''
    return showLogin(note)
  }

  signedIn = true
  try {
    const apps = await request('GET', '/applications')
    saved = new Set(apps.filter(a => a.jobUrl).map(a => key(a.jobUrl)))
  } catch (err) {
    if (err.status === 401) return
  }

  lastSig = ''
  showScanning()
  scan()
}

rescanBtn.onclick = () => {
  lastSig = ''
  showScanning()
  scan()
}
sendBtn.onclick = send
logoutBtn.onclick = () => chrome.storage.local.remove('token')

view.addEventListener('focusout', () => {
  if (deferred) {
    deferred = false
    later()
  }
})

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.token) start()
})

chrome.tabs.onActivated.addListener(({ windowId: id }) => {
  if (id === windowId) later()
})

chrome.tabs.onUpdated.addListener((_id, info, tab) => {
  if (tab.windowId === windowId && tab.active && (info.status === 'complete' || info.url)) later()
})

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'page-changed') return
  reply({ ok: true })
  if (sender.tab?.id === activeTabId) later()
})

;(async () => {
  windowId = (await chrome.windows.getCurrent()).id
  start()
})()