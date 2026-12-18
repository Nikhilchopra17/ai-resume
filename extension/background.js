import { APP } from './config.js'

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })

chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  if (msg?.type !== 'token') return

  const fromApp = sender.tab && sender.url && new URL(sender.url).origin === APP
  if (!fromApp || typeof msg.token !== 'string') {
    reply({ ok: false })
    return
  }

  chrome.storage.local.set({ token: msg.token }).then(() => {
    reply({ ok: true })
    setTimeout(() => chrome.tabs.remove(sender.tab.id).catch(() => {}), 1500)
  })
  return true
})