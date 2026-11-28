import { useSearchParams } from 'react-router-dom'
import ProfileTab from '../components/settings/ProfileTab'
import GeneralTab from '../components/settings/GeneralTab'


const settingsTabs = ['Profile', 'General']

function Settings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') === 'general' ? 'General' : 'Profile'

  const handleTabChange = (selectedTab) => {
    setSearchParams({ tab: selectedTab.toLowerCase() })
  }

  return (
    <div>
      <h1 className="font-serif text-2xl text-ink mb-6">Settings</h1>

      <div className="flex gap-2 mb-6">
        {settingsTabs.map(tabLabel => (
          <button
            key={tabLabel}
            onClick={() => handleTabChange(tabLabel)}
            className={`text-sm px-4 py-1.5 border transition-colors cursor-pointer ${
              activeTab === tabLabel
                ? 'border-accent bg-accent text-paper'
                : 'border-border text-warmgray hover:border-ink'
            }`}
          >
            {tabLabel}
          </button>
        ))}
      </div>

      {activeTab === 'Profile' ? <ProfileTab/> : <GeneralTab/>}
    </div>
  )
}

export default Settings