import { useState } from 'react'
import { useTheme } from '../../hooks/useTheme'

function GeneralTab() {
  const [currentTheme, toggleTheme] = useTheme()

  return (
    <div>
      <div className="bg-card border border-border p-6 mb-4">
        <h2 className="font-serif text-lg text-ink mb-4">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-ink">Theme</div>
            <div className="text-xs text-warmgray mt-0.5">Switch between light and dark mode</div>
          </div>
          <button
            onClick={toggleTheme}
            className="text-sm px-4 py-1.5 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors cursor-pointer"
          >
            {currentTheme === 'light' ? 'Switch to dark' : 'Switch to light'}
          </button>
        </div>
      </div>

      <div className="bg-card border border-border p-6 mb-4">
        <h2 className="font-serif text-lg text-ink mb-4">Notifications</h2>
        <ToggleRow
          label="Application status updates"
          description="Get notified when a status changes"
        />
        <ToggleRow
          label="AI tailoring suggestions"
          description="Get notified when new suggestions are ready"
        />
      </div>
    </div>
  )
}

function ToggleRow({ label, description, defaultChecked = true }) {
  const [enabled, setEnabled] = useState(defaultChecked)

  return (
    <div className="flex items-center justify-between py-3.5 border-b border-border last:border-b-0">
      <div>
        <div className="text-sm font-medium text-ink">{label}</div>
        <div className="text-xs text-warmgray mt-0.5">{description}</div>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => setEnabled(prev => !prev)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
          enabled ? 'bg-accent' : 'bg-border'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-paper shadow-xs ring-0 transition duration-200 ease-in-out ${
            enabled ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

export default GeneralTab