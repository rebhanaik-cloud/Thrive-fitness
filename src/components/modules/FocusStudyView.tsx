import React, { useEffect, useState } from 'react';
import {
  Play, Pause, RotateCcw, Check, CheckCircle2,
  Clock3, CloudRain, Trees, Library, MoonStar, Maximize2, Minimize2,
  VolumeX, Target, NotebookPen, Sparkles, ArrowRight, X
} from 'lucide-react';

const FOCUS_KEY = 'thrive-focus-zone-v1';
const ROOM_KEY = 'thrive-study-room-v1';

type Session = { id: string; subject: string; minutes: number; date: string; room?: string };
type Room = { id: string; name: string; subtitle: string; icon: React.ComponentType<{ className?: string }>; sky: string; glow: string; desk: string; accent: string; tag: string };

const ROOMS: Room[] = [
  { id: 'library', name: 'The quiet library', subtitle: 'A calm corner for deep work', icon: Library, sky: 'from-[#263653] via-[#536985] to-[#D0BDAA]', glow: 'bg-amber-100/30', desk: 'bg-[#6B493A]', accent: '#D9B88F', tag: 'Quiet & focused' },
  { id: 'rainy-cafe', name: 'Rainy day café', subtitle: 'A warm seat by the window', icon: CloudRain, sky: 'from-[#263C55] via-[#718A9D] to-[#D7D9D4]', glow: 'bg-sky-100/35', desk: 'bg-[#765342]', accent: '#E7C69F', tag: 'Slow & cozy' },
  { id: 'forest', name: 'Forest cabin', subtitle: 'A little space to breathe', icon: Trees, sky: 'from-[#173D3B] via-[#668B72] to-[#D3C7A2]', glow: 'bg-lime-100/30', desk: 'bg-[#594637]', accent: '#C9D8A8', tag: 'Fresh & grounded' },
  { id: 'night', name: 'Midnight desk', subtitle: 'For your late-night study flow', icon: MoonStar, sky: 'from-[#171A3D] via-[#484B79] to-[#A49AB7]', glow: 'bg-violet-100/25', desk: 'bg-[#40334D]', accent: '#D6C5FF', tag: 'Soft & quiet' },
];

const readSessions = (): Session[] => {
  try { return JSON.parse(localStorage.getItem(FOCUS_KEY) || '[]') as Session[]; }
  catch { return []; }
};

export const FocusStudyView: React.FC = () => {
  const [roomId, setRoomId] = useState(() => localStorage.getItem(ROOM_KEY) || 'library');
  const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [subject, setSubject] = useState('');
  const [intention, setIntention] = useState('');
  const [sessions, setSessions] = useState<Session[]>(readSessions);
  const [notes, setNotes] = useState('');
  const [showNotes, setShowNotes] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [completedNotice, setCompletedNotice] = useState(false);
  const [customFocus, setCustomFocus] = useState(25);
  const [checklist, setChecklist] = useState<string[]>([]);
  const [newStep, setNewStep] = useState('');

  const room = ROOMS.find((item) => item.id === roomId) || ROOMS[0];
  const durations = { focus: customFocus, short: 5, long: 15 };
  const totalMinutes = sessions.reduce((sum, item) => sum + item.minutes, 0);
  const today = new Date().toLocaleDateString();
  const todayMinutes = sessions.filter((item) => item.date === today).reduce((sum, item) => sum + item.minutes, 0);
  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');
  const progress = Math.max(0, Math.min(100, ((durations[mode] * 60 - seconds) / (durations[mode] * 60)) * 100));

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
              subject: subject.trim() || 'Focused study',
              minutes: customFocus,
              date: new Date().toLocaleDateString(),
              room: room.name,
            };
            setSessions((previous) => {
              const next = [entry, ...previous].slice(0, 100);
              localStorage.setItem(FOCUS_KEY, JSON.stringify(next));
              return next;
            });
            setCompletedNotice(true);
          }
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, mode, subject, customFocus, room.name]);

  const chooseMode = (next: 'focus' | 'short' | 'long') => {
    setRunning(false);
    setCompletedNotice(false);
    setMode(next);
    setSeconds((next === 'focus' ? customFocus : next === 'short' ? 5 : 15) * 60);
  };

  const changeRoom = (id: string) => {
    setRoomId(id);
    localStorage.setItem(ROOM_KEY, id);
  };

  const reset = () => {
    setRunning(false);
    setCompletedNotice(false);
    setSeconds(durations[mode] * 60);
  };

  const addStep = (event: React.FormEvent) => {
    event.preventDefault();
    const value = newStep.trim();
    if (!value) return;
    setChecklist((previous) => [...previous, value]);
    setNewStep('');
  };

  const toggleStep = (step: string) => setChecklist((previous) => previous.filter((item) => item !== step));

  const RoomIcon = room.icon;

  return (
    <div className="space-y-6 pb-10">
      <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#29234B] via-[#51447D] to-[#8A789F] p-6 sm:p-8 text-white shadow-xl">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-white/65"><Sparkles className="h-4 w-4" /> YOUR PERSONAL STUDY SPACE</div>
            <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Focus & Study Zone</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">Pick a room, settle in and give one thing your attention. Your study space is ready whenever you are.</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm"><p className="text-[11px] text-white/65">Today</p><p className="mt-1 text-xl font-bold">{todayMinutes}<span className="ml-1 text-xs font-medium text-white/65">min</span></p></div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm"><p className="text-[11px] text-white/65">Sessions</p><p className="mt-1 text-xl font-bold">{sessions.length}</p></div>
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9586B7]">Choose your atmosphere</p><h2 className="mt-1 text-xl font-bold text-[#2D244A]">Where would you like to study?</h2></div>
          <span className="text-xs text-[#9188A5]">Your choice is saved on this device</span>
        </div>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {ROOMS.map((item) => {
            const Icon = item.icon;
            const selected = roomId === item.id;
            return <button key={item.id} type="button" onClick={() => changeRoom(item.id)} className={`group overflow-hidden rounded-2xl border text-left transition-all ${selected ? 'border-[#7862C6] bg-[#F5F1FF] shadow-[0_8px_24px_-16px_rgba(88,65,157,.55)] ring-2 ring-[#8F7BDA]/20' : 'border-[#EAE4F3] bg-white hover:-translate-y-0.5 hover:border-[#CFC4E8]'}`}>
              <div className={`relative h-24 overflow-hidden bg-gradient-to-br ${item.sky}`}>
                <div className={`absolute -right-2 -top-7 h-24 w-24 rounded-full blur-2xl ${item.glow}`} />
                <div className="absolute bottom-0 left-0 right-0 h-7 bg-black/10" />
                <div className={`absolute bottom-0 left-[12%] right-[12%] h-3 rounded-t-lg ${item.desk}`} />
                <div className="absolute bottom-3 left-1/2 h-8 w-12 -translate-x-1/2 rounded-t-xl border border-white/25 bg-white/15 backdrop-blur-sm" />
                <div className="absolute left-3 top-3 rounded-xl border border-white/20 bg-black/10 p-2 text-white backdrop-blur-sm"><Icon className="h-4 w-4" /></div>
                {selected && <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-1 text-[10px] font-bold text-[#5A478D]">SELECTED</span>}
              </div>
              <div className="p-3"><p className="text-sm font-bold text-[#33294E]">{item.name}</p><p className="mt-0.5 text-[11px] text-[#938AA5]">{item.subtitle}</p></div>
            </button>;
          })}
        </div>
      </section>

      <section className={`relative overflow-hidden rounded-[30px] bg-gradient-to-br ${room.sky} p-4 text-white shadow-lg sm:p-7`}>
        <div className="absolute inset-0 bg-[#18233B]/15" />
        <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/10 px-3 py-1.5 text-xs font-semibold backdrop-blur-md"><RoomIcon className="h-4 w-4" /> {room.name}</div>
            <button type="button" onClick={() => setFullScreen((value) => !value)} className="flex items-center gap-2 rounded-full border border-white/25 bg-black/10 px-3 py-2 text-xs font-semibold backdrop-blur-md transition hover:bg-white/15">{fullScreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}{fullScreen ? 'Exit focus view' : 'Focus view'}</button>
          </div>

          {!fullScreen && <div className="mx-auto mt-8 max-w-3xl text-center">
            <p className="text-xs font-bold tracking-[0.22em] text-white/65">A LITTLE SPACE FOR YOU</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Make this moment count.</h2>
            <p className="mt-2 text-sm text-white/75">You don't have to finish everything. Just begin with one small step.</p>
          </div>}

          <div className={`mx-auto grid max-w-5xl gap-5 ${fullScreen ? 'min-h-[65vh] items-center' : 'mt-7 lg:grid-cols-[1fr_.8fr]'}`}>
            <div className="rounded-[26px] border border-white/20 bg-[#171A2D]/25 p-5 backdrop-blur-md sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Study timer</p><h3 className="mt-1 text-lg font-semibold">{mode === 'focus' ? 'Deep focus session' : mode === 'short' ? 'Short reset break' : 'Long recharge break'}</h3></div>
                <div className="flex gap-1.5 rounded-full bg-black/15 p-1">
                  {(['focus', 'short', 'long'] as const).map((item) => <button key={item} type="button" onClick={() => chooseMode(item)} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${mode === item ? 'bg-white text-[#493D70]' : 'text-white/75 hover:bg-white/10'}`}>{item === 'focus' ? 'Focus' : item === 'short' ? '5 min break' : '15 min break'}</button>)}
                </div>
              </div>
              <div className="py-7 text-center">
                <div className="font-mono text-7xl font-semibold tracking-tight tabular-nums sm:text-8xl">{mm}:{ss}</div>
                <div className="mx-auto mt-4 h-1.5 max-w-sm overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-white/90 transition-all duration-500" style={{ width: `${progress}%` }} /></div>
                <p className="mt-3 text-xs text-white/65">{running ? 'You are in your study flow. Keep going.' : mode === 'focus' ? 'Ready when you are. Take a breath and begin.' : 'Step away from the screen for a moment.'}</p>
              </div>
              <div className="mx-auto flex max-w-sm items-center justify-center gap-3">
                <button type="button" onClick={() => { if (seconds === 0) setSeconds(durations[mode] * 60); setCompletedNotice(false); setRunning((value) => !value); }} className="flex min-w-40 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-[#443766] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#F5F0FF]">{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}{running ? 'Pause session' : seconds === 0 ? 'Start again' : 'Start session'}</button>
                <button type="button" onClick={reset} aria-label="Reset timer" className="rounded-xl border border-white/25 bg-white/10 p-3 text-white transition hover:bg-white/20"><RotateCcw className="h-4 w-4" /></button>
              </div>
              {completedNotice && <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold"><CheckCircle2 className="h-4 w-4" /> Session complete. Well done for showing up!</div>}
            </div>

            {!fullScreen && <div className="flex flex-col gap-4">
              <div className="rounded-[24px] border border-white/20 bg-[#171A2D]/25 p-5 backdrop-blur-md">
                <div className="flex items-center gap-2"><Target className="h-4 w-4 text-white/80" /><p className="text-sm font-bold">Set your intention</p></div>
                <label className="mt-4 block text-[11px] font-semibold text-white/65">WHAT ARE YOU WORKING ON?</label>
                <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. DBMS – normalization" className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/45 focus:border-white/50" />
                <label className="mt-3 block text-[11px] font-semibold text-white/65">ONE SMALL GOAL FOR THIS SESSION</label>
                <input value={intention} onChange={(event) => setIntention(event.target.value)} placeholder="e.g. Finish two practice questions" className="mt-1.5 w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/45 focus:border-white/50" />
                <div className="mt-4 flex items-center justify-between gap-3"><span className="text-xs text-white/65">Focus length</span><select value={customFocus} onChange={(event) => { const value = Number(event.target.value); setCustomFocus(value); if (mode === 'focus' && !running) setSeconds(value * 60); }} className="rounded-lg border border-white/20 bg-[#383B58] px-2.5 py-1.5 text-xs text-white outline-none"><option value={15}>15 minutes</option><option value={25}>25 minutes</option><option value={40}>40 minutes</option><option value={50}>50 minutes</option></select></div>
              </div>
              <div className="rounded-[24px] border border-white/20 bg-[#171A2D]/25 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /><p className="text-sm font-bold">Tiny task list</p></div><span className="text-[10px] text-white/60">{checklist.length} left</span></div>
                {intention && <p className="mt-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white/85">Today's intention: {intention}</p>}
                <form onSubmit={addStep} className="mt-3 flex gap-2"><input value={newStep} onChange={(event) => setNewStep(event.target.value)} placeholder="Add a small step..." className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white outline-none placeholder:text-white/45" /><button type="submit" aria-label="Add task" className="rounded-lg bg-white/15 px-3 text-white hover:bg-white/25"><ArrowRight className="h-4 w-4" /></button></form>
                <div className="mt-2 space-y-1.5">{checklist.map((step) => <button type="button" key={step} onClick={() => toggleStep(step)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-white/85 hover:bg-white/10"><span className="flex h-4 w-4 items-center justify-center rounded border border-white/40"><Check className="h-3 w-3" /></span><span className="line-through opacity-65">{step}</span><X className="ml-auto h-3 w-3 opacity-50" /></button>)}</div>
              </div>
            </div>}
          </div>
        </div>
      </section>

      {!fullScreen && <div className="grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <section className="thrive-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><NotebookPen className="h-5 w-5 text-[#806CC1]" /><h2 className="font-bold text-[#2D244A]">Study scratchpad</h2></div><button type="button" onClick={() => setShowNotes((value) => !value)} className="text-xs font-semibold text-[#725DB5]">{showNotes ? 'Close notes' : 'Open notes'}</button></div>
          {showNotes ? <><textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Jot down questions, ideas or things to revisit later..." rows={5} className="mt-4 w-full resize-y rounded-xl border border-[#E8E1F3] bg-[#FCFAFF] p-3 text-sm text-[#514767] outline-none focus:border-[#B7A8E5]" /><p className="mt-2 text-[11px] text-[#9A91AA]">Notes stay in this open session and are not uploaded.</p></> : <p className="mt-3 text-sm leading-relaxed text-[#8E849F]">Keep a quick note of questions or distractions so you can return to your work without losing your train of thought.</p>}
        </section>
        <section className="thrive-card rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-2"><Clock3 className="h-5 w-5 text-[#806CC1]" /><h2 className="font-bold text-[#2D244A]">Your study journey</h2></div>
          <div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-2xl bg-[#F5F1FC] p-3"><p className="text-[10px] text-[#8E849F]">All-time focus</p><p className="mt-1 text-xl font-bold text-[#4F3B83]">{totalMinutes}<span className="ml-1 text-[10px] font-medium">min</span></p></div><div className="rounded-2xl bg-[#F5F1FC] p-3"><p className="text-[10px] text-[#8E849F]">Sessions</p><p className="mt-1 text-xl font-bold text-[#4F3B83]">{sessions.length}</p></div><div className="rounded-2xl bg-[#F5F1FC] p-3"><p className="text-[10px] text-[#8E849F]">Today</p><p className="mt-1 text-xl font-bold text-[#4F3B83]">{todayMinutes}<span className="ml-1 text-[10px] font-medium">min</span></p></div></div>
          <div className="mt-5 flex items-center justify-between"><p className="text-sm font-bold text-[#44395E]">Recent sessions</p><span className="text-[11px] text-[#9A91AA]">Latest 5</span></div>
          {sessions.length ? <div className="mt-2 divide-y divide-[#F0ECF6]">{sessions.slice(0, 5).map((session) => <div key={session.id} className="flex items-center justify-between gap-3 py-2.5"><div className="min-w-0"><p className="truncate text-sm font-semibold text-[#514767]">{session.subject}</p><p className="text-[11px] text-[#9A91AA]">{session.date}{session.room ? ` · ${session.room}` : ''}</p></div><span className="shrink-0 rounded-full bg-[#F0EBFC] px-2.5 py-1 text-xs font-bold text-[#6B55AC]">{session.minutes} min</span></div>)}</div> : <p className="mt-3 text-sm text-[#9389A8]">Your first completed focus session will show up here.</p>}
        </section>
      </div>}

      {!fullScreen && <div className="flex items-start gap-3 rounded-2xl border border-[#E8E1F5] bg-[#FBF9FF] p-4 text-sm text-[#766B8E]"><VolumeX className="mt-0.5 h-5 w-5 shrink-0 text-[#8A70D6]" /><p><span className="font-semibold text-[#554774]">A gentle reminder:</span> This is your space, not a race. Take breaks, stretch and adjust your study plan to your energy. Ambient sound controls can be added when audio assets are configured.</p></div>}
    </div>
  );
};
