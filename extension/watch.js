export function installWatcher() {
  if (window.__tsWatch) return

  const fingerprint = () => `${location.href}|${document.body.textContent.length}`
  let last = fingerprint()
  let timer

  const stop = () => {
    watcher.disconnect()
    clearTimeout(timer)
    window.removeEventListener('popstate', ping)
    window.__tsWatch = false
  }

  function ping() {
    clearTimeout(timer)
    timer = setTimeout(async () => {
      const now = fingerprint()
      if (now === last) return
      last = now
      try {
        const res = await chrome.runtime.sendMessage({ type: 'page-changed' })
        if (!res?.ok) stop()
      } catch {
        stop()
      }
    }, 700)
  }

  const watcher = new MutationObserver(ping)
  watcher.observe(document.body, { childList: true, subtree: true })
  window.addEventListener('popstate', ping)
  window.__tsWatch = true
}