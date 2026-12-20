import { NavLink } from 'react-router-dom'

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard', tourId: 'nav-dashboard' },
  { label: 'Applications', path: '/applications', tourId: 'nav-applications' },
  { label: 'Resume', path: '/resume', tourId: 'nav-resume' },
  { label: 'Extension', path: '/extension', tourId: 'nav-extension' },
]

function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-20 md:hidden"
        />
      )}
      <aside
        className={`fixed md:static top-15 left-0 bottom-0 w-55 border-r border-border py-5 bg-card z-30 transition-transform md:transition-none ${
          open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <nav>
          <ul>
            {navigationItems.map(item => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  data-tour={item.tourId}
                  className={({ isActive }) =>
                    `block px-5 py-2.5 text-sm ${
                      isActive
                        ? 'text-ink font-medium border-l-2 border-accent bg-paper -ml-0.5 pl-[19px]'
                        : 'text-warmgray hover:text-ink'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  )
}

export default Sidebar