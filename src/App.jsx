import { useState } from 'react'
import { FolderOpen, Activity, Cpu, Menu, Settings as SettingsIcon } from 'lucide-react'
import ProcessMonitor from './components/ProcessMonitor'
import FileManager from './components/FileManager'
import SystemResources from './components/SystemResources'
import Settings from './components/Settings'
import { OSEngineProvider, useOSEngine } from './store/osEngine'

function App() {
  const [activeView, setActiveView] = useState('process-monitor')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  return (
    <OSEngineProvider>
      <div className="app-container" style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
        
        {/* Sidebar */}
        <aside className="glass-panel" style={{
          width: sidebarOpen ? '250px' : '70px',
          margin: '1rem',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.3s ease',
          overflow: 'hidden'
        }}>
          <div style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--glass-border)' }}>
            <button className="glass-button" onClick={() => setSidebarOpen(!sidebarOpen)} style={{ padding: '0.5rem', background: 'transparent', border: 'none' }}>
              <Menu size={20} />
            </button>
            <h1 style={{ 
              fontSize: '1.2rem', 
              fontWeight: '700', 
              background: `linear-gradient(to right, var(--text-primary), var(--primary-accent))`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              opacity: sidebarOpen ? 1 : 0,
              transition: 'opacity 0.2s',
              whiteSpace: 'nowrap'
            }}>
              OS Simulator
            </h1>
          </div>

          <nav style={{ flex: 1, padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <NavItem 
              icon={<Activity size={20} />} 
              label="Process Monitor" 
              active={activeView === 'process-monitor'} 
              onClick={() => setActiveView('process-monitor')}
              sidebarOpen={sidebarOpen}
            />
            <NavItem 
              icon={<FolderOpen size={20} />} 
              label="File Manager" 
              active={activeView === 'file-manager'} 
              onClick={() => setActiveView('file-manager')}
              sidebarOpen={sidebarOpen}
            />
            <NavItem 
              icon={<Cpu size={20} />} 
              label="System Resources" 
              active={activeView === 'resources'} 
              onClick={() => setActiveView('resources')}
              sidebarOpen={sidebarOpen}
            />
          </nav>

          <div style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)' }}>
            <NavItem 
              icon={<SettingsIcon size={20} />} 
              label="Settings" 
              active={activeView === 'settings'} 
              onClick={() => setActiveView('settings')}
              sidebarOpen={sidebarOpen}
            />
          </div>
        </aside>

        {/* Main Content Area */}
        <main style={{ flex: 1, padding: '1rem', paddingLeft: 0, display: 'flex', flexDirection: 'column' }}>
          <header className="glass-panel" style={{ 
            padding: '1rem 2rem', 
            marginBottom: '1rem', 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center' 
          }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '500' }}>
              {activeView === 'process-monitor' && 'Process Monitor'}
              {activeView === 'file-manager' && 'File Explorer'}
              {activeView === 'resources' && 'System Resources'}
              {activeView === 'settings' && 'Settings'}
            </h2>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                 <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: 'var(--state-running)', boxShadow: '0 0 8px var(--state-running)' }}></div>
                 Engine Active
               </div>
            </div>
          </header>

          <section className="glass-panel animate-slide-up" style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', position: 'relative' }}>
            {activeView === 'process-monitor' && <ProcessMonitor />}
            {activeView === 'file-manager' && <FileManager />}
            {activeView === 'resources' && <SystemResources />}
            {activeView === 'settings' && <Settings />}
          </section>
        </main>
      </div>
    </OSEngineProvider>
  )
}

function NavItem({ icon, label, active, onClick, sidebarOpen }) {
  return (
    <button 
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.75rem 1.5rem',
        width: '100%',
        background: active ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
        border: 'none',
        borderLeft: active ? '3px solid var(--primary-accent)' : '3px solid transparent',
        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'left'
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
        e.currentTarget.style.color = 'var(--text-primary)'
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = 'transparent'
        if (!active) e.currentTarget.style.color = 'var(--text-secondary)'
      }}
    >
      <span style={{ color: active ? 'var(--primary-accent)' : 'inherit' }}>{icon}</span>
      <span style={{ 
        fontWeight: active ? '600' : '400',
        opacity: sidebarOpen ? 1 : 0,
        width: sidebarOpen ? 'auto' : 0,
        overflow: 'hidden',
        transition: 'opacity 0.2s',
        whiteSpace: 'nowrap'
      }}>
        {label}
      </span>
    </button>
  )
}

export default App
