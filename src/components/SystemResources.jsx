import React, { useEffect, useRef, useState } from 'react';
import { useOSEngine } from '../store/osEngine';
import { Cpu, MemoryStick, HardDrive, Radio, Activity } from 'lucide-react';

// Animated bar component
const ResourceBar = ({ label, value, max = 100, color, icon, unit = '%' }) => {
  const pct = Math.min(100, (value / max) * 100);
  const barColor =
    pct > 85 ? 'var(--state-terminated)' :
    pct > 60 ? 'var(--state-waiting)' :
    color;

  return (
    <div style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          {icon}
          <span>{label}</span>
        </div>
        <span style={{ fontWeight: '700', fontSize: '1.1rem', color: barColor }}>
          {typeof value === 'number' ? value.toFixed(1) : value}{unit}
        </span>
      </div>
      <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${pct}%`,
          background: `linear-gradient(to right, ${barColor}88, ${barColor})`,
          borderRadius: '4px',
          transition: 'width 0.8s ease, background 0.3s',
          boxShadow: `0 0 8px ${barColor}55`,
        }} />
      </div>
    </div>
  );
};

// Sparkline – rolling last‑N values
const Sparkline = ({ values, color, height = 60 }) => {
  const w = 260, h = height;
  const max = Math.max(...values, 1);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - (v / max) * (h - 4);
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg width="100%" height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none"
      style={{ display: 'block' }}>
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,${h} ${pts} ${w},${h}`} fill="url(#sg)" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const MAX_HIST = 30;

const SystemResources = () => {
  const { cpuUsage, memoryUsage, diskActivity, ioQueue, processes, PROCESS_STATES } = useOSEngine();
  const [cpuHist, setCpuHist] = useState(Array(MAX_HIST).fill(0));
  const [memHist, setMemHist] = useState(Array(MAX_HIST).fill(38));
  const [diskHist, setDiskHist] = useState(Array(MAX_HIST).fill(0));

  useEffect(() => {
    setCpuHist(prev => [...prev.slice(-MAX_HIST + 1), cpuUsage]);
  }, [cpuUsage]);
  useEffect(() => {
    setMemHist(prev => [...prev.slice(-MAX_HIST + 1), memoryUsage]);
  }, [memoryUsage]);
  useEffect(() => {
    setDiskHist(prev => [...prev.slice(-MAX_HIST + 1), diskActivity]);
  }, [diskActivity]);

  const stateCounts = {
    Running: processes.filter(p => p.state === PROCESS_STATES.RUNNING).length,
    Ready: processes.filter(p => p.state === PROCESS_STATES.READY).length,
    Waiting: processes.filter(p => p.state === PROCESS_STATES.WAITING).length,
    Terminated: processes.filter(p => p.state === PROCESS_STATES.TERMINATED).length,
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', height: '100%' }}>

      {/* Left col */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* CPU */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Cpu size={16} color="var(--primary-accent)" /> CPU Usage
          </h3>
          <ResourceBar label="Core 0" value={cpuUsage} color="var(--primary-accent)" icon={<Cpu size={14} />} />
          <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
            <Sparkline values={cpuHist} color="var(--primary-accent)" />
          </div>
        </div>

        {/* Memory */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MemoryStick size={16} color="var(--state-waiting)" /> Memory
          </h3>
          <ResourceBar label="RAM Usage" value={memoryUsage} color="var(--state-waiting)" icon={<MemoryStick size={14} />} />
          <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
            <Sparkline values={memHist} color="var(--state-waiting)" />
          </div>
        </div>

        {/* Disk */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <HardDrive size={16} color="var(--tertiary-accent)" /> Disk Activity
          </h3>
          <ResourceBar label="Disk I/O" value={diskActivity} color="var(--tertiary-accent)" icon={<HardDrive size={14} />} />
          <div style={{ marginTop: '1rem', borderRadius: '8px', overflow: 'hidden' }}>
            <Sparkline values={diskHist} color="var(--tertiary-accent)" height={40} />
          </div>
        </div>
      </div>

      {/* Right col */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

        {/* Process Summary */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={16} color="var(--state-running)" /> Process Summary
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            {[
              { label: 'Running', count: stateCounts.Running, color: 'var(--state-running)' },
              { label: 'Ready', count: stateCounts.Ready, color: 'var(--state-ready)' },
              { label: 'Waiting', count: stateCounts.Waiting, color: 'var(--state-waiting)' },
              { label: 'Terminated', count: stateCounts.Terminated, color: 'var(--state-terminated)' },
            ].map(({ label, count, color }) => (
              <div key={label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '10px', padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: '700', color }}>{count}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{label}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            <span>Total Processes</span>
            <span style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{processes.length}</span>
          </div>
        </div>

        {/* I/O Queue */}
        <div className="glass-panel" style={{ padding: '1.25rem', flex: 1 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: '600', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Radio size={16} color="var(--state-new)" /> I/O Request Queue
          </h3>
          {ioQueue.length === 0 ? (
            <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem', fontSize: '0.875rem' }}>
              No pending I/O requests
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {ioQueue.map((req, i) => (
                <div key={req.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.6rem 0.85rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: i === 0 ? 'var(--state-running)' : 'var(--state-waiting)' }} />
                    <span style={{ fontSize: '0.83rem' }}>{req.device}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>#{req.id}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '60px', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(req.remaining / 4) * 100}%`, background: i === 0 ? 'var(--state-running)' : 'var(--state-waiting)', transition: 'width 0.8s' }} />
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{req.remaining}s</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SystemResources;
