export function scanDoc(sites, doc = document, pageUrl = location.href, jobOnly = false) {
  const url = new URL(pageUrl)
  const host = url.hostname
  const domain = Object.keys(sites).find(d => host === d || host.endsWith('.' + d))
  const site = domain ? sites[domain] : null
  const isLinkedin = domain === 'linkedin.com'

  const read = el =>
    (el?.innerText || el?.textContent || '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()

  const pick = (root, list = []) => {
    for (const sel of list) {
      const text = read(root.querySelector(sel))
      if (text) return text
    }
    return ''
  }

  const symbolsOnly = text => /^[^\p{L}\p{N}]+$/u.test(text)

  const oneLine = text => {
    const line = text.split('\n')[0].trim()
    const twice = line.match(/^(.+?)\s+\1$/)
    return (twice ? twice[1] : line).replace(/\s+with verification$/i, '')
  }

  const lineList = el => {
    const out = []
    for (const raw of read(el).split('\n')) {
      const line = raw.trim()
      if (!line || symbolsOnly(line)) continue
      if (line !== out[out.length - 1]) out.push(line)
    }
    return out
  }

  const clean = href => {
    try {
      const u = new URL(href, url.origin)
      const jk = u.searchParams.get('jk') || u.searchParams.get('vjk')
      if (u.hostname.endsWith('indeed.com') && jk) return `${u.origin}/viewjob?jk=${jk}`

      if (u.hostname.endsWith('linkedin.com')) {
        const current = u.searchParams.get('currentJobId')
        const view = u.pathname.match(/\/jobs\/view\/(?:[^/]*-)?(\d+)/)
        const id = view?.[1] || current
        if (id) return `https://www.linkedin.com/jobs/view/${id}/`
      }
      return u.origin + u.pathname
    } catch {
      return ''
    }
  }

  const fromLd = () => {
    for (const tag of doc.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        const data = JSON.parse(tag.textContent)
        const all = Array.isArray(data) ? data : [data, ...(data['@graph'] || [])]
        const post = all.find(x => x && x['@type'] === 'JobPosting')
        if (!post) continue

        const html = (post.description || '').replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, '\n')
        const address = [].concat(post.jobLocation || [])[0]?.address
        return {
          role: post.title || '',
          company: post.hiringOrganization?.name || '',
          location: [address?.addressLocality, address?.addressRegion].filter(Boolean).join(', '),
          description: new DOMParser().parseFromString(html, 'text/html').body.textContent.trim(),
        }
      } catch {}
    }
    return {}
  }

  // LinkedIn: no class names, only links, data attributes, text order and the "About the job" heading
  const SEEDS = 'a[href*="/jobs/view/"], a[href*="currentJobId="], [data-job-id], [data-occludable-job-id]'

  const linkedinId = href => {
    try {
      const u = new URL(href, 'https://www.linkedin.com')
      const view = u.pathname.match(/\/jobs\/view\/(?:[^/]*-)?(\d+)/)
      return view?.[1] || u.searchParams.get('currentJobId') || ''
    } catch {
      return ''
    }
  }

  const seedId = el =>
    linkedinId(el.getAttribute('href') || '') ||
    el.getAttribute('data-job-id') ||
    el.getAttribute('data-occludable-job-id') ||
    ''

  const aboutHeading = () =>
    doc.evaluate(
      "//*[not(*)][translate(normalize-space(.),'ABCDEFGHIJKLMNOPQRSTUVWXYZ','abcdefghijklmnopqrstuvwxyz')='about the job']",
      doc, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null
    ).singleNodeValue

  const aboutText = () => {
    const hit = aboutHeading()
    if (!hit) return ''

    let box = hit
    while (box.parentElement && read(box).length < 300) box = box.parentElement

    return read(box)
      .replace(/^about the job\s*/i, '')
      .replace(/\s*(show more|show less)\s*$/i, '')
      .trim()
  }

  const textsBefore = (ref, max) => {
    const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT)
    const out = []
    let node
    while ((node = walker.nextNode())) {
      if (!(ref.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING)) continue
      if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.parentElement?.tagName)) continue
      const text = node.textContent.trim()
      if (text && !symbolsOnly(text)) out.push(text)
    }
    return out.slice(-max)
  }

  const openJob = () => {
    const id = linkedinId(pageUrl)
    const heading = aboutHeading()
    if (!id || !heading) return null

    const lastBefore = els =>
      els
        .filter(el => !el.contains(heading) && heading.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)
        .pop()

    const titleLink = lastBefore(
      [...doc.querySelectorAll('a[href*="/jobs/view/"]')].filter(
        a => linkedinId(a.getAttribute('href')) === id && read(a)
      )
    )
    const companyLink = lastBefore([...doc.querySelectorAll('a[href*="/company/"]')].filter(a => read(a)))

    const company = oneLine(read(companyLink))
    const tail = textsBefore(heading, 40)
    const at = company ? tail.lastIndexOf(company) : -1

    const role =
      oneLine(read(titleLink)) ||
      (at >= 0 ? oneLine(tail[at + 1] || '') : '') ||
      oneLine(read(doc.querySelector('h1')))
    if (!role) return null

    const description = aboutText()
    return {
      id,
      role,
      company,
      location: at >= 0 ? tail[at + 2] || '' : '',
      description,
      url: `https://www.linkedin.com/jobs/view/${id}/`,
      full: !!description,
    }
  }

  const linkedinJobs = () => {
    const idsIn = el => new Set([...el.querySelectorAll(SEEDS)].map(seedId).filter(Boolean))
    const seen = new Set()
    const out = []

    for (const seed of doc.querySelectorAll(SEEDS)) {
      const id = seedId(seed)
      if (!id || seen.has(id)) continue
      seen.add(id)

      let card = seed
      while (card.parentElement && card.parentElement !== doc.body && idsIn(card.parentElement).size <= 1) {
        card = card.parentElement
      }

      if (card.textContent.length > 700) continue
      const lines = lineList(card)
      if (lines.length < 2) continue

      let company = lines[1]
      let location = lines[2] || ''
      if (company.includes(' • ')) {
        const [name, place] = company.split(' • ')
        company = name.trim()
        location = place?.trim() || location
      }

      out.push({
        id,
        role: oneLine(lines[0]),
        company,
        location,
        description: '',
        url: `https://www.linkedin.com/jobs/view/${id}/`,
        full: false,
      })
    }
    return out
  }

  if (isLinkedin && !jobOnly) {
    const list = linkedinJobs()
    const open = openJob()

    if (open) {
      const match = list.find(job => job.id === open.id)
      if (match) {
        match.description = open.description || match.description
        match.full = open.full
        match.company ||= open.company
        match.location ||= open.location
      } else {
        list.unshift(open)
      }
    }

    if (list.length) {
      return {
        kind: list.length > 1 ? 'list' : 'job',
        site: 'LinkedIn',
        jobs: list.slice(0, 30).map(({ id, ...job }) => job),
      }
    }
  }

  const jobs = []
  const seen = new Set()
  const cards = !jobOnly && site?.card ? [...doc.querySelectorAll(site.card)] : []

  for (const card of cards) {
    const id = (site.ids || [])
      .map(attr => card.getAttribute(attr) || card.querySelector(`[${attr}]`)?.getAttribute(attr))
      .find(Boolean)

    const href = card.querySelector(site.link || 'a[href]')?.getAttribute('href') || ''
    const jobUrl =
      id && site.build
        ? site.build.replace('{origin}', url.origin).replace('{id}', id)
        : clean(href)

    const role = oneLine(pick(card, site.role))
    if (!jobUrl || !role || seen.has(jobUrl)) continue
    seen.add(jobUrl)

    jobs.push({
      role,
      company: oneLine(pick(card, site.company)),
      location: oneLine(pick(card, site.location)),
      description: pick(card, site.snippet),
      url: jobUrl,
      full: false,
    })
  }

  if (jobs.length) return { kind: 'list', site: site.name, jobs: jobs.slice(0, 30) }

  const ld = fromLd()
  const detail = site?.detail || {}
  const role = ld.role || oneLine(pick(doc, detail.role || ['h1']))
  if (!role) return { kind: 'none', site: site?.name || '', jobs: [] }

  const description = ld.description || pick(doc, detail.description) || (isLinkedin ? aboutText() : '')

  return {
    kind: 'job',
    site: site?.name || '',
    jobs: [{
      role,
      company: ld.company || oneLine(pick(doc, detail.company)),
      location: ld.location || oneLine(pick(doc, detail.location)),
      description,
      url: clean(pageUrl),
      full: !!description,
    }],
  }
}