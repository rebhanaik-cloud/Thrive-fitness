import React, { useEffect, useState } from 'react';
import { BookOpen, Clock3, Pause, Play, RotateCcw, CheckCircle2, Coffee, Target, Volume2 } from 'lucide-react';

const FOCUS_KEY = 'thrive-focus-zone-v1';
type Session = { id: string; subject: string; minutes: number; date: string };
export const FocusStudyView: React.FC = () => {
  const [mode, setMode] = useState<'focus'|'short'|'long'>('focus');
  const durations = { focus: 25, short: 5, long: 15 };
  const [seconds, setSeconds] = useState(25*60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('Deep work');
  const [sessions, setSessions] = useState<Session[]>(() => { try { return JSON.parse(localStorage.getItem(FOCUS_KEY) || '[]') as Session[]; } catch { return []; } });
  useEffect(() => { if (!running) return; const timer = window.setInterval(()=>setSeconds(s=>{ if(s<=1){ window.clearInterval(timer); setRunning(false); if(mode==='focus'){ const entry={id:crypto.randomUUID(),subject,minutes:durations.focus,date:new Date().toLocaleDateString()}; setSessions(prev=>{const next=[entry,...prev];localStorage.setItem(FOCUS_KEY,JSON.stringify(next));return next;}); } return 0;} return s-1;}),1000); return ()=>window.clearInterval(timer); },[running,mode,subject]);
  const chooseMode = (next:'focus'|'short'|'long') => { setRunning(false); setMode(next); setSeconds(durations[next]*60); };
  const reset = () => { setRunning(false); setSeconds(durations[mode]*60); };
  const completed = sessions.length;
  const totalMinutes = sessions.reduce((sum,s)=>sum+s.minutes,0);
  const mm = String(Math.floor(seconds/60)).padStart(2,'0');
  const ss = String(seconds%60).padStart(2,'0');
  return <div className="space-y-6 pb-10">
    <div className="rounded-[28px] bg-gradient-to-br from-[#263B66] via-[#435F9A] to-[#7793C8] p-7 sm:p-9 text-white shadow-xl">
      <div className="flex items-center gap-2 text-white/75 text-sm font-semibold"><Target className="w-4 h-4"/> STUDY WITH INTENTION</div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold mt-3">Focus & Study Zone</h1>
      <p className="text-white/75 mt-2 max-w-2xl">Create a calm study rhythm. Work in focused intervals, take real breaks and celebrate showing up.</p>
      <div className="flex gap-6 mt-6"><div><p className="text-xs text-white/65">Sessions completed</p><p className="text-2xl font-bold">{completed}</p></div><div><p className="text-xs text-white/65">Focused minutes</p><p className="text-2xl font-bold">{totalMinutes}</p></div></div>
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_.85fr] gap-5">
      <section className="thrive-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-wider font-bold text-[#8B7BB5]">Pomodoro timer</p><h2 className="text-xl font-bold text-[#24194A] mt-1">One thing at a time</h2></div><Clock3 className="w-6 h-6 text-[#7058C8]"/></div>
        <div className="flex flex-wrap gap-2 mt-6">{(['focus','short','long'] as const).map(m=><button key={m} onClick={()=>chooseMode(m)} className={`px-4 py-2 rounded-full text-sm font-semibold capitalize ${mode===m?'bg-[#6247C5] text-white':'bg-[#F1EDFA] text-[#6D6287]'}`}>{m==='focus'?'Focus':m==='short'?'Short break':'Long break'}</button>)}</div>
        <div className="text-center py-8"><div className="text-7xl sm:text-8xl font-bold tracking-tight text-[#33265B] tabular-nums">{mm}:{ss}</div><p className="text-sm text-[#9389A8] mt-3">{mode==='focus'?'Protect this time for one task.': 'Step away, stretch and let your mind reset.'}</p></div>
        <div className="max-w-md mx-auto"><label className="text-xs font-semibold text-[#625777]">What are you focusing on?</label><input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g. Mathematics revision" className="w-full mt-1.5 rounded-xl border border-[#E8E1F5] px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#9B86ED]/30"/><div className="flex justify-center gap-3 mt-5"><button onClick={()=>setRunning(v=>!v)} className="rounded-xl bg-[#6247C5] hover:bg-[#5036AE] text-white px-7 py-3 font-semibold flex items-center gap-2">{running?<Pause className="w-4 h-4"/>:<Play className="w-4 h-4"/>}{running?'Pause':'Start session'}</button><button onClick={reset} className="rounded-xl border border-[#E5DFF2] bg-white px-4 py-3 text-[#655A7C]"><RotateCcw className="w-4 h-4"/></button></div></div>
      </section>
      <section className="space-y-5">
        <div className="thrive-card rounded-3xl p-5 sm:p-6"><div className="flex items-center gap-2"><Coffee className="w-5 h-5 text-[#D18B55]"/><h2 className="font-bold text-[#24194A]">Study rhythm</h2></div><div className="grid grid-cols-3 gap-2 mt-4">{[{n:'25 min',l:'Focus'},{n:'5 min',l:'Short break'},{n:'15 min',l:'Long break'}].map(x=><div key={x.l} className="rounded-2xl bg-[#F7F3FF] p-3 text-center"><p className="font-bold text-[#58439D]">{x.n}</p><p className="text-[11px] text-[#8A819F] mt-1">{x.l}</p></div>)}</div><p className="text-xs text-[#8A819F] mt-4">After four focus sessions, take a longer break. Adjust the rhythm to suit your energy.</p></div>
        <div className="thrive-card rounded-3xl p-5 sm:p-6"><div className="flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-[#36A477]"/><h2 className="font-bold text-[#24194A]">Recent focus sessions</h2></div>{sessions.length? <div className="mt-3 space-y-2">{sessions.slice(0,5).map(s=><div key={s.id} className="flex items-center justify-between gap-2 border-b border-[#F0ECF7] py-2"><div className="min-w-0"><p className="text-sm font-semibold text-[#40365B] truncate">{s.subject}</p><p className="text-xs text-[#968DAA]">{s.date}</p></div><span className="text-xs font-bold text-[#6247C5]">{s.minutes} min</span></div>)}</div>:<p className="text-sm text-[#9389A8] mt-3">Your completed sessions will appear here.</p>}</div>
      </section>
    </div>
    <div className="rounded-2xl border border-[#E8E1F5] bg-[#FBF9FF] p-4 flex gap-3 text-sm text-[#766B8E]"><Volume2 className="w-5 h-5 shrink-0 text-[#8A70D6]"/><p>Tip: silence notifications, keep water nearby and choose one achievable task before you start. Breaks are part of productive study.</p></div>
  </div>;
};
