import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { AVATAR_LIST, getAvatarSrc } from '../../data/avatars'

const FIELDS = [
  { key: 'name', label: 'Full name' },
  { key: 'title', label: 'Title' },
  { key: 'email', label: 'Email' },
  { key: 'location', label: 'Location' },
]

function ProfileTab() {
const { user, updateProfile } = useAuth()
const [form, setForm] = useState(user)
const [error, setError] = useState('')
const [showPicker, setShowPicker] = useState(false)
const [saved, setSaved] = useState(false)

  const setField = (key, val) => {
    setForm(prev => ({ ...prev, [key]: val }))
    setSaved(false)
  }

  const handleSave = async () => {
  try {
    await updateProfile(form)
    setError('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  } catch (err) {
    setError(err.message)
  }
}

  const activeAvatarSrc = getAvatarSrc(form.avatar)
  const activeLabel = AVATAR_LIST.find(a => a.id === form.avatar)?.label || 'Alex (Minimal)'

  return (
    <div>
      {/* Avatar Box */}
      <div className="bg-card border border-border p-6 mb-4 text-ink">
        <h2 className="font-serif text-lg mb-4">Profile Avatar</h2>
        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={() => setShowPicker(prev => !prev)}
            className="w-16 h-16 rounded-full overflow-hidden border-2 border-border hover:border-accent transition-all cursor-pointer shadow-xs flex items-center justify-center bg-status-interview-bg"
            title="Choose avatar"
          >
            <img src={activeAvatarSrc} alt={activeLabel} className="w-full h-full object-cover" />
          </button>
          <div>
            <div className="font-medium flex items-center gap-2">
              <span>{form.name}</span>
              <button
                type="button"
                onClick={() => setShowPicker(prev => !prev)}
                className="text-xs text-accent hover:underline cursor-pointer"
              >
                {showPicker ? 'Hide avatars' : 'Change avatar'}
              </button>
            </div>
            <div className="text-xs text-warmgray mt-0.5">Current: {activeLabel}</div>
          </div>
        </div>

        {/* Collapsible Drawer */}
        {showPicker && (
          <div className="mt-6 pt-5 border-t border-border">
            <div className="flex items-center justify-between mb-3 text-xs text-warmgray">
              <span className="font-semibold uppercase tracking-wider">Select an Avatar</span>
              <button onClick={() => setShowPicker(false)} className="hover:text-ink cursor-pointer">Close ✕</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {AVATAR_LIST.map(av => {
                const isSelected = form.avatar === av.id
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => { setField('avatar', av.id); setShowPicker(false) }}
                    className={`p-2.5 border text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer rounded-xs ${
                      isSelected ? 'border-accent bg-paper ring-1 ring-accent' : 'border-border bg-card hover:border-ink/50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-border bg-paper">
                      <img src={av.src} alt={av.label} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-[11px] text-warmgray truncate w-full text-center">{av.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Details Form */}
      <div className="bg-card border border-border p-6 mb-4 text-ink">
        <h2 className="font-serif text-lg mb-4">Personal Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {FIELDS.map(f => (
            <div key={f.key}>
              <label className="text-xs text-warmgray block mb-1">{f.label}</label>
              <input
                value={form[f.key] || ''}
                onChange={e => setField(f.key, e.target.value)}
                className="w-full border border-border px-3 py-2 text-sm bg-card focus:outline-none focus:border-accent"
              />
            </div>
          ))}
        </div>
        <label className="text-xs text-warmgray block mb-1">Bio</label>
        <textarea
          value={form.bio || ''}
          onChange={e => setField('bio', e.target.value)}
          rows={3}
          className="w-full border border-border px-3 py-2 text-sm bg-card focus:outline-none focus:border-accent"
        />
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          className="text-sm px-5 py-2 border border-accent bg-accent text-paper hover:opacity-90 transition-opacity cursor-pointer"
        >
          Save changes
        </button>
        {saved && <span className="text-xs text-status-offer-text font-medium">✓ Changes saved</span>}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  )
}

export default ProfileTab