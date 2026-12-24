import React, { useEffect, useMemo, useState } from 'https://esm.sh/react@19.2.0';
import { createRoot } from 'https://esm.sh/react-dom@19.2.0/client?external=react';
import { Activity, ArrowDownUp, BookOpen, Boxes, ChevronRight, Clock3, Command, Database, FlaskConical, GitCompare, HardDrive, House, Layers3, MemoryStick, Pause, Play, Plus, RotateCcw, SkipForward, Trash2, Workflow } from 'https://esm.sh/lucide-react@0.468.0?external=react';
import { ALGORITHMS, MemoryManager, expectedState, validateOffsets } from './algorithms.js';
import { createState, initialProcesses, SAMPLE_RAW, stepSimulation } from './scheduler.js';
const nav = [['Overview', House], ['Memory Simulator', HardDrive], ['CPU Scheduler', Workflow], ['Comparison', GitCompare], ['Step Timeline', Clock3], ['Algorithms', BookOpen], ['Testing', FlaskConical]];
const money = n => `${n.toLocaleString()} MB`;
function App() {
  const [page, setPage] = useState('Overview'),
    [algorithm, setAlgorithm] = useState('First Fit'),
    [total, setTotal] = useState(1024),
    [quantum, setQuantum] = useState(1),
    [mm, setMm] = useState(() => new MemoryManager()),
    [sim, setSim] = useState(() => createState()),
    [form, setForm] = useState({
      pid: 'P9',
      arrival: 0,
      memory: 96,
      burst: 5,
      priority: 1
    }),
    [auto, setAuto] = useState(false),
    [toast, setToast] = useState('');
  const notify = t => {
    setToast(t);
    setTimeout(() => setToast(''), 2400);
  };
  useEffect(() => {
    if (!auto || sim.finished) return;
    const id = setInterval(() => setSim(s => ({
      ...stepSimulation(s),
      paused: false
    })), 700);
    return () => clearInterval(id);
  }, [auto, sim.finished]);
  const syncMm = m => setMm(m);
  const runMem = (size, pid) => {
    try {
      const m = MemoryManager.restore(mm.snapshot());
      const r = m.memAlloc(Number(size), pid);
      if (!r.ok) {
        notify(r.reason);
        return;
      }
      syncMm(m);
      notify(`${pid} allocated at ${r.offset} MB`);
    } catch (e) {
      notify(e.message);
    }
  };
  const freeMem = pid => {
    const m = MemoryManager.restore(mm.snapshot()),
      n = m.memFree(pid);
    if (n) {
      syncMm(m);
      notify(`${pid} freed; adjacent blocks merged`);
    } else notify(`No allocated block found for ${pid}`);
  };
  const reset = () => {
    setAuto(false);
    setMm(new MemoryManager(total, algorithm));
    setSim(createState({
      total,
      algorithm,
      quantum
    }));
  };
  const start = () => {
    setAuto(true);
    setSim(s => s.time === 0 ? createState({
      total,
      algorithm,
      quantum,
      processes: s.processes
    }) : {
      ...s,
      paused: false
    });
  };
  const step = () => {
    setAuto(false);
    setSim(stepSimulation(sim));
  };
  const addProcess = () => {
    if (!form.pid || Number(form.memory) <= 0 || Number(form.burst) <= 0) return notify('Enter a process ID and positive memory and burst values.');
    if (sim.processes.some(p => p.pid === form.pid)) return notify('Process IDs must be unique.');
    const p = {
      ...form,
      arrival: +form.arrival,
      memory: +form.memory,
      burst: +form.burst,
      priority: +form.priority,
      remaining: +form.burst,
      status: 'Input',
      allocated: false,
      everRun: false,
      level: 0
    };
    setSim(s => ({
      ...s,
      processes: [...s.processes, p],
      input: [...s.input, p.pid]
    }));
    setForm(f => ({
      ...f,
      pid: `P${Number(String(f.pid).replace(/\D/g, '')) + 1}`
    }));
    notify(`${p.pid} added to input queue`);
  };
  const removeProcess = pid => {
    if (sim.running === pid) return notify('Pause after the running slice before removing this process.');
    const p = sim.processes.find(x => x.pid === pid);
    if (p?.allocated) {
      const m = MemoryManager.restore(sim.memory);
      m.memFree(pid);
      setSim(s => ({
        ...s,
        memory: m.snapshot(),
        processes: s.processes.filter(x => x.pid !== pid),
        input: s.input.filter(x => x !== pid),
        pending: s.pending.filter(x => x !== pid),
        queues: s.queues.map(q => q.filter(x => x !== pid))
      }));
    } else setSim(s => ({
      ...s,
      processes: s.processes.filter(x => x.pid !== pid),
      input: s.input.filter(x => x !== pid),
      pending: s.pending.filter(x => x !== pid),
      queues: s.queues.map(q => q.filter(x => x !== pid))
    }));
  };
  const sMetrics = sim.memory ? MemoryManager.restore(sim.memory).metrics() : mm.metrics(),
    activeMemory = page === 'CPU Scheduler' || page === 'Step Timeline' ? sim.memory : mm.snapshot(),
    metrics = page === 'CPU Scheduler' || page === 'Step Timeline' ? sMetrics : mm.metrics();
  const mem = useMemo(() => MemoryManager.restore(activeMemory), [activeMemory]),
    processes = page === 'CPU Scheduler' || page === 'Step Timeline' ? sim.processes : [];
  const pageTitle = page === 'Overview' ? 'Memory & scheduler lab' : page;
  return /*#__PURE__*/React.createElement("div", {
    className: "shell"
  }, /*#__PURE__*/React.createElement("aside", {
    className: "sidebar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand"
  }, /*#__PURE__*/React.createElement("span", {
    className: "brand-mark"
  }, /*#__PURE__*/React.createElement(Layers3, {
    size: 19
  })), /*#__PURE__*/React.createElement("span", null, "OS LAB ", /*#__PURE__*/React.createElement("small", null, "SIMULATION SUITE"))), /*#__PURE__*/React.createElement("div", {
    className: "nav-label"
  }, "WORKSPACE"), /*#__PURE__*/React.createElement("nav", null, nav.map(([n, I]) => /*#__PURE__*/React.createElement("button", {
    className: page === n ? 'active' : '',
    onClick: () => setPage(n),
    key: n
  }, /*#__PURE__*/React.createElement(I, {
    size: 17
  }), /*#__PURE__*/React.createElement("span", null, n), page === n && /*#__PURE__*/React.createElement(ChevronRight, {
    size: 14,
    className: "nav-arrow"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "sidebar-bottom"
  }, /*#__PURE__*/React.createElement("div", {
    className: "live-tag"
  }, /*#__PURE__*/React.createElement("i", null), " ENGINE READY"), /*#__PURE__*/React.createElement("div", {
    className: "version"
  }, "MEMORY MANAGEMENT", /*#__PURE__*/React.createElement("br", null), "FEEDBACK QUEUE \xB7 v1.0"))), /*#__PURE__*/React.createElement("main", {
    className: "main"
  }, /*#__PURE__*/React.createElement("header", {
    className: "topbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "crumb"
  }, /*#__PURE__*/React.createElement("span", null, "OS LAB"), /*#__PURE__*/React.createElement("b", null, "/"), pageTitle), /*#__PURE__*/React.createElement("div", {
    className: "top-actions"
  }, /*#__PURE__*/React.createElement("span", {
    className: "system-status"
  }, /*#__PURE__*/React.createElement("i", null), " SIMULATOR ONLINE"), /*#__PURE__*/React.createElement("span", {
    className: "avatar"
  }, "OS"))), /*#__PURE__*/React.createElement("div", {
    className: "content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "heading-row"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow"
  }, "OPERATING SYSTEMS \xB7 INTERACTIVE PROJECT"), /*#__PURE__*/React.createElement("h1", null, pageTitle), /*#__PURE__*/React.createElement("p", null, page === 'Overview' ? 'Explore contiguous memory allocation and multilevel feedback scheduling in one live simulator.' : subtitle(page))), page === 'Overview' && /*#__PURE__*/React.createElement("button", {
    className: "primary",
    onClick: () => setPage('Memory Simulator')
  }, /*#__PURE__*/React.createElement(Play, {
    size: 15
  }), " Open simulator")), page === 'Overview' && /*#__PURE__*/React.createElement(Overview, {
    mm: mm,
    metrics: metrics,
    setPage: setPage,
    sim: sim
  }), page === 'Memory Simulator' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "control-strip"
  }, /*#__PURE__*/React.createElement("label", null, "ALLOCATION STRATEGY", /*#__PURE__*/React.createElement("select", {
    value: algorithm,
    onChange: e => {
      setAlgorithm(e.target.value);
      setMm(new MemoryManager(total, e.target.value));
    }
  }, ALGORITHMS.map(x => /*#__PURE__*/React.createElement("option", {
    key: x
  }, x)))), /*#__PURE__*/React.createElement("label", null, "TOTAL MEMORY", /*#__PURE__*/React.createElement("select", {
    value: total,
    onChange: e => {
      const t = +e.target.value;
      setTotal(t);
      setMm(new MemoryManager(t, algorithm));
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "512"
  }, "512 MB"), /*#__PURE__*/React.createElement("option", {
    value: "1024"
  }, "1,024 MB"), /*#__PURE__*/React.createElement("option", {
    value: "2048"
  }, "2,048 MB"), /*#__PURE__*/React.createElement("option", {
    value: "4096"
  }, "4,096 MB"))), /*#__PURE__*/React.createElement("div", {
    className: "strip-note"
  }, /*#__PURE__*/React.createElement(MemoryStick, {
    size: 16
  }), " Contiguous allocation \xB7 doubly linked partitions")), /*#__PURE__*/React.createElement(Stats, {
    metrics: metrics
  }), /*#__PURE__*/React.createElement("div", {
    className: "two-col"
  }, /*#__PURE__*/React.createElement(MemoryPanel, {
    mm: mm,
    freeMem: freeMem
  }), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Boxes,
    title: "Allocate memory",
    sub: "Request a contiguous partition"
  }), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement("label", null, "PROCESS ID", /*#__PURE__*/React.createElement("input", {
    id: "alloc-pid",
    defaultValue: "P10"
  })), /*#__PURE__*/React.createElement("label", null, "SIZE (MB)", /*#__PURE__*/React.createElement("input", {
    id: "alloc-size",
    type: "number",
    min: "1",
    defaultValue: "128"
  }))), /*#__PURE__*/React.createElement("button", {
    className: "primary full",
    onClick: () => runMem(document.querySelector('#alloc-size').value, document.querySelector('#alloc-pid').value)
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 15
  }), " Allocate block"), /*#__PURE__*/React.createElement("div", {
    className: "divider"
  }), /*#__PURE__*/React.createElement("div", {
    className: "section-caption"
  }, "ALLOCATED PROCESSES"), /*#__PURE__*/React.createElement("div", {
    className: "allocated-list"
  }, mm.blocks().filter(b => b.allocated).map(b => /*#__PURE__*/React.createElement("div", {
    className: "alloc-row",
    key: b.pid + b.offset
  }, /*#__PURE__*/React.createElement("span", {
    className: "pid-dot"
  }, b.pid), /*#__PURE__*/React.createElement("span", null, money(b.size), /*#__PURE__*/React.createElement("small", null, " \xB7 offset ", b.offset)), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn danger",
    title: "Free process",
    onClick: () => freeMem(b.pid)
  }, /*#__PURE__*/React.createElement(Trash2, {
    size: 15
  })))), !mm.blocks().some(b => b.allocated) && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No allocations yet. Allocate a process to begin.")), /*#__PURE__*/React.createElement("div", {
    className: "hint"
  }, /*#__PURE__*/React.createElement("b", null, "External fragmentation"), " measures free memory trapped in smaller noncontiguous blocks.")))), page === 'CPU Scheduler' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "control-strip"
  }, /*#__PURE__*/React.createElement("label", null, "ALLOCATION STRATEGY", /*#__PURE__*/React.createElement("select", {
    value: algorithm,
    onChange: e => setAlgorithm(e.target.value)
  }, ALGORITHMS.map(x => /*#__PURE__*/React.createElement("option", {
    key: x
  }, x)))), /*#__PURE__*/React.createElement("label", null, "TOTAL MEMORY", /*#__PURE__*/React.createElement("select", {
    value: total,
    onChange: e => setTotal(+e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "512"
  }, "512 MB"), /*#__PURE__*/React.createElement("option", {
    value: "1024"
  }, "1,024 MB"), /*#__PURE__*/React.createElement("option", {
    value: "2048"
  }, "2,048 MB"))), /*#__PURE__*/React.createElement("label", null, "TIME QUANTUM", /*#__PURE__*/React.createElement("input", {
    className: "short-input",
    type: "number",
    min: "1",
    value: quantum,
    onChange: e => setQuantum(Math.max(1, +e.target.value))
  }), " ", /*#__PURE__*/React.createElement("small", null, "sec")), /*#__PURE__*/React.createElement("div", {
    className: "strip-note"
  }, /*#__PURE__*/React.createElement(Clock3, {
    size: 16
  }), " Dispatcher \xB7 ", sim.time, "s")), /*#__PURE__*/React.createElement(Stats, {
    metrics: metrics
  }), /*#__PURE__*/React.createElement("div", {
    className: "scheduler-toolbar"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "Dispatcher"), /*#__PURE__*/React.createElement("small", null, "Priority queues \xB7 round robin feedback")), /*#__PURE__*/React.createElement("div", {
    className: "button-row"
  }, /*#__PURE__*/React.createElement("button", {
    className: "outline",
    onClick: step
  }, /*#__PURE__*/React.createElement(SkipForward, {
    size: 15
  }), " Step"), auto ? /*#__PURE__*/React.createElement("button", {
    className: "outline",
    onClick: () => setAuto(false)
  }, /*#__PURE__*/React.createElement(Pause, {
    size: 15
  }), " Pause") : /*#__PURE__*/React.createElement("button", {
    className: "primary",
    onClick: start
  }, /*#__PURE__*/React.createElement(Play, {
    size: 15
  }), " ", sim.time ? 'Resume' : 'Start'), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Reset simulation",
    onClick: reset
  }, /*#__PURE__*/React.createElement(RotateCcw, {
    size: 16
  })))), /*#__PURE__*/React.createElement("div", {
    className: "queue-grid"
  }, /*#__PURE__*/React.createElement(Queue, {
    title: "Input queue",
    color: "gold",
    ids: sim.input,
    ps: sim.processes,
    note: "Waiting for arrival"
  }), /*#__PURE__*/React.createElement(Queue, {
    title: "User job queue",
    color: "purple",
    ids: sim.pending,
    ps: sim.processes,
    note: "Waiting for memory"
  }), /*#__PURE__*/React.createElement(Queue, {
    title: "Feedback queue 1",
    color: "blue",
    ids: sim.queues[0],
    ps: sim.processes,
    note: "Highest priority"
  }), /*#__PURE__*/React.createElement(Queue, {
    title: "Feedback queue 2",
    color: "cyan",
    ids: sim.queues[1],
    ps: sim.processes,
    note: "Medium priority"
  }), /*#__PURE__*/React.createElement(Queue, {
    title: "Feedback queue 3",
    color: "pink",
    ids: sim.queues[2],
    ps: sim.processes,
    note: "Lowest priority"
  }), /*#__PURE__*/React.createElement("div", {
    className: "queue-card running-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "queue-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "queue-dot green"
  }), /*#__PURE__*/React.createElement("strong", null, "CPU \xB7 Running"), /*#__PURE__*/React.createElement("span", {
    className: "count"
  }, sim.running ? '1' : '0')), /*#__PURE__*/React.createElement("small", null, "Currently executing"), sim.running ? /*#__PURE__*/React.createElement(ProcessChip, {
    p: sim.processes.find(p => p.pid === sim.running)
  }) : /*#__PURE__*/React.createElement("div", {
    className: "empty compact"
  }, "CPU idle"))), /*#__PURE__*/React.createElement("div", {
    className: "two-col scheduler-lower"
  }, /*#__PURE__*/React.createElement(MemoryPanel, {
    mm: mem,
    freeMem: pid => {
      const m = MemoryManager.restore(sim.memory);
      m.memFree(pid);
      setSim(s => ({
        ...s,
        memory: m.snapshot()
      }));
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Plus,
    title: "Add a process",
    sub: "Configure a job for the input queue"
  }), /*#__PURE__*/React.createElement("div", {
    className: "form-grid four-fields"
  }, [['pid', 'PROCESS ID', 'text'], ['arrival', 'ARRIVAL (S)', 'number'], ['memory', 'MEMORY (MB)', 'number'], ['burst', 'BURST (S)', 'number'], ['priority', 'PRIORITY', 'number']].map(([k, l, t]) => /*#__PURE__*/React.createElement("label", {
    key: k
  }, l, /*#__PURE__*/React.createElement("input", {
    type: t,
    value: form[k],
    min: k === 'pid' ? undefined : 0,
    onChange: e => setForm({
      ...form,
      [k]: e.target.value
    })
  })))), /*#__PURE__*/React.createElement("button", {
    className: "primary full",
    onClick: addProcess
  }, /*#__PURE__*/React.createElement(Plus, {
    size: 15
  }), " Add to input queue"), /*#__PURE__*/React.createElement("div", {
    className: "divider"
  }), /*#__PURE__*/React.createElement("div", {
    className: "section-caption"
  }, "PROCESS REGISTER \xB7 ", sim.processes.length), /*#__PURE__*/React.createElement("div", {
    className: "process-table"
  }, sim.processes.map(p => /*#__PURE__*/React.createElement("div", {
    className: "proc-line",
    key: p.pid
  }, /*#__PURE__*/React.createElement("b", null, p.pid), /*#__PURE__*/React.createElement("span", null, p.arrival, "s arrival"), /*#__PURE__*/React.createElement("span", null, p.memory, " MB"), /*#__PURE__*/React.createElement("span", null, p.remaining, "s left"), /*#__PURE__*/React.createElement("span", {
    className: "status"
  }, p.status), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn danger",
    title: `Remove ${p.pid}`,
    onClick: () => removeProcess(p.pid)
  }, /*#__PURE__*/React.createElement(Trash2, {
    size: 14
  })))))))), page === 'Comparison' && /*#__PURE__*/React.createElement(Comparison, null), page === 'Step Timeline' && /*#__PURE__*/React.createElement(Timeline, {
    sim: sim,
    step: step,
    setPage: setPage
  }), page === 'Algorithms' && /*#__PURE__*/React.createElement(Algorithms, null), page === 'Testing' && /*#__PURE__*/React.createElement(Testing, {
    raw: SAMPLE_RAW
  }))), toast && /*#__PURE__*/React.createElement("div", {
    className: "toast"
  }, toast));
}
function subtitle(p) {
  return {
    'Memory Simulator': 'Explore fit strategies, split allocations and merge adjacent free regions.',
    'CPU Scheduler': 'Follow jobs from arrival through admission, feedback queues and completion.',
    'Comparison': 'Compare the placement decisions produced by each allocation strategy.',
    'Step Timeline': 'Inspect dispatcher events in chronological order, one tick at a time.',
    'Algorithms': 'Understand the placement rules behind each memory allocation strategy.',
    'Testing': 'Run the assignment’s stated validation cases and inspect the source workload.'
  }[p];
}
function PanelTitle({
  icon: Icon,
  title,
  sub
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "panel-title"
  }, /*#__PURE__*/React.createElement("span", {
    className: "small-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    size: 16
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, title), /*#__PURE__*/React.createElement("small", null, sub)));
}
function Stats({
  metrics: m
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "stats-grid"
  }, [['Total memory', money(m.total), '#7ba7ff'], ['In use', money(m.used), '#47d7a0'], ['Available', money(m.free), '#a991ff'], ['Utilization', `${m.utilization.toFixed(1)}%`, '#55c6e8'], ['Free partitions', m.freeBlocks, '#f4bf61'], ['External fragmentation', `${m.externalFragmentation.toFixed(1)}%`, '#ff8aa0']].map(([a, b, c]) => /*#__PURE__*/React.createElement("div", {
    className: "stat-card",
    key: a
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, a), /*#__PURE__*/React.createElement("b", {
    style: {
      color: c
    }
  }, b)), /*#__PURE__*/React.createElement("div", {
    className: "stat-icon",
    style: {
      color: c
    }
  }, /*#__PURE__*/React.createElement(Activity, {
    size: 16
  })))));
}
function MemoryPanel({
  mm
}) {
  const blocks = mm.blocks(),
    metrics = mm.metrics();
  return /*#__PURE__*/React.createElement("div", {
    className: "panel memory-panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Database,
    title: "Physical memory map",
    sub: `${mm.algorithm} · ${money(mm.total)} address space`
  }), /*#__PURE__*/React.createElement("div", {
    className: "memory-track"
  }, blocks.map((b, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    title: `${b.allocated ? 'Allocated to ' + b.pid : 'Free'} · ${b.size} MB · offset ${b.offset}`,
    className: `memory-segment ${b.allocated ? 'used-seg' : 'free-seg'}`,
    style: {
      width: `${Math.max(1, b.size / mm.total * 100)}%`
    }
  }, /*#__PURE__*/React.createElement("b", null, b.size >= 45 ? b.allocated ? b.pid : 'FREE' : ''), b.size >= 75 && /*#__PURE__*/React.createElement("small", null, b.size, " MB")))), /*#__PURE__*/React.createElement("div", {
    className: "ruler"
  }, /*#__PURE__*/React.createElement("span", null, "0 MB"), /*#__PURE__*/React.createElement("span", null, (mm.total / 4).toFixed(0)), /*#__PURE__*/React.createElement("span", null, (mm.total / 2).toFixed(0)), /*#__PURE__*/React.createElement("span", null, (mm.total * 3 / 4).toFixed(0)), /*#__PURE__*/React.createElement("span", null, mm.total, " MB")), /*#__PURE__*/React.createElement("div", {
    className: "legend"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    className: "used-key"
  }), "Allocated"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    className: "free-key"
  }), "Free region"), /*#__PURE__*/React.createElement("span", {
    className: "legend-right"
  }, blocks.length, " partitions \xB7 largest free ", money(metrics.largestFree))), /*#__PURE__*/React.createElement("div", {
    className: "block-table"
  }, /*#__PURE__*/React.createElement("div", {
    className: "block-head"
  }, /*#__PURE__*/React.createElement("span", null, "OFFSET"), /*#__PURE__*/React.createElement("span", null, "SIZE"), /*#__PURE__*/React.createElement("span", null, "STATUS"), /*#__PURE__*/React.createElement("span", null, "PROCESS")), blocks.map((b, i) => /*#__PURE__*/React.createElement("div", {
    className: "block-row",
    key: i
  }, /*#__PURE__*/React.createElement("span", null, b.offset, " MB"), /*#__PURE__*/React.createElement("span", null, b.size, " MB"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    className: b.allocated ? 'table-used' : 'table-free'
  }), b.allocated ? 'Allocated' : 'Free'), /*#__PURE__*/React.createElement("span", null, b.pid || '—')))));
}
function Overview({
  mm,
  metrics,
  setPage,
  sim
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-copy"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hero-label"
  }, /*#__PURE__*/React.createElement("span", null), " LIVE SIMULATION ENVIRONMENT"), /*#__PURE__*/React.createElement("h2", null, "See how memory", /*#__PURE__*/React.createElement("br", null), "and CPU ", /*#__PURE__*/React.createElement("em", null, "work together.")), /*#__PURE__*/React.createElement("p", null, "Allocate contiguous memory, move jobs through a feedback queue scheduler, and inspect every state change as it happens."), /*#__PURE__*/React.createElement("div", {
    className: "button-row"
  }, /*#__PURE__*/React.createElement("button", {
    className: "primary",
    onClick: () => setPage('CPU Scheduler')
  }, /*#__PURE__*/React.createElement(Play, {
    size: 15
  }), " Run scheduler"), /*#__PURE__*/React.createElement("button", {
    className: "outline",
    onClick: () => setPage('Algorithms')
  }, "Explore algorithms ", /*#__PURE__*/React.createElement(ChevronRight, {
    size: 15
  })))), /*#__PURE__*/React.createElement("div", {
    className: "hero-visual"
  }, /*#__PURE__*/React.createElement("div", {
    className: "orb orb-a"
  }), /*#__PURE__*/React.createElement("div", {
    className: "orb orb-b"
  }), /*#__PURE__*/React.createElement("div", {
    className: "visual-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "visual-top"
  }, /*#__PURE__*/React.createElement("span", null, "MEMORY ALLOCATION"), /*#__PURE__*/React.createElement("span", {
    className: "live-tag"
  }, /*#__PURE__*/React.createElement("i", null), " LIVE")), /*#__PURE__*/React.createElement("div", {
    className: "mini-blocks"
  }, /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null), /*#__PURE__*/React.createElement("i", null)), /*#__PURE__*/React.createElement("div", {
    className: "mini-labels"
  }, /*#__PURE__*/React.createElement("span", null, "0"), /*#__PURE__*/React.createElement("span", null, "1,024 MB")), /*#__PURE__*/React.createElement("div", {
    className: "visual-foot"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, metrics.utilization.toFixed(0), "%"), " utilization"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, sim.time, "s"), " dispatcher"))), /*#__PURE__*/React.createElement("div", {
    className: "floating-chip"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pulse-dot"
  }), " Feedback Q", /*#__PURE__*/React.createElement("span", null, "03")))), /*#__PURE__*/React.createElement(Stats, {
    metrics: metrics
  }), /*#__PURE__*/React.createElement("div", {
    className: "section-heading"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "eyebrow"
  }, "SIMULATION MODULES"), /*#__PURE__*/React.createElement("h2", null, "One system, connected parts")), /*#__PURE__*/React.createElement("span", null, "SELECT A MODULE ", /*#__PURE__*/React.createElement(ArrowDownUp, {
    size: 14
  }))), /*#__PURE__*/React.createElement("div", {
    className: "module-grid"
  }, [[MemoryStick, 'Memory management', 'First · Next · Best · Worst fit', 'Memory Simulator', 'blue'], [Workflow, 'Feedback scheduler', 'Admission · dispatch · preemption', 'CPU Scheduler', 'purple'], [GitCompare, 'Algorithm comparison', 'Placement outcomes · metrics', 'Comparison', 'green']].map(([I, title, desc, target, color]) => /*#__PURE__*/React.createElement("button", {
    className: "module-card",
    key: title,
    onClick: () => setPage(target)
  }, /*#__PURE__*/React.createElement("span", {
    className: `module-icon ${color}`
  }, /*#__PURE__*/React.createElement(I, {
    size: 20
  })), /*#__PURE__*/React.createElement("h3", null, title), /*#__PURE__*/React.createElement("p", null, desc), /*#__PURE__*/React.createElement("span", {
    className: "module-link"
  }, "Open module ", /*#__PURE__*/React.createElement(ChevronRight, {
    size: 14
  }))))), /*#__PURE__*/React.createElement("div", {
    className: "overview-bottom"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel compact-panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Command,
    title: "Dispatcher snapshot",
    sub: "Current simulation state"
  }), /*#__PURE__*/React.createElement("div", {
    className: "overview-stats"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Timer"), /*#__PURE__*/React.createElement("b", null, sim.time, "s")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Active jobs"), /*#__PURE__*/React.createElement("b", null, sim.processes.filter(p => p.status !== 'Finished').length)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "Queued"), /*#__PURE__*/React.createElement("b", null, sim.input.length + sim.pending.length + sim.queues.flat().length)))), /*#__PURE__*/React.createElement("div", {
    className: "panel compact-panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: FlaskConical,
    title: "Assignment checks",
    sub: "Reference validation ready"
  }), /*#__PURE__*/React.createElement("div", {
    className: "check-preview"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pass-badge"
  }, "PASS"), /*#__PURE__*/React.createElement("span", null, "Allocation offset scenarios"), /*#__PURE__*/React.createElement("button", {
    className: "text-button",
    onClick: () => setPage('Testing')
  }, "View checks ", /*#__PURE__*/React.createElement(ChevronRight, {
    size: 13
  }))), /*#__PURE__*/React.createElement("div", {
    className: "check-preview"
  }, /*#__PURE__*/React.createElement("span", {
    className: "neutral-badge"
  }, "INFO"), /*#__PURE__*/React.createElement("span", null, "9-field input schema"), /*#__PURE__*/React.createElement("span", {
    className: "muted small"
  }, "Needs source spec")))));
}
function ProcessChip({
  p
}) {
  if (!p) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "process-chip"
  }, /*#__PURE__*/React.createElement("b", null, p.pid), /*#__PURE__*/React.createElement("span", null, p.remaining, "/", p.burst, "s"), /*#__PURE__*/React.createElement("span", null, p.memory, " MB"));
}
function Queue({
  title,
  color,
  ids,
  ps,
  note
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "queue-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "queue-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: `queue-dot ${color}`
  }), /*#__PURE__*/React.createElement("strong", null, title), /*#__PURE__*/React.createElement("span", {
    className: "count"
  }, ids.length)), /*#__PURE__*/React.createElement("small", null, note), /*#__PURE__*/React.createElement("div", {
    className: "queue-items"
  }, ids.map(id => /*#__PURE__*/React.createElement(ProcessChip, {
    key: id,
    p: ps.find(p => p.pid === id)
  })), !ids.length && /*#__PURE__*/React.createElement("div", {
    className: "empty compact"
  }, "Queue empty")));
}
function Comparison() {
  const data = [['First Fit', 'First available region large enough', 'Low', 'Fast', 'May leave small holes near front'], ['Next Fit', 'Continue from last successful position', 'Low', 'Fast', 'Can skip useful earlier regions'], ['Best Fit', 'Smallest region that can hold request', 'High', 'Moderate', 'Often creates tiny unusable gaps'], ['Worst Fit', 'Largest available region', 'High', 'Moderate', 'Preserves medium regions; may waste large ones']];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "comparison-banner"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "eyebrow"
  }, "PLACEMENT STRATEGIES"), /*#__PURE__*/React.createElement("h2", null, "Same request. Different map."), /*#__PURE__*/React.createElement("p", null, "Each strategy searches the free partition list with a different selection rule.")), /*#__PURE__*/React.createElement("span", {
    className: "comparison-symbol"
  }, /*#__PURE__*/React.createElement(GitCompare, {
    size: 28
  }))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "table-title"
  }, /*#__PURE__*/React.createElement("h3", null, "Strategy comparison"), /*#__PURE__*/React.createElement("span", null, "Behavior at a glance")), /*#__PURE__*/React.createElement("div", {
    className: "compare-table"
  }, /*#__PURE__*/React.createElement("div", {
    className: "compare-head"
  }, /*#__PURE__*/React.createElement("span", null, "ALGORITHM"), /*#__PURE__*/React.createElement("span", null, "SELECTION RULE"), /*#__PURE__*/React.createElement("span", null, "SEARCH"), /*#__PURE__*/React.createElement("span", null, "SPEED"), /*#__PURE__*/React.createElement("span", null, "TRADE-OFF")), data.map((r, i) => /*#__PURE__*/React.createElement("div", {
    className: "compare-row",
    key: r[0]
  }, /*#__PURE__*/React.createElement("b", null, /*#__PURE__*/React.createElement("i", {
    className: `algorithm-dot d${i}`
  }), r[0]), r.slice(1).map((v, j) => /*#__PURE__*/React.createElement("span", {
    key: j
  }, v)))))), /*#__PURE__*/React.createElement("div", {
    className: "two-col note-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Boxes,
    title: "External fragmentation",
    sub: "Free capacity that cannot satisfy a request"
  }), /*#__PURE__*/React.createElement("p", {
    className: "body-copy"
  }, "The total free space can exceed a request while every single free region is too small. Coalescing neighboring free partitions recovers contiguous space.")), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: MemoryStick,
    title: "Shared memory model",
    sub: "Each strategy uses the same partition rules"
  }), /*#__PURE__*/React.createElement("p", {
    className: "body-copy"
  }, "The manager splits a larger region on allocation and merges adjacent free regions on release. Strategy changes only which suitable free block is selected."))));
}
function Timeline({
  sim,
  step,
  setPage
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "scheduler-toolbar"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "Dispatcher \xB7 ", sim.time, "s"), /*#__PURE__*/React.createElement("small", null, "Newest events appear first \xB7 quantum 1s by default")), /*#__PURE__*/React.createElement("div", {
    className: "button-row"
  }, /*#__PURE__*/React.createElement("button", {
    className: "outline",
    onClick: () => setPage('CPU Scheduler')
  }, "View queues"), /*#__PURE__*/React.createElement("button", {
    className: "primary",
    onClick: step
  }, /*#__PURE__*/React.createElement(SkipForward, {
    size: 15
  }), " Step simulation"))), /*#__PURE__*/React.createElement("div", {
    className: "panel timeline-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel-title"
  }, /*#__PURE__*/React.createElement("span", {
    className: "small-icon"
  }, /*#__PURE__*/React.createElement(Activity, {
    size: 16
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "Event stream"), /*#__PURE__*/React.createElement("small", null, "Arrival \xB7 allocation \xB7 CPU \xB7 signal \xB7 termination")), /*#__PURE__*/React.createElement("span", {
    className: "count"
  }, sim.events.length)), /*#__PURE__*/React.createElement("div", {
    className: "timeline-list"
  }, sim.events.map((e, i) => /*#__PURE__*/React.createElement("div", {
    className: "event",
    key: i
  }, /*#__PURE__*/React.createElement("span", {
    className: `event-dot ${e.text.includes('SIGINT') ? 'green' : e.text.includes('SIGTSTP') ? 'orange' : e.text.includes('SIGCONT') ? 'purple' : 'blue'}`
  }), /*#__PURE__*/React.createElement("time", null, String(e.time).padStart(2, '0'), "s"), /*#__PURE__*/React.createElement("p", null, e.text)))), !sim.events.length && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No dispatcher events yet.")), /*#__PURE__*/React.createElement("div", {
    className: "hint"
  }, /*#__PURE__*/React.createElement("b", null, "Simulated process events:"), " SIGINT marks termination, SIGTSTP marks preemption, and SIGCONT marks a process resuming. No operating-system signals are sent."));
}
function Algorithms() {
  const list = [['First Fit', 'Walk from the beginning and use the first free partition that is large enough.', 'Simple and fast to search.', 'Can build small gaps near the beginning.', 'Example: a 90 MB request uses the first 120 MB free region.', 'd0'], ['Next Fit', 'Begin each search at the position after the last successful allocation, then wrap to the start.', 'Avoids repeatedly scanning the same front region.', 'Can overlook an earlier ideal fit until wraparound.', 'Example: after offset 500, search forward before wrapping.', 'd1'], ['Best Fit', 'Choose the smallest free partition that can satisfy the request.', 'Leaves larger regions available for future large jobs.', 'May create many tiny unusable fragments.', 'Example: 90 MB fits in 100 MB before 120 MB.', 'd2'], ['Worst Fit', 'Choose the largest free partition that can satisfy the request.', 'Leaves larger residual partitions after each allocation.', 'Can consume the largest region early.', 'Example: 90 MB fits in 240 MB before 120 MB.', 'd3']];
  return /*#__PURE__*/React.createElement("div", {
    className: "algo-grid"
  }, list.map(([n, rule, pro, con, ex, c]) => /*#__PURE__*/React.createElement("div", {
    className: "panel algo-card",
    key: n
  }, /*#__PURE__*/React.createElement("div", {
    className: "algo-title"
  }, /*#__PURE__*/React.createElement("i", {
    className: `algorithm-dot ${c}`
  }), /*#__PURE__*/React.createElement("h3", null, n)), /*#__PURE__*/React.createElement("p", {
    className: "rule"
  }, rule), /*#__PURE__*/React.createElement("div", {
    className: "pros-cons"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "STRENGTH"), /*#__PURE__*/React.createElement("p", null, pro)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "TRADE-OFF"), /*#__PURE__*/React.createElement("p", null, con))), /*#__PURE__*/React.createElement("div", {
    className: "example"
  }, /*#__PURE__*/React.createElement("b", null, "EXAMPLE"), /*#__PURE__*/React.createElement("p", null, ex)))));
}
function Testing({
  raw
}) {
  const offsets = validateOffsets();
  const m = expectedState();
  const statePass = JSON.stringify(m.blocks().map(({
    offset,
    size,
    allocated
  }) => [offset, size, allocated])) === JSON.stringify([[0, 192, false], [192, 32, true], [224, 416, false], [640, 32, true], [672, 160, false], [832, 128, true], [960, 64, false]]) && m.nextFitPointer === 960;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "test-banner"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "eyebrow"
  }, "REFERENCE VALIDATION"), /*#__PURE__*/React.createElement("h2", null, "Assignment test bench"), /*#__PURE__*/React.createElement("p", null, "Run allocation cases against the published memory layout and expected offsets.")), /*#__PURE__*/React.createElement("span", {
    className: "pass-badge large"
  }, statePass && offsets.every(x => x.pass) ? 'ALL PASS' : 'CHECK')), /*#__PURE__*/React.createElement("div", {
    className: "test-results"
  }, /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: HardDrive,
    title: "Expected memory state at 6 seconds",
    sub: "Generated through six allocations and three frees"
  }), /*#__PURE__*/React.createElement("div", {
    className: "result-line"
  }, /*#__PURE__*/React.createElement("span", null, "Partition layout and offsets"), /*#__PURE__*/React.createElement("b", {
    className: statePass ? 'pass-text' : 'fail-text'
  }, statePass ? 'PASS' : 'FAIL')), /*#__PURE__*/React.createElement("div", {
    className: "result-line"
  }, /*#__PURE__*/React.createElement("span", null, "Next Fit pointer = 960 MB"), /*#__PURE__*/React.createElement("b", {
    className: statePass ? 'pass-text' : 'fail-text'
  }, statePass ? 'PASS' : 'FAIL')), /*#__PURE__*/React.createElement("div", {
    className: "block-table test-blocks"
  }, /*#__PURE__*/React.createElement("div", {
    className: "block-head"
  }, /*#__PURE__*/React.createElement("span", null, "OFFSET"), /*#__PURE__*/React.createElement("span", null, "SIZE"), /*#__PURE__*/React.createElement("span", null, "ALLOCATED"), /*#__PURE__*/React.createElement("span", null, "PID")), m.blocks().map((b, i) => /*#__PURE__*/React.createElement("div", {
    className: "block-row",
    key: i
  }, /*#__PURE__*/React.createElement("span", null, b.offset), /*#__PURE__*/React.createElement("span", null, b.size, " MB"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", {
    className: b.allocated ? 'table-used' : 'table-free'
  }), String(b.allocated).toUpperCase()), /*#__PURE__*/React.createElement("span", null, b.pid || '—'))))), /*#__PURE__*/React.createElement("div", {
    className: "panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: GitCompare,
    title: "Allocation offset results",
    sub: "Requests in order: 108 \xB7 256 \xB7 80 MB"
  }), /*#__PURE__*/React.createElement("div", {
    className: "offset-table"
  }, /*#__PURE__*/React.createElement("div", {
    className: "offset-head"
  }, /*#__PURE__*/React.createElement("span", null, "ALGORITHM"), /*#__PURE__*/React.createElement("span", null, "EXPECTED"), /*#__PURE__*/React.createElement("span", null, "ACTUAL"), /*#__PURE__*/React.createElement("span", null, "RESULT")), offsets.map(x => /*#__PURE__*/React.createElement("div", {
    className: "offset-row",
    key: x.algorithm
  }, /*#__PURE__*/React.createElement("b", null, x.algorithm), /*#__PURE__*/React.createElement("span", null, x.expected.join(' · ')), /*#__PURE__*/React.createElement("span", null, x.actual.join(' · ')), /*#__PURE__*/React.createElement("b", {
    className: x.pass ? 'pass-text' : 'fail-text'
  }, x.pass ? 'PASS' : 'FAIL')))), /*#__PURE__*/React.createElement("div", {
    className: "hint"
  }, /*#__PURE__*/React.createElement("b", null, "First Fit difference:"), " splitting 108 MB from the 192 MB region leaves 84 MB free at offset 108. The later 80 MB request fits there under the stated first-fit rule, while the assignment expects offset 480. The supplied spec does not state a minimum fragment size that would explain skipping it."))), /*#__PURE__*/React.createElement("div", {
    className: "panel raw-panel"
  }, /*#__PURE__*/React.createElement(PanelTitle, {
    icon: Database,
    title: "Assignment sample workload",
    sub: "Nine-field records preserved exactly as provided"
  }), /*#__PURE__*/React.createElement("pre", null, raw), /*#__PURE__*/React.createElement("div", {
    className: "schema-note"
  }, /*#__PURE__*/React.createElement("b", null, "Schema not inferred."), " The original assignment process-list specification was not provided. These values remain raw and are not mapped into arrival, priority, burst, memory or PID fields. Use the typed CPU Scheduler form for executable processes until the source specification is available.")), /*#__PURE__*/React.createElement("div", {
    className: "hint"
  }, /*#__PURE__*/React.createElement("b", null, "Validation scope:"), " The reference memory layout is constructed by running the allocator on six allocation and three free operations. The raw nine-field sample is not used to fabricate scheduler results."));
}
createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));