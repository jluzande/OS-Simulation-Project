import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const OSEngineContext = createContext();

export const PROCESS_STATES = {
  NEW: 'New',
  READY: 'Ready',
  RUNNING: 'Running',
  WAITING: 'Waiting',
  TERMINATED: 'Terminated',
};

const STATE_COLORS = {
  [PROCESS_STATES.NEW]: 'var(--state-new)',
  [PROCESS_STATES.READY]: 'var(--state-ready)',
  [PROCESS_STATES.RUNNING]: 'var(--state-running)',
  [PROCESS_STATES.WAITING]: 'var(--state-waiting)',
  [PROCESS_STATES.TERMINATED]: 'var(--state-terminated)',
};

const DEFAULT_FS = {
  name: 'root',
  type: 'dir',
  children: [
    {
      name: 'system', type: 'dir', children: [
        { name: 'kernel.sys', type: 'file', content: '// Kernel bootstrap code\n0x1A2B3C4D\n0xDEADBEEF\n// Memory map initialized', size: '42KB' },
        { name: 'init.conf', type: 'file', content: '# OS Init Config\nscheduler=rr\nquantum=2\nmax_processes=64', size: '1KB' },
      ]
    },
    {
      name: 'users', type: 'dir', children: [
        {
          name: 'admin', type: 'dir', children: [
            {
              name: 'documents', type: 'dir', children: [
                { name: 'readme.txt', type: 'file', content: 'Welcome to OS Simulator!\n\nUse the File Manager to browse and manage files.\nUse the Process Monitor to spawn and manage processes.', size: '2KB' },
              ]
            },
            { name: 'notes.txt', type: 'file', content: 'TODO:\n- Fix scheduler bug\n- Add memory paging', size: '1KB' },
          ]
        }
      ]
    },
    {
      name: 'tmp', type: 'dir', children: []
    },
  ]
};

// ── Recursive FS helpers ────────────────────────────────────────────────────

function getNodeAtPath(root, pathArray) {
  let node = root;
  for (const seg of pathArray) {
    if (!node.children) return null;
    node = node.children.find(c => c.name === seg);
    if (!node) return null;
  }
  return node;
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function insertNodeAtPath(root, pathArray, newNode) {
  const clone = deepClone(root);
  const parent = pathArray.length === 0 ? clone : getNodeAtPath(clone, pathArray);
  if (!parent || parent.type !== 'dir') return root;
  if (parent.children.some(c => c.name === newNode.name)) return root; // name collision
  parent.children.push(newNode);
  return clone;
}

function deleteNodeAtPath(root, pathArray, name) {
  const clone = deepClone(root);
  const parent = pathArray.length === 0 ? clone : getNodeAtPath(clone, pathArray);
  if (!parent || !parent.children) return root;
  parent.children = parent.children.filter(c => c.name !== name);
  return clone;
}

function renameNodeAtPath(root, pathArray, oldName, newName) {
  const clone = deepClone(root);
  const parent = pathArray.length === 0 ? clone : getNodeAtPath(clone, pathArray);
  if (!parent || !parent.children) return root;
  if (parent.children.some(c => c.name === newName)) return root; // collision
  const target = parent.children.find(c => c.name === oldName);
  if (target) target.name = newName;
  return clone;
}

function updateContentAtPath(root, pathArray, name, content) {
  const clone = deepClone(root);
  const parent = pathArray.length === 0 ? clone : getNodeAtPath(clone, pathArray);
  if (!parent || !parent.children) return root;
  const target = parent.children.find(c => c.name === name);
  if (target && target.type === 'file') {
    target.content = content;
    target.size = `${content.length}B`;
  }
  return clone;
}

// ── Provider ────────────────────────────────────────────────────────────────

export const OSEngineProvider = ({ children }) => {
  const [processes, setProcesses] = useState([]);
  const [fileSystem, setFileSystem] = useState(deepClone(DEFAULT_FS));
  const [systemTime, setSystemTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [schedulerAlgorithm, setSchedulerAlgorithm] = useState('RR'); // 'RR' | 'FCFS'
  const [cpuQuantum, setCpuQuantum] = useState(2);
  const [cpuUsage, setCpuUsage] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState(38);
  const [diskActivity, setDiskActivity] = useState(0);
  const [ioQueue, setIoQueue] = useState([]);

  const quantumCounter = useRef(0);

  // ── Scheduler tick ────────────────────────────
  useEffect(() => {
    if (!isRunning) return;

    const tick = setInterval(() => {
      setSystemTime(t => t + 1);

      setProcesses(cur => {
        let procs = [...cur];

        // Move New → Ready
        procs = procs.map(p =>
          p.state === PROCESS_STATES.NEW ? { ...p, state: PROCESS_STATES.READY } : p
        );

        const runningIdx = procs.findIndex(p => p.state === PROCESS_STATES.RUNNING);
        const readyProcs = procs.filter(p => p.state === PROCESS_STATES.READY);
        let needsSwitch = false;

        if (runningIdx !== -1) {
          const p = { ...procs[runningIdx] };
          p.remainingTime -= 1;
          procs[runningIdx] = p;
          quantumCounter.current += 1;

          if (p.remainingTime <= 0) {
            procs[runningIdx] = { ...p, state: PROCESS_STATES.TERMINATED };
            needsSwitch = true;
          } else if (schedulerAlgorithm === 'RR' && quantumCounter.current >= cpuQuantum) {
            procs[runningIdx] = { ...p, state: PROCESS_STATES.READY };
            needsSwitch = true;
          }
          // FCFS never preempts — needsSwitch stays false unless process finished
        } else {
          needsSwitch = true;
        }

        if (needsSwitch && readyProcs.length > 0) {
          const nextId = readyProcs[0].id;
          const nextIdx = procs.findIndex(p => p.id === nextId);
          if (nextIdx !== -1) {
            procs[nextIdx] = { ...procs[nextIdx], state: PROCESS_STATES.RUNNING };
            quantumCounter.current = 0;
          }
        }

        // Simulate occasional I/O wait
        if (Math.random() < 0.05 && readyProcs.length > 1) {
          const waitCandidate = readyProcs[Math.floor(Math.random() * readyProcs.length)];
          const idx = procs.findIndex(p => p.id === waitCandidate.id);
          if (idx !== -1 && procs[idx].state === PROCESS_STATES.READY) {
            procs[idx] = { ...procs[idx], state: PROCESS_STATES.WAITING };
            const waitId = procs[idx].id;
            // Resume after ~2s
            setTimeout(() => {
              setProcesses(prev => prev.map(p =>
                p.id === waitId && p.state === PROCESS_STATES.WAITING
                  ? { ...p, state: PROCESS_STATES.READY }
                  : p
              ));
            }, 2000);
          }
        }

        return procs;
      });

      // ── Resource simulation ──────────────────
      setProcesses(cur => {
        const running = cur.filter(p => p.state === PROCESS_STATES.RUNNING).length;
        const ready = cur.filter(p => p.state === PROCESS_STATES.READY).length;
        const base = running * 30 + ready * 8;
        setCpuUsage(Math.min(98, base + (Math.random() * 10 - 5)));
        setMemoryUsage(prev => Math.min(95, Math.max(20, prev + (Math.random() * 4 - 2))));
        setDiskActivity(Math.random() < 0.3 ? Math.random() * 80 : Math.random() * 15);
        return cur;
      });

      // ── I/O queue simulation ─────────────────
      setIoQueue(prev => {
        const updated = prev
          .map(r => ({ ...r, remaining: r.remaining - 1 }))
          .filter(r => r.remaining > 0);
        if (Math.random() < 0.15) {
          const devices = ['Disk Read', 'Disk Write', 'Network', 'Keyboard', 'USB'];
          updated.push({
            id: Math.random().toString(36).slice(2, 7),
            device: devices[Math.floor(Math.random() * devices.length)],
            remaining: Math.floor(Math.random() * 4) + 1,
          });
        }
        return updated.slice(0, 6);
      });

    }, 1000);

    return () => clearInterval(tick);
  }, [isRunning, schedulerAlgorithm, cpuQuantum]);

  // ── Process actions ───────────────────────────
  const spawnProcess = useCallback((name, burstTime) => {
    const bt = burstTime || Math.floor(Math.random() * 10) + 2;
    setProcesses(prev => [...prev, {
      id: Math.random().toString(36).slice(2, 9),
      name: name || `Proc-${Math.floor(Math.random() * 1000)}`,
      state: PROCESS_STATES.NEW,
      burstTime: bt,
      remainingTime: bt,
      createdAt: systemTime,
    }]);
  }, [systemTime]);

  const killProcess = useCallback((id) => {
    setProcesses(prev => prev.map(p =>
      p.id === id ? { ...p, state: PROCESS_STATES.TERMINATED, remainingTime: 0 } : p
    ));
  }, []);

  const clearTerminated = useCallback(() => {
    setProcesses(prev => prev.filter(p => p.state !== PROCESS_STATES.TERMINATED));
  }, []);

  // ── File System actions ───────────────────────
  const createNode = useCallback((pathArray, name, type = 'file') => {
    setFileSystem(prev => insertNodeAtPath(prev, pathArray, {
      name,
      type,
      ...(type === 'file' ? { content: '', size: '0B' } : { children: [] }),
    }));
  }, []);

  const deleteNode = useCallback((pathArray, name) => {
    setFileSystem(prev => deleteNodeAtPath(prev, pathArray, name));
  }, []);

  const renameNode = useCallback((pathArray, oldName, newName) => {
    setFileSystem(prev => renameNodeAtPath(prev, pathArray, oldName, newName));
  }, []);

  const updateFileContent = useCallback((pathArray, name, content) => {
    setFileSystem(prev => updateContentAtPath(prev, pathArray, name, content));
  }, []);

  // ── Reset ─────────────────────────────────────
  const resetAll = useCallback(() => {
    setProcesses([]);
    setFileSystem(deepClone(DEFAULT_FS));
    setSystemTime(0);
    setIoQueue([]);
    setCpuUsage(0);
    setMemoryUsage(38);
    quantumCounter.current = 0;
  }, []);

  return (
    <OSEngineContext.Provider value={{
      processes, PROCESS_STATES, STATE_COLORS,
      systemTime, isRunning, setIsRunning,
      spawnProcess, killProcess, clearTerminated,
      fileSystem, createNode, deleteNode, renameNode, updateFileContent,
      schedulerAlgorithm, setSchedulerAlgorithm,
      cpuQuantum, setCpuQuantum,
      cpuUsage, memoryUsage, diskActivity, ioQueue,
      resetAll,
    }}>
      {children}
    </OSEngineContext.Provider>
  );
};

export const useOSEngine = () => useContext(OSEngineContext);
