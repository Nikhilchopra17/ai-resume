import { useState } from 'react'
import { clearCustomApiKey, getCustomApiKey, setCustomApiKey } from '../../api'

const CONFIRM_WORD = 'DELETE'

function maskKey(key) {
  if (!key) return ''
  if (key.length <= 8) return '••••••••'
  return `${key.slice(0, 4)}••••••••${key.slice(-4)}`
}

function AdvancedTab() {
  const [savedKey, setSavedKey] = useState(() => getCustomApiKey())
  const [apiKeyInput, setApiKeyInput] = useState(() => getCustomApiKey())
  const [showKey, setShowKey] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [isConfirmingClear, setIsConfirmingClear] = useState(false)
  const [confirmText, setConfirmText] = useState('')

  const handleSave = (event) => {
    event.preventDefault()
    const trimmedKey = apiKeyInput.trim()

    if (!trimmedKey) {
      setStatusMessage('Paste a valid Gemini API key before saving.')
      return
    }

    setCustomApiKey(trimmedKey)
    setSavedKey(trimmedKey)
    setApiKeyInput(trimmedKey)
    setIsConfirmingClear(false)
    setConfirmText('')
    setStatusMessage('API key saved in this browser. AI features will now use your key.')
  }

  const handleConfirmClear = () => {
    if (confirmText.trim() !== CONFIRM_WORD) return

    clearCustomApiKey()
    setSavedKey('')
    setApiKeyInput('')
    setShowKey(false)
    setIsConfirmingClear(false)
    setConfirmText('')
    setStatusMessage('API key cleared from this browser. Add a new key here next time to use your own quota.')
  }

  const handleCancelClear = () => {
    setIsConfirmingClear(false)
    setConfirmText('')
  }

  return (
    <div className="max-w-xl space-y-5">
      <div className="border border-amber-600/40 bg-amber-50/50 p-4 text-xs text-ink space-y-1.5">
        <p className="font-semibold uppercase tracking-wide">API Key Privacy &amp; Handling Notice</p>
        <p className="text-warmgray leading-relaxed">
          Your Gemini API key is stored <span className="text-ink font-medium">only on your system</span> (in this
          browser&apos;s local storage) and is <span className="text-ink font-medium">never stored in our database</span>.
          Treat it like a password—avoid saving it on shared or public computers, and clear it when you&apos;re done.
        </p>
      </div>

      <div className="border border-border p-6 bg-paper">
        <h2 className="font-serif text-lg text-ink mb-1">Gemini API Key (BYOK)</h2>
        <p className="text-sm text-warmgray mb-4">
          Use your own Google AI Studio key for tailoring, ATS scoring, and interview prep instead of the shared quota.
        </p>

        <div className="text-xs px-3 py-2 mb-5 border border-border text-warmgray">
          Status:{' '}
          {savedKey ? (
            <span className="text-ink font-medium">Custom key active ({maskKey(savedKey)})</span>
          ) : (
            <span className="text-ink font-medium">No custom key saved</span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="gemini-api-key" className="block text-sm text-ink mb-1.5">
              Your Gemini API Key
            </label>
            <div className="flex gap-2">
              <input
                id="gemini-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKeyInput}
                onChange={(event) => {
                  setApiKeyInput(event.target.value)
                  if (statusMessage) setStatusMessage('')
                }}
                placeholder="AIza..."
                autoComplete="off"
                spellCheck="false"
                className="flex-1 text-sm px-3 py-2 border border-border bg-paper text-ink focus:outline-none focus:border-ink"
              />
              <button
                type="button"
                onClick={() => setShowKey(prev => !prev)}
                className="text-sm px-3 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors cursor-pointer"
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
            <p className="text-xs text-warmgray mt-1.5">
              Need a free key? Create one at{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="underline text-ink"
              >
                Google AI Studio
              </a>
              .
            </p>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="text-sm px-4 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity cursor-pointer"
            >
              Save Key
            </button>

            <button
              type="button"
              onClick={() => {
                setIsConfirmingClear(true)
                setStatusMessage('')
              }}
              disabled={!savedKey || isConfirmingClear}
              className="text-sm px-4 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Clear Key
            </button>
          </div>
        </form>

        {isConfirmingClear && (
          <div className="mt-5 p-4 border border-red-600/40 bg-red-50/40 space-y-3">
            <p className="text-xs text-ink leading-relaxed">
              This will remove your saved API key from this browser. Type{' '}
              <span className="font-mono font-semibold">{CONFIRM_WORD}</span> below to confirm.
            </p>

            <input
              type="text"
              value={confirmText}
              onChange={(event) => setConfirmText(event.target.value)}
              placeholder={`Type ${CONFIRM_WORD} to confirm`}
              autoComplete="off"
              spellCheck="false"
              className="w-full text-sm px-3 py-1.5 border border-border bg-paper text-ink focus:outline-none focus:border-red-600"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmClear}
                disabled={confirmText.trim() !== CONFIRM_WORD}
                className="text-xs px-3 py-1.5 border border-red-600 bg-red-600 text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Confirm Clear
              </button>
              <button
                type="button"
                onClick={handleCancelClear}
                className="text-xs px-3 py-1.5 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {statusMessage && (
          <p className="text-xs text-ink mt-4">{statusMessage}</p>
        )}
      </div>
    </div>
  )
}

export default AdvancedTab