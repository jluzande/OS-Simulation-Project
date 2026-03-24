import React from 'react';
import { useOSEngine } from '../store/osEngine';
import { Play, Square, RefreshCw, Plus, Cpu } from 'lucide-react';

const ProcessMonitor = () => {
  const { processes, PROCESS_STATES, STATE_COLORS, spawnProcess, killProcess, clearTerminated, isRunning, setIsRunning } = useOSEngine();

  const getProcessesByState = (state) => processes.filter(p => p.state === state);

  return (
    <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)' }}>
      
      {/* Queues Overview */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Controls */}
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className={`glass-button ${isRunning ? 'primary' : ''}`} onClick={() => setIsRunning(!isRunning)}>
                    {isRunning ? <><Square size={16}/> Pause OS</> : <><Play size={16}/> Resume OS</>}
                </button>
                <button className="glass-button" onClick={() => spawnProcess()}>
                    <Plus size={16}/> Spawn Process
                </button>
            </div>
            
            <button className="glass-button" onClick={clearTerminated} disabled={getProcessesByState(PROCESS_STATES.TERMINATED).length === 0}>
                <RefreshCw size={16} /> Clear Terminated
            </button>
        </div>

        {/* Process Queues Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            {/* Ready Queue */}
            <QueuePanel 
                title="Ready Queue" 
                processes={getProcessesByState(PROCESS_STATES.READY)} 
                baseColor={STATE_COLORS[PROCESS_STATES.READY]}
                onKill={killProcess}
            />
            {/* Waiting Queue (Stub) */}
            <QueuePanel 
                title="Waiting Queue" 
                processes={getProcessesByState(PROCESS_STATES.WAITING)} 
                baseColor={STATE_COLORS[PROCESS_STATES.WAITING]}
                onKill={killProcess}
            />
             {/* New Queue */}
             <QueuePanel 
                title="New Queue" 
                processes={getProcessesByState(PROCESS_STATES.NEW)} 
                baseColor={STATE_COLORS[PROCESS_STATES.NEW]}
                onKill={killProcess}
            />
            {/* Terminated Queue */}
             <QueuePanel 
                title="Terminated Queue" 
                processes={getProcessesByState(PROCESS_STATES.TERMINATED)} 
                baseColor={STATE_COLORS[PROCESS_STATES.TERMINATED]}
            />
        </div>
      </div>

      {/* CPU / Scheduler Visualization */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>CPU (Core 0)</h3>
          
          {/* Running Process View */}
          <div style={{ 
            flex: 1, 
            display: 'flex', 
            flexDirection: 'column', 
            justifyContent: 'center', 
            alignItems: 'center',
            border: `2px dashed ${getProcessesByState(PROCESS_STATES.RUNNING).length > 0 ? STATE_COLORS[PROCESS_STATES.RUNNING] : 'var(--glass-border)'}`,
            borderRadius: '12px',
            padding: '2rem',
            background: getProcessesByState(PROCESS_STATES.RUNNING).length > 0 ? 'rgba(16, 185, 129, 0.05)' : 'transparent',
            transition: 'all 0.3s ease'
          }}>
             {getProcessesByState(PROCESS_STATES.RUNNING).map(p => (
                 <div key={p.id} className="animate-slide-up" style={{ textAlign: 'center', width: '100%' }}>
                     <div style={{ 
                         width: '80px', height: '80px', borderRadius: '50%', 
                         backgroundColor: STATE_COLORS[PROCESS_STATES.RUNNING],
                         display: 'flex', alignItems: 'center', justifyContent: 'center', 
                         margin: '0 auto 1rem', fontSize: '1.5rem', fontWeight: 'bold',
                         boxShadow: `0 0 20px ${STATE_COLORS[PROCESS_STATES.RUNNING]}`
                      }}>
                         {p.name.substring(0,2).toUpperCase()}
                     </div>
                     <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{p.name}</h4>
                     <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>PID: {p.id}</p>
                     
                     {/* Progress Bar */}
                     <div style={{ marginTop: '1.5rem', width: '100%', background: 'rgba(255,255,255,0.1)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                         <div style={{ 
                             height: '100%', 
                             width: `${((p.burstTime - p.remainingTime) / p.burstTime) * 100}%`, 
                             background: STATE_COLORS[PROCESS_STATES.RUNNING],
                             transition: 'width 1s linear'
                          }}></div>
                     </div>
                     <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                         <span>{p.burstTime - p.remainingTime}s / {p.burstTime}s</span>
                         <span>Burst Time</span>
                     </div>
                     <button className="glass-button" style={{ marginTop: '1.5rem', borderColor: 'var(--state-terminated)', color: 'var(--state-terminated)' }} onClick={() => killProcess(p.id)}>
                         <Square size={14}/> Kill Process
                     </button>
                 </div>
             ))}
             {getProcessesByState(PROCESS_STATES.RUNNING).length === 0 && (
                 <div style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                     <Cpu size={48} style={{ opacity: 0.2, margin: '0 auto 1rem' }} />
                     <p>System Idle</p>
                 </div>
             )}
          </div>
          
          <div style={{ 
              background: 'rgba(0,0,0,0.2)', 
              padding: '1rem', 
              borderRadius: '8px', 
              fontSize: '0.875rem', 
              borderLeft: '4px solid var(--primary-accent)' 
          }}>
              <strong>Scheduler Algorithm:</strong> Round Robin (Quantum = 2s)
          </div>
      </div>

    </div>
  );
};

// Subcomponent for reusable queues
const QueuePanel = ({ title, processes, baseColor, onKill }) => {
    return (
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.5rem' }}>
                <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                     <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: baseColor, boxShadow: `0 0 8px ${baseColor}` }}></div>
                    {title}
                </h4>
                <span style={{ 
                    background: 'rgba(255,255,255,0.1)', 
                    padding: '0.1rem 0.5rem', 
                    borderRadius: '12px', 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold' 
                }}>{processes.length}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, minHeight: '150px', maxHeight: '250px', overflowY: 'auto' }}>
                {processes.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: 'auto', marginBottom: 'auto', fontSize: '0.875rem' }}>
                        No processes
                    </div>
                ) : (
                    processes.map(p => (
                        <div key={p.id} className="animate-slide-up" style={{ 
                            background: 'rgba(255,255,255,0.03)', 
                            border: `1px solid ${baseColor}40`,
                            padding: '0.75rem', 
                            borderRadius: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div>
                                <div style={{ fontWeight: '500', fontSize: '0.9rem' }}>{p.name}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>ID: {p.id}</div>
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                                 <span style={{ fontSize: '0.75rem', color: baseColor }}>{p.remainingTime}s rem</span>
                                 {onKill && title !== "Terminated Queue" && (
                                     <button style={{ 
                                         background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' 
                                     }} onClick={() => onKill(p.id)}>
                                        <Square size={12} fill="currentColor" />
                                     </button>
                                 )}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default ProcessMonitor;
