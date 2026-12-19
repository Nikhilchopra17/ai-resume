import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../hooks/useTheme'
import { getAvatarSrc } from '../../data/avatars'

function Navbar({sidebarOpen, onMenuClick }) {
  const {user,logout } = useAuth()
  const [theme, toggleTheme] = useTheme()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    setIsOpen(false)
    logout()
    navigate('/login')
  }

  const avatarUrl = getAvatarSrc(user?.avatar)
  return (
    <header className="h-16 border-b border-border bg-card/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
          className="md:hidden w-8 h-8 flex items-center justify-center border border-border text-ink hover:border-ink transition-colors cursor-pointer"
        >
          {sidebarOpen ? '✕' : '☰'}
        </button>
        <Link to="/dashboard" className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse" />
          <span className="font-serif text-xl font-medium tracking-tight text-ink">AI Resume</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="text-warmgray hover:text-ink w-8 h-8 flex items-center justify-center border border-border rounded-full text-xs transition-colors cursor-pointer"
          title="Toggle theme"
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setIsOpen(prev => !prev)}
            className="w-9 h-9 rounded-full overflow-hidden border border-border hover:border-accent transition-all cursor-pointer bg-status-interview-bg flex items-center justify-center shadow-2xs focus:outline-none"
            aria-expanded={isOpen}
          >
            <img
              src={avatarUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </button>

          {isOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-xs shadow-lg py-1.5 z-50 text-xs animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3.5 py-2 border-b border-border">
                <div className="font-medium text-ink truncate">{user?.name}</div>
                <div className="text-[11px] text-warmgray truncate mt-0.5">{user?.email}</div>              </div>

              <Link
                to="/settings?tab=profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-2 px-3.5 py-2 text-ink hover:bg-paper transition-colors"
              >
                <span>Profile Settings</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full text-left flex items-center gap-2 px-3.5 py-2 text-status-rejected-text hover:bg-paper border-t border-border transition-colors cursor-pointer"
              >
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar