import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronDown, Clock3,
  Coffee, Expand, Headphones, Library, ListTodo, Maximize2, Minimize2,
  Moon, Pause, Play, Plus, RotateCcw, Sparkles, Sun, Trees, X
} from 'lucide-react';

const SESSION_KEY = 'thrive-focus-zone-v1';
const ROOM_KEY = 'thrive-study-room-v2';
const TASK_KEY = 'thrive-study-tasks-v1';

type Session = { id: string; subject: string; minutes: number; date: string; room: string };
type Task = { id: string; title: string; done: boolean };
type Room = {
  id: string; name: string; subtitle: string; icon: React.ComponentType<{ className?: string }>;
  sky: string; horizon: string; window: string; accent: string; desk: string; mood: string;
};

const ROOMS: Room[] = [
  { id: 'library', name: 'The Library', subtitle: 'A quiet corner for clear thinking', icon: Library, sky: 'from-[#1F3451] via-[#5C7890] to-[#C8BBA8]', horizon: 'from-[#D5C6A9] to-[#7F9B9B]', window: 'bg-[#B7D1D4]', accent: '#F3D7A2', desk: 'bg-[#684936]', mood: 'Quiet and focused' },
  { id: 'rain', name: 'Rainy Café', subtitle: 'A warm seat while the rain falls', icon: Coffee, sky: 'from-[#263B53] via-[#667F91] to-[#B8C6C9]', horizon: 'from-[#AFC7D0] to-[#657E8B]', window: 'bg-[#9EBCC7]', accent: '#F2C99C', desk: 'bg-[#684A3A]', mood: 'Cozy and unhurried' },
  { id: 'forest', name: 'Forest Hideaway', subtitle: 'A little cabin surrounded by green', icon: Trees, sky: 'from-[#183F3A] via-[#5D8A70] to-[#C1C49A]', horizon: 'from-[#B8C99A] to-[#47745A]', window: 'bg-[#9CBF9C]', accent: '#E2D6A5', desk: 'bg-[#594333]', mood: 'Fresh and grounded' },
  { id: 'night', name: 'Midnight Room', subtitle: 'Soft light for late study hours', icon: Moon, sky: 'from-[#171B3A] via-[#484C78] to-[#9C91B5]', horizon: 'from-[#B6A6CA] to-[#555D89]', window: 'bg-[#8E91B9]', accent: '#D9C8FF', desk: 'bg-[#403448]', mood: 'Soft and still' },
];

const safeRead = <T,>(key: string, fallback: T): T => {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
};

export const FocusStudyView: React.FC = () => {
  const [roomId, setRoomId] = useState(() => localStorage.getItem(ROOM_KEY) || 'library');
  const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [focusLength, setFocusLength] = useState(25);
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('Study session');
  const [goal, setGoal] = useState('');
  const [tasks, setTasks] = useState<Task[]>(() => safeRead(TASK_KEY, []));
  const [newTask, setNewTask] = useState('');
  const [sessions, setSessions] = useState<Session[]>(() => safeRead(SESSION_KEY, []));
  const [showTasks, setShowTasks] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [notice, setNotice] = useState(false);

  const room = ROOMS.find((item) => item.id === roomId) || ROOMS[0];
  const Icon = room.icon;
  const duration = mode === 'focus' ? focusLength : mode === 'short' ? 5 : 15;
  const todayLabel = new Date().toLocaleDateString();
  const todayMinutes = sessions.filter((s) => s.date === todayLabel).reduce((sum, s) => sum + s.minutes, 0);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const remainingTasks = tasks.filter((task) => !task.done).length;
  const progress = Math.max(0, Math.min(100, ((duration * 60 - seconds) / (duration * 60)) * 100));
  const time = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  useEffect(() => { localStorage.setItem(TASK_KEY, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem(ROOM_KEY, roomId); }, [roomId]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSeconds((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          if (mode === 'focus') {
            const entry: Session = {
              id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
              subject: subject.trim() || 'Study session',
              minutes: focusLength,
              date: new Date().toLocaleDateString(),
              room: room.name,
            };
            setSessions((previous) => {
              const next = [entry, ...previous].slice(0, 100);
              localStorage.setItem(SESSION_KEY, JSON.stringify(next));
              return next;
            });
            setNotice(true);
          }
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, subject, focusLength, room.name]);

  const selectMode = (next: 'focus' | 'short' | 'long') => {
    setRunning(false); setNotice(false); setMode(next);
    setSeconds((next === 'focus' ? focusLength : next === 'short' ? 5 : 15) * 60);
  };
  const resetTimer = () => { setRunning(false); setNotice(false); setSeconds(duration * 60); };
  const startTimer = () => {
    if (seconds === 0) setSeconds(duration * 60);
    setNotice(false);
    setRunning((value) => !value);
  };
  const addTask = (event: React.FormEvent) => {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    setTasks((previous) => [...previous, { id: String(Date.now()), title, done: false }]);
    setNewTask('');
  };
  const toggleTask = (id: string) => setTasks((previous) => previous.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  const removeTask = (id: string) => setTasks((previous) => previous.filter((task) => task.id !== id));
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch { setImmersive((value) => !value); }
  };
  useEffect(() => {
    const update = () => setImmersive(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  const roomOptions = useMemo(() => ROOMS.map((item) => ({ id: item.id, name: item.name })), []);

  return (
    <div className={`space-y-5 pb-10 ${immersive ? 'fixed inset-0 z-[60] overflow-y-auto bg-[#F5F2F8] p-4 sm:p-7' : ''}`}>
      {!immersive && <header className="flex flex-wrap items-center justify-between gap-3">
        <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-[#9285B2]"><Sparkles className="h-4 w-4" /> Your personal study space</div><h1 className="mt-1 font-display text-3xl font-bold text-[#29213F] sm:text-4xl">Focus & Study Zone</h1><p className="mt-1 text-sm text-[#8B829B]">A room of your own. One task, one session, one step at a time.</p></div>
        <div className="flex items-center gap-2 rounded-2xl border border-[#E9E3F0] bg-white px-4 py-2.5"><Clock3 className="h-4 w-4 text-[#806BC0]" /><div><p className="text-[10px] text-[#9A91A8]">FOCUSED TODAY</p><p className="text-sm font-bold text-[#453765]">{todayMinutes} minutes</p></div></div>
      </header>}

      <section className="overflow-hidden rounded-[30px] border border-[#E6DFEC] bg-[#EDEAF1] shadow-[0_22px_65px_-38px_rgba(42,31,67,.45)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/60 bg-white/85 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F0EBF8] text-[#6C58A1]"><Icon className="h-4 w-4" /></div><div><p className="text-sm font-bold text-[#332A49]">THRIVE Study Room</p><p className="text-[11px] text-[#978EA5]">{room.mood}</p></div></div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="study-room-select">Choose study room</label>
            <select id="study-room-select" value={roomId} onChange={(event) => { setRoomId(event.target.value); setRunning(false); }} className="max-w-[165px] rounded-xl border border-[#E8E2EF] bg-white px-3 py-2 text-xs font-semibold text-[#574A70] outline-none focus:border-[#9E8BCF]">{roomOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
            <button type="button" onClick={toggleFullscreen} className="flex items-center gap-2 rounded-xl border border-[#E8E2EF] bg-white px-3 py-2 text-xs font-semibold text-[#665A7A] hover:bg-[#F8F5FC]">{immersive ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}{immersive ? 'Exit full screen' : 'Enter full screen'}</button>
          </div>
        </div>

        <div className={`relative isolate overflow-hidden bg-gradient-to-b ${room.sky} ${immersive ? 'min-h-[calc(100vh-110px)]' : 'min-h-[590px]'}`}>
          <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'radial-gradient(circle at 20% 18%, white 0 1px, transparent 2px), radial-gradient(circle at 75% 30%, white 0 1px, transparent 2px)', backgroundSize: '90px 90px, 130px 130px' }} />
          <div className="absolute inset-x-0 bottom-0 h-[34%] bg-gradient-to-t from-[#17202B]/35 to-transparent" />
          <div className="absolute left-[7%] top-[9%] hidden h-[48%] w-[36%] rounded-[22px] border-[10px] border-[#F2E9DC]/90 bg-[#E4D6C6]/30 p-2 shadow-2xl sm:block">
            <div className={`relative h-full overflow-hidden rounded-lg bg-gradient-to-b ${room.horizon}`}>
              <div className="absolute inset-x-0 top-0 h-[58%] bg-white/10" />
              <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-[#334E4B]/25" />
              <div className="absolute bottom-[28%] left-0 right-0 h-[2px] bg-white/30" />
              <div className="absolute bottom-0 left-[20%] h-[55%] w-[18%] rounded-t-full bg-[#234B43]/35" />
              <div className="absolute bottom-0 right-[18%] h-[65%] w-[23%] rounded-t-full bg-[#234B43]/30" />
              <div className="absolute bottom-0 left-1/2 top-0 w-[7px] -translate-x-1/2 bg-[#F2E9DC]/80" />
              <div className="absolute left-0 right-0 top-1/2 h-[7px] bg-[#F2E9DC]/80" />
              <div className="absolute right-4 top-4 h-12 w-12 rounded-full bg-white/35 blur-xl" />
              {roomId === 'rain' && <div className="absolute inset-0 opacity-35" style={{ backgroundImage: 'repeating-linear-gradient(105deg, transparent 0 17px, rgba(255,255,255,.5) 18px 19px, transparent 20px 32px)' }} />}
            </div>
          </div>

          <div className="absolute right-[8%] top-[12%] hidden w-[17%] space-y-2 sm:block">
            <div className="rounded-xl border border-white/20 bg-[#2C2B3A]/25 p-3 shadow-lg backdrop-blur-sm"><div className="mb-2 flex gap-1"><span className="h-1.5 w-1.5 rounded-full bg-[#F1C78F]" /><span className="h-1.5 w-1.5 rounded-full bg-white/50" /><span className="h-1.5 w-1.5 rounded-full bg-white/50" /></div><div className="space-y-2">{[0,1,2].map((n) => <div key={n} className="h-2 rounded bg-white/20" style={{ width: n === 0 ? '82%' : n === 1 ? '69%' : '56%' }} />)}</div></div>
            <div className="ml-auto flex h-20 w-20 items-end justify-center rounded-t-full bg-[#31594B]/70 pb-2"><div className="h-9 w-9 rounded-full bg-[#6E9A70]" /></div>
          </div>

          <div className="relative z-10 mx-auto flex min-h-[590px] max-w-6xl flex-col items-center px-4 pb-8 pt-8 sm:px-8 sm:pt-10">
            <div className="mb-5 text-center text-white drop-shadow-md"><p className="text-[10px] font-bold uppercase tracking-[.3em] text-white/75">A moment for yourself</p><h2 className="mt-2 font-display text-2xl font-semibold sm:text-3xl">{room.name}</h2><p className="mt-1 text-sm text-white/75">{room.subtitle}</p></div>

            <div className="grid w-full flex-1 items-center gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <div className="mx-auto w-full max-w-[600px] rounded-[28px] border border-white/25 bg-[#202238]/35 p-5 text-white shadow-[0_25px_70px_-30px_rgba(10,13,30,.8)] backdrop-blur-xl sm:p-8">
                <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-white/60">Your focus session</p><p className="mt-1 text-sm font-semibold">{mode === 'focus' ? 'Deep work' : mode === 'short' ? 'Short break' : 'Long break'}</p></div><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] text-white/75">{running ? '● In session' : 'Ready when you are'}</span></div>
                <div className="py-7 text-center"><div className="font-mono text-7xl font-medium tracking-[-.06em] tabular-nums sm:text-8xl">{time}</div><div className="mx-auto mt-5 h-1.5 max-w-xs overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-[#F2D9AF] transition-all duration-500" style={{ width: `${progress}%` }} /></div><p className="mt-3 text-xs text-white/65">{mode === 'focus' ? 'Stay with one thing. You are doing enough.' : 'Rest your eyes, stretch and get some water.'}</p></div>
                <div className="flex flex-wrap justify-center gap-2">{(['focus','short','long'] as const).map((item) => <button key={item} type="button" onClick={() => selectMode(item)} className={`rounded-full px-4 py-2 text-xs font-semibold transition ${mode === item ? 'bg-white text-[#41375C]' : 'border border-white/20 bg-white/10 text-white/80 hover:bg-white/20'}`}>{item === 'focus' ? 'Focus' : item === 'short' ? '5 min break' : '15 min break'}</button>)}</div>
                <div className="mt-5 flex items-center justify-center gap-3"><button type="button" onClick={startTimer} className="flex min-w-40 items-center justify-center gap-2 rounded-xl bg-[#F4E6D0] px-6 py-3 text-sm font-bold text-[#40344F] shadow-lg transition hover:-translate-y-0.5 hover:bg-white">{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? 'Pause' : seconds === 0 ? 'Start again' : 'Start studying'}</button><button type="button" onClick={resetTimer} aria-label="Reset timer" className="rounded-xl border border-white/25 bg-white/10 p-3 text-white hover:bg-white/20"><RotateCcw className="h-4 w-4" /></button></div>
                {notice && <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-emerald-300/15 px-3 py-2 text-xs font-semibold text-white"><CheckCircle2 className="h-4 w-4" /> You completed a focus session. Nicely done.</div>}
              </div>

              <aside className="space-y-3">
                <div className="rounded-2xl border border-white/25 bg-[#202238]/35 p-4 text-white shadow-lg backdrop-blur-xl">
                  <div className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-[#F2D9AF]" /><p className="text-sm font-bold">Study intention</p></div>
                  <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="What subject are you studying?" className="mt-3 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs text-white outline-none placeholder:text-white/50 focus:border-white/50" />
                  <input value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="One small goal for this session" className="mt-2 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs text-white outline-none placeholder:text-white/50 focus:border-white/50" />
                  <div className="mt-3 flex items-center justify-between gap-2"><span className="text-[11px] text-white/65">Focus duration</span><select value={focusLength} onChange={(event) => { const value = Number(event.target.value); setFocusLength(value); if (mode === 'focus' && !running) setSeconds(value * 60); }} className="rounded-lg border border-white/20 bg-[#34364E] px-2 py-1.5 text-xs text-white outline-none"><option value={15}>15 minutes</option><option value={25}>25 minutes</option><option value={40}>40 minutes</option><option value={50}>50 minutes</option></select></div>
                </div>

                <div className="rounded-2xl border border-white/25 bg-[#202238]/35 p-4 text-white shadow-lg backdrop-blur-xl">
                  <button type="button" onClick={() => setShowTasks((value) => !value)} className="flex w-full items-center justify-between"><span className="flex items-center gap-2 text-sm font-bold"><ListTodo className="h-4 w-4 text-[#F2D9AF]" /> My study checklist <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">{remainingTasks} left</span></span><ChevronDown className={`h-4 w-4 transition ${showTasks ? 'rotate-180' : ''}`} /></button>
                  {showTasks && <><form onSubmit={addTask} className="mt-3 flex gap-2"><input value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a study task..." className="min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs text-white outline-none placeholder:text-white/45" /><button type="submit" aria-label="Add study task" className="rounded-lg bg-white/15 px-2.5 hover:bg-white/25"><Plus className="h-4 w-4" /></button></form><div className="mt-2 max-h-36 space-y-1 overflow-y-auto">{tasks.length ? tasks.map((task) => <div key={task.id} className="flex items-center gap-2 rounded-lg px-1 py-1.5 text-xs hover:bg-white/5"><button type="button" onClick={() => toggleTask(task.id)} className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${task.done ? 'border-emerald-200 bg-emerald-200 text-[#34483C]' : 'border-white/50'}`}>{task.done && <Check className="h-3 w-3" />}</button><span className={`min-w-0 flex-1 ${task.done ? 'text-white/45 line-through' : 'text-white/85'}`}>{task.title}</span><button type="button" onClick={() => removeTask(task.id)} aria-label="Remove task" className="text-white/45 hover:text-white"><X className="h-3 w-3" /></button></div>) : <p className="py-2 text-[11px] text-white/55">Add a few small steps to make starting easier.</p>}</div></>}
                </div>

                <div className="grid grid-cols-2 gap-2"><div className="rounded-2xl border border-white/20 bg-[#202238]/30 p-3 text-white backdrop-blur-md"><p className="text-[10px] text-white/60">Today</p><p className="mt-1 text-xl font-bold">{todayMinutes}<span className="ml-1 text-[10px] font-medium">min</span></p></div><div className="rounded-2xl border border-white/20 bg-[#202238]/30 p-3 text-white backdrop-blur-md"><p className="text-[10px] text-white/60">All-time</p><p className="mt-1 text-xl font-bold">{totalMinutes}<span className="ml-1 text-[10px] font-medium">min</span></p></div></div>
              </aside>
            </div>

            <div className="mt-7 flex w-full flex-wrap items-center justify-between gap-3 border-t border-white/20 pt-4 text-white/75"><p className="flex items-center gap-2 text-[11px]"><Headphones className="h-4 w-4" /> Keep your phone away. Let this be your quiet corner.</p><button type="button" onClick={() => setShowHistory((value) => !value)} className="flex items-center gap-1 text-xs font-semibold hover:text-white">{showHistory ? 'Hide study history' : 'View study history'} <ArrowRight className="h-3.5 w-3.5" /></button></div>
            {showHistory && <div className="mt-3 w-full rounded-2xl border border-white/20 bg-[#202238]/40 p-4 text-white backdrop-blur-md"><p className="text-sm font-bold">Recent sessions</p>{sessions.length ? <div className="mt-2 grid gap-2 sm:grid-cols-2">{sessions.slice(0,6).map((session) => <div key={session.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-2"><div className="min-w-0"><p className="truncate text-xs font-semibold">{session.subject}</p><p className="text-[10px] text-white/55">{session.date} · {session.room}</p></div><span className="shrink-0 text-xs font-bold">{session.minutes}m</span></div>)}</div> : <p className="mt-2 text-xs text-white/60">Your completed focus sessions will appear here.</p>}</div>}
          </div>
        </div>
      </section>
      {!immersive && <p className="text-center text-xs text-[#9A91A8]">Your room, checklist and study history are saved on this device. Be kind to your pace—breaks are part of learning.</p>}
    </div>
  );
};
