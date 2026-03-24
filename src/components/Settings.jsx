import React from 'react';
import { useOSEngine } from '../store/osEngine';
import { RefreshCw, Cpu, Clock, Palette, RotateCcw, ChevronRight } from 'lucide-react';

const Section = ({ title, icon, children }) => (
  <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
    <h3 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.75rem', marginBottom: '0.25rem' }}>
      {icon} {title}
    </h3>
    {children}
  </div>
);

const SettingRow = ({ label, description, children }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
    <div>
      <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{label}</div>
      {description && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{description}</div>}
    </div>
    <div style={{ flexShrink: 0 }}>{children}</div>
  </div>
);

const Settings = () => {
  const {
    schedulerAlgorithm, setSchedulerAlgorithm,
    cpuQuantum, setCpuQuantum,
    resetAll,
    isRunning, setIsRunning,
  } = useOSEngine();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', alignContent: 'start' }}>

      {/* Scheduler */}
      <Section title="Scheduler" icon={<Cpu size={16} color="var(--primary-accent)" />}>
        <SettingRow
          label="Algorithm"
          description="CPU scheduling algorithm used by the OS engine"
        >
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['RR', 'FCFS'].map(algo => (
              <button
                key={algo}
                className="glass-button"
                onClick={() => setSchedulerAlgorithm(algo)}
                style={{
                  padding: '0.4rem 0.85rem',
                  background: schedulerAlgorithm === algo ? 'rgba(99,102,241,0.25)' : undefined,
                  borderColor: schedulerAlgorithm === algo ? 'var(--primary-accent)' : undefined,
                  color: schedulerAlgorithm === algo ? 'var(--primary-accent)' : undefined,
                  fontWeight: schedulerAlgorithm === algo ? '600' : '400',
                  fontSize: '0.85rem',
                }}
              >
                {algo}
              </button>
            ))}
          </div>
        </SettingRow>

        <SettingRow
          label={`CPU Quantum: ${cpuQuantum}s`}
          description={schedulerAlgorithm === 'FCFS' ? 'Not used in FCFS mode' : 'Time slice per process for Round Robin'}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <input
              type="range"
              min={1}
              max={10}
              value={cpuQuantum}
              disabled={schedulerAlgorithm === 'FCFS'}
              onChange={e => setCpuQuantum(Number(e.target.value))}
              style={{
                width: '120px',
                accentColor: 'var(--primary-accent)',
                opacity: schedulerAlgorithm === 'FCFS' ? 0.4 : 1,
                cursor: schedulerAlgorithm === 'FCFS' ? 'not-allowed' : 'pointer',
              }}
            />
            <span style={{ minWidth: '28px', textAlign: 'right', fontSize: '0.9rem', fontWeight: '600', color: 'var(--primary-accent)' }}>
              {cpuQuantum}
            </span>
          </div>
        </SettingRow>

        <SettingRow label="Engine State" description="Pause or resume the OS scheduler tick">
          <button
            className="glass-button"
            onClick={() => setIsRunning(r => !r)}
            style={{
              padding: '0.4rem 1rem',
              background: isRunning ? 'rgba(239,68,68,0.1)' : 'rgba(16,185,129,0.1)',
              borderColor: isRunning ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)',
              color: isRunning ? 'var(--state-terminated)' : 'var(--state-running)',
              fontSize: '0.85rem',
            }}
          >
            {isRunning ? 'Pause Engine' : 'Resume Engine'}
          </button>
        </SettingRow>
      </Section>

      {/* Scheduler info card */}
      <Section title="Scheduler Info" icon={<Clock size={16} color="var(--state-waiting)" />}>
        {[
          {
            name: 'Round Robin (RR)',
            active: schedulerAlgorithm === 'RR',
            desc: 'Each process receives a fixed CPU quantum. After the time slice expires the process is preempted and moved back to the Ready queue. Fair and responsive.'
          },
          {
            name: 'First-Come First-Served (FCFS)',
            active: schedulerAlgorithm === 'FCFS',
            desc: 'Processes execute to completion in arrival order. Non-preemptive. Simple but can cause the convoy effect for long bursts.'
          },
        ].map(algo => (
          <div
            key={algo.name}
            style={{
              padding: '1rem',
              borderRadius: '10px',
              border: `1px solid ${algo.active ? 'var(--primary-accent)' : 'var(--glass-border)'}`,
              background: algo.active ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
              transition: 'all 0.3s',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              {algo.active && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary-accent)', boxShadow: '0 0 6px var(--primary-accent)' }} />}
              <span style={{ fontWeight: '600', fontSize: '0.88rem', color: algo.active ? 'var(--primary-accent)' : 'var(--text-secondary)' }}>{algo.name}</span>
              {algo.active && <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: 'var(--state-running)', background: 'rgba(16,185,129,0.12)', padding: '0.1rem 0.5rem', borderRadius: '10px' }}>Active</span>}
            </div>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{algo.desc}</p>
          </div>
        ))}
      </Section>

      {/* Danger zone */}
      <div className="glass-panel" style={{ padding: '1.5rem', gridColumn: '1 / -1', border: '1px solid rgba(239,68,68,0.2)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--state-terminated)', borderBottom: '1px solid rgba(239,68,68,0.2)', paddingBottom: '0.75rem', marginBottom: '1rem' }}>
          <RotateCcw size={16} /> Danger Zone
        </h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: '500' }}>Reset All</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              Clear all processes, reset the file system to defaults, and set system time back to 0.
            </div>
          </div>
          <button
            className="glass-button"
            onClick={() => {
              if (window.confirm('Reset the entire OS simulator? This will clear all processes and restore the default file system.')) {
                resetAll();
              }
            }}
            style={{ color: 'var(--state-terminated)', borderColor: 'rgba(239,68,68,0.3)', padding: '0.5rem 1.25rem', flexShrink: 0 }}
          >
            <RotateCcw size={14} /> Reset All
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;
