window.addEventListener('message', async e => {
  const msg = e.data
  if (
    e.source !== window ||
    e.origin !== location.origin ||
    msg?.source !== 'tailorsume' ||
    msg.type !== 'extension-token'
  ) return

  try {
    const res = await chrome.runtime.sendMessage({ type: 'token', token: msg.token })
    if (res?.ok) {
      window.postMessage({ source: 'tailorsume-extension', type: 'connected' }, location.origin)
    }
  } catch {}
})