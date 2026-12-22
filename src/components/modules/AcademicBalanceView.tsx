import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Check, Plus, Trash2, Brain, Clock3, AlertCircle } from 'lucide-react';

type Task = { id: string; title: string; course: string; due: string; kind: 'Assignment' | 'Exam' | 'Project' | 'Personal'; done: boolean };
const KEY = 'thrive-academic-balance-v1';
const today = () => new Date().toISOString().slice(0, 10);
const initial: Task[] = [
  { id: 'demo-1', title: 'Revise probability distributions', course: 'Engineering Mathematics', due: today(), kind: 'Exam', done: false },
  { id: 'demo-2', title: 'Complete DBMS lab record', course: 'DBMS', due: today(), kind: 'Assignment', done: false },
  { id: 'demo-3', title: 'Review C++ OOP concepts', course: 'Object Oriented Programming', due: today(), kind: 'Personal', done: true },
];

export const AcademicBalanceView: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    try { const saved = localStorage.getItem(KEY); return saved ? JSON.parse(saved) as Task[] : initial; } catch { return initial; }
  });
  const [stress, setStress] = useState(5);
  const [stressReason, setStressReason] = useState('Exams');
  const [stressNote, setStressNote] = useState('');
  const [stressLogs, setStressLogs] = useState<{ level: number; reason: string; note: string; date: string }[]>(() => { try { return JSON.parse(localStorage.getItem('thrive-stress-checkins-v1') || '[]') as { level: number; reason: string; note: string; date: string }[]; } catch { return []; } });
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [due, setDue] = useState(today());
  const [kind, setKind] = useState<Task['kind']>('Assignment');

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem('thrive-stress-checkins-v1', JSON.stringify(stressLogs)); }, [stressLogs]);
  const pending = tasks.filter(t => !t.done).length;
  const completed = tasks.length - pending;
  const sorted = useMemo(() => [...tasks].sort((a,b) => a.due.localeCompare(b.due)), [tasks]);
  const addTask = (e: React.FormEvent) => {
    e.preventDefault(); if (!title.trim()) return;
    setTasks(prev => [...prev, { id: crypto.randomUUID(), title: title.trim(), course: course.trim() || 'General', due, kind, done: false }]);
    setTitle(''); setCourse('');
  };
  const logStress = () => {
    setStressLogs(prev => [{ level: stress, reason: stressReason, note: stressNote.trim(), date: new Date().toLocaleString() }, ...prev].slice(0, 12));
    setStressNote('');
  };
  const toggle = (id: string) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = (id: string) => setTasks(prev => prev.filter(t => t.id !== id));
  const stressLabel = stress <= 3 ? 'Low' : stress <= 6 ? 'Moderate' : stress <= 8 ? 'High' : 'Very high';

  return <div className="space-y-6 pb-10">
    <div className="rounded-[28px] bg-gradient-to-br from-[#30215C] via-[#5941A8] to-[#8A70D6] p-7 sm:p-9 text-white shadow-xl">
      <div className="flex items-center gap-2 text-white/75 text-sm font-semibold"><BookOpen className="w-4 h-4"/> STUDENT WELLNESS</div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold mt-3">Academic Balance Planner</h1>
      <p className="text-white/75 mt-2 max-w-2xl">Make room for learning, deadlines and your well-being. Plan realistically, notice your stress, and take one step at a time.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-7">
        <div className="rounded-2xl bg-white/10 border border-white/15 p-4"><p className="text-xs text-white/70">Open tasks</p><p className="text-3xl font-bold mt-1">{pending}</p></div>
        <div className="rounded-2xl bg-white/10 border border-white/15 p-4"><p className="text-xs text-white/70">Completed</p><p className="text-3xl font-bold mt-1">{completed}</p></div>
        <div className="rounded-2xl bg-white/10 border border-white/15 p-4 col-span-2 sm:col-span-1"><p className="text-xs text-white/70">Today's reminder</p><p className="font-semibold mt-2">Progress over perfection</p></div>
      </div>
    </div>

    <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_.85fr] gap-5">
      <section className="thrive-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-wider font-bold text-[#8B7BB5]">Your workload</p><h2 className="text-xl font-bold text-[#24194A] mt-1">Academic deadlines</h2></div><span className="rounded-full bg-[#F0EBFF] px-3 py-1.5 text-xs font-semibold text-[#5A42B2]">{pending} pending</span></div>
        <form onSubmit={addTask} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
          <input value={title} onChange={e=>setTitle(e.target.value)} required placeholder="Task or exam name" className="sm:col-span-2 rounded-xl border border-[#E8E1F5] bg-white px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9B86ED]/30"/>
          <input value={course} onChange={e=>setCourse(e.target.value)} placeholder="Subject / course" className="rounded-xl border border-[#E8E1F5] px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9B86ED]/30"/>
          <select value={kind} onChange={e=>setKind(e.target.value as Task['kind'])} className="rounded-xl border border-[#E8E1F5] bg-white px-3.5 py-3 text-sm"><option>Assignment</option><option>Exam</option><option>Project</option><option>Personal</option></select>
          <input type="date" value={due} onChange={e=>setDue(e.target.value)} className="rounded-xl border border-[#E8E1F5] bg-white px-3.5 py-3 text-sm"/>
          <button className="rounded-xl bg-[#6247C5] hover:bg-[#5036AE] text-white font-semibold text-sm px-4 py-3 flex items-center justify-center gap-2"><Plus className="w-4 h-4"/> Add to planner</button>
        </form>
        <div className="mt-5 space-y-2">
          {sorted.length ? sorted.map(task=><div key={task.id} className="flex items-center gap-3 rounded-2xl border border-[#EEE9F8] bg-white/80 p-3">
            <button onClick={()=>toggle(task.id)} aria-label={task.done?'Mark incomplete':'Mark complete'} className={`w-6 h-6 shrink-0 rounded-full border flex items-center justify-center ${task.done?'bg-[#6B4EFF] border-[#6B4EFF] text-white':'border-[#C9BEE6] text-transparent'}`}><Check className="w-3.5 h-3.5"/></button>
            <div className="min-w-0 flex-1"><p className={`text-sm font-semibold ${task.done?'line-through text-[#A39BB8]':'text-[#30264D]'}`}>{task.title}</p><p className="text-xs text-[#8A819F] mt-0.5">{task.course} · {task.kind} · Due {task.due}</p></div>
            <button onClick={()=>remove(task.id)} aria-label="Delete task" className="p-2 text-[#A59BB9] hover:text-rose-500"><Trash2 className="w-4 h-4"/></button>
          </div>) : <p className="text-sm text-[#8A819F] py-6 text-center">No tasks yet. Add your first deadline above.</p>}
        </div>
      </section>

      <section className="thrive-card rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-[#7058C8]"><Brain className="w-5 h-5"/><p className="text-xs uppercase tracking-wider font-bold">Stress check-in</p></div>
        <h2 className="text-xl font-bold text-[#24194A] mt-2">How pressured do you feel?</h2>
        <p className="text-sm text-[#817795] mt-1">A quick self-check, not a diagnosis. Your entries stay in this browser.</p>
        <div className="mt-6 flex items-end justify-between"><span className="text-sm text-[#6F6686]">Stress level</span><span className="text-3xl font-bold text-[#6247C5]">{stress}<span className="text-sm text-[#9A91AD]"> / 10</span></span></div>
        <input type="range" min="1" max="10" value={stress} onChange={e=>setStress(Number(e.target.value))} className="w-full mt-3 accent-[#6B4EFF]"/>
        <div className="flex justify-between text-xs text-[#9A91AD]"><span>Calm</span><span>Overwhelmed</span></div>
        <div className="mt-4 rounded-2xl bg-[#F5F1FF] p-4"><p className="font-semibold text-[#4E3C8D]">{stressLabel} stress</p><p className="text-xs text-[#817795] mt-1">{stress<=3?'You seem to be feeling relatively calm. Keep a steady pace.':stress<=6?'Consider breaking your workload into smaller, manageable steps.':'Pause for a moment. Choose one priority and consider reaching out to someone you trust.'}</p></div>
        <label className="block text-xs font-semibold text-[#625777] mt-4 mb-1.5">What's contributing most?</label>
        <select value={stressReason} onChange={e=>setStressReason(e.target.value)} className="w-full rounded-xl border border-[#E8E1F5] bg-white px-3.5 py-3 text-sm"><option>Exams</option><option>Assignments</option><option>Deadlines</option><option>Time management</option><option>Personal challenges</option><option>Social pressure</option><option>Other</option></select>
        <textarea value={stressNote} onChange={e=>setStressNote(e.target.value)} placeholder="Optional note about how you're feeling..." rows={3} className="w-full mt-3 rounded-xl border border-[#E8E1F5] px-3.5 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9B86ED]/30 resize-none"/>
        <button onClick={logStress} className="w-full mt-3 rounded-xl bg-[#6247C5] hover:bg-[#5036AE] text-white py-3 text-sm font-semibold">Save stress check-in</button>
        {stressLogs.length>0 && <div className="mt-5 border-t border-[#EEE9F8] pt-4"><p className="text-xs font-bold uppercase tracking-wider text-[#8B7BB5] mb-2">Recent check-ins</p>{stressLogs.slice(0,3).map((log,i)=><div key={i} className="flex justify-between gap-2 py-2 text-xs border-b border-[#F3EFFA]"><span className="text-[#665B7D]">{log.reason} · {log.date}</span><b className="text-[#6247C5]">{log.level}/10</b></div>)}</div>}
      </section>
    </div>
    <div className="rounded-2xl border border-[#E8E1F5] bg-[#FBF9FF] p-4 flex gap-3 text-sm text-[#766B8E]"><AlertCircle className="w-5 h-5 shrink-0 text-[#8A70D6]"/><p>If stress feels intense or persistent, consider talking with a trusted person, campus counsellor or qualified mental-health professional. You do not have to manage it alone.</p></div>
  </div>;
};
