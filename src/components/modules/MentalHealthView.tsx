import React, { useEffect, useMemo, useState } from 'react';
import { Heart, Wind, BookHeart, Sparkles, ShieldCheck, MessageCircleHeart, CheckCircle2 } from 'lucide-react';

type Mood = 'great' | 'good' | 'okay' | 'low' | 'overwhelmed';
type MoodLog = { id: string; mood: Mood; note: string; date: string; energy: number; emotions: string[] };
type Journal = { id: string; prompt: string; response: string; date: string };

const moodOptions: { id: Mood; label: string; emoji: string; score: number }[] = [
  { id: 'great', label: 'Great', emoji: '😊', score: 5 },
  { id: 'good', label: 'Good', emoji: '🙂', score: 4 },
  { id: 'okay', label: 'Okay', emoji: '😐', score: 3 },
  { id: 'low', label: 'Low', emoji: '😔', score: 2 },
  { id: 'overwhelmed', label: 'Overwhelmed', emoji: '😣', score: 1 },
];
const emotionOptions = ['Calm','Grateful','Motivated','Focused','Anxious','Tired','Lonely','Frustrated','Hopeful'];
const groundingSteps = ['Notice 5 things you can see','Notice 4 things you can physically feel','Notice 3 sounds you can hear','Notice 2 scents around you','Notice 1 taste or take one slow sip of water'];
const careItems = [
  ['Sleep', 'Create a gentle wind-down routine and protect your sleep window.'],
  ['Mindfulness', 'Take a two-minute pause and notice your breathing.'],
  ['Boundaries', 'Choose one task you can postpone or politely say no to.'],
  ['Connection', 'Reach out to a friend, classmate or trusted person.'],
  ['Digital reset', 'Put your phone away for one focused hour.'],
  ['Self-compassion', 'Talk to yourself as kindly as you would to a friend.'],
] as const;

function read<T>(key: string, fallback: T): T {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; }
  catch { return fallback; }
}

export const MentalHealthView: React.FC<{ userId: string; onOpenCoach?: () => void }> = ({ userId, onOpenCoach }) => {
  const prefix = `thrive-mental-v2-${userId || 'guest'}`;
  const [logs, setLogs] = useState<MoodLog[]>(() => read(`${prefix}-moods`, []));
  const [mood, setMood] = useState<Mood>('okay');
  const [energy, setEnergy] = useState(6);
  const [note, setNote] = useState('');
  const [emotions, setEmotions] = useState<string[]>(['Calm']);
  const [groundingDone, setGroundingDone] = useState<string[]>([]);
  const [journal, setJournal] = useState<Journal[]>(() => read(`${prefix}-journal`, []));
  const [journalText, setJournalText] = useState('');
  const [prompt, setPrompt] = useState('One small thing I am grateful for today');
  const [checked, setChecked] = useState<string[]>(() => read(`${prefix}-care`, []));
  const [breath, setBreath] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [breathMode, setBreathMode] = useState<'box' | '478'>('box');
  const [saved, setSaved] = useState(false);

  useEffect(() => { localStorage.setItem(`${prefix}-moods`, JSON.stringify(logs)); }, [logs, prefix]);
  useEffect(() => { localStorage.setItem(`${prefix}-journal`, JSON.stringify(journal)); }, [journal, prefix]);
  useEffect(() => { localStorage.setItem(`${prefix}-care`, JSON.stringify(checked)); }, [checked, prefix]);
  useEffect(() => {
    if (!breath) return;
    const timer = window.setInterval(() => setSeconds(v => v <= 1 ? 60 : v - 1), 1000);
    return () => window.clearInterval(timer);
  }, [breath]);

  const average = useMemo(() => logs.length ? (logs.reduce((sum, x) => sum + (moodOptions.find(m => m.id === x.mood)?.score || 3), 0) / logs.length).toFixed(1) : '—', [logs]);
  const saveMood = () => {
    setLogs(prev => [{ id: crypto.randomUUID?.() || String(Date.now()), mood, note: note.trim(), energy, emotions, date: new Date().toLocaleString() }, ...prev].slice(0, 60));
    setNote(''); setSaved(true); window.setTimeout(() => setSaved(false), 2200);
  };
  const saveJournal = () => {
    if (!journalText.trim()) return;
    setJournal(prev => [{ id: String(Date.now()), prompt, response: journalText.trim(), date: new Date().toLocaleDateString() }, ...prev].slice(0, 40));
    setJournalText('');
  };
  const phase = breathMode === 'box' ? ['Breathe in', 'Hold', 'Breathe out', 'Hold'] : ['Breathe in', 'Hold gently', 'Breathe out'];
  const phaseDurations = breathMode === 'box' ? [4, 4, 4, 4] : [4, 7, 8];
  const cycleSeconds = phaseDurations.reduce((sum, value) => sum + value, 0);
  let phaseElapsed = (60 - seconds) % cycleSeconds;
  const phaseIndex = phaseDurations.findIndex(duration => { if (phaseElapsed < duration) return true; phaseElapsed -= duration; return false; });

  return <div className="space-y-5 pb-8">
    <header><div className="flex items-center gap-2 text-[#6B4EFF] text-xs font-bold uppercase tracking-widest"><Heart className="h-4 w-4"/> Mind matters</div><h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">Mental Well-being</h1><p className="mt-1 text-sm text-[#6E648C]">A private space to check in, reset and build supportive habits. Your mood notes stay in this browser and are separated by account.</p></header>
    <section className="grid gap-4 lg:grid-cols-[1.25fr_.75fr]">
      <div className="thrive-card rounded-[24px] p-5 space-y-4">
        <div><h2 className="font-display text-lg font-semibold text-[#24194A]">How are you feeling today?</h2><p className="text-xs text-[#8A80A4]">There is no right or wrong answer.</p></div>
        <div className="grid grid-cols-5 gap-2">{moodOptions.map(item => <button key={item.id} onClick={() => setMood(item.id)} className={`rounded-2xl border p-3 text-center transition ${mood === item.id ? 'border-[#8B6CFF] bg-[#F1ECFF] ring-2 ring-[#8B6CFF]/15' : 'border-[#EEE8F8] bg-white hover:bg-[#FAF8FF]'}`}><span className="text-2xl">{item.emoji}</span><span className="mt-1 block text-[10px] font-semibold text-[#5B507A]">{item.label}</span></button>)}</div>
        <div><p className="text-xs font-semibold text-[#5B507A]">What else are you feeling?</p><div className="mt-2 flex flex-wrap gap-2">{emotionOptions.map(item => <button type="button" key={item} onClick={() => setEmotions(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev,item])} className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${emotions.includes(item) ? 'border-[#9B82EF] bg-[#F1ECFF] text-[#5B3DF5]' : 'border-[#EAE4FA] bg-white text-[#7C729B]'}`}>{item}</button>)}</div></div>
        <label className="block text-xs font-semibold text-[#5B507A]">Energy level · {energy}/10<input type="range" min="1" max="10" value={energy} onChange={e => setEnergy(Number(e.target.value))} className="mt-2 w-full accent-[#6B4EFF]"/></label>
        <label className="block text-xs font-semibold text-[#5B507A]">Anything you want to note? <textarea value={note} onChange={e => setNote(e.target.value)} rows={3} placeholder="What might be affecting your mood today?" className="mt-1.5 w-full rounded-xl border border-[#E5DDF7] bg-white p-3 text-sm outline-none focus:border-[#9B82EF]"/></label>
        <button onClick={saveMood} className="rounded-full bg-[#6B4EFF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#583DDB]">Save check-in</button>{saved && <span className="ml-2 text-xs font-medium text-emerald-700">Saved ✓</span>}
      </div>
      <div className="thrive-card rounded-[24px] p-5 flex flex-col justify-between"><div><div className="flex items-center gap-2 text-[#6B4EFF]"><Sparkles className="h-5 w-5"/><span className="text-xs font-bold uppercase tracking-wider">Your check-in summary</span></div><p className="mt-5 text-4xl font-bold text-[#24194A]">{average}<span className="ml-1 text-sm font-medium text-[#8A80A4]">/ 5 avg</span></p><p className="mt-1 text-xs text-[#8A80A4]">Based on {logs.length} saved check-ins</p></div><div className="mt-5 rounded-2xl bg-[#F8F5FF] p-4 text-sm text-[#5B507A]">You do not need to feel productive every day. Small, kind steps count too.</div><button onClick={onOpenCoach} className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-[#DCCFFF] px-4 py-2.5 text-xs font-semibold text-[#5B3DF5] hover:bg-[#F8F5FF]"><MessageCircleHeart className="h-4 w-4"/> Talk to THRIVE Coach</button></div>
    </section>
    <section className="thrive-card rounded-[24px] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-display text-lg font-semibold text-[#24194A]">Breathing studio</h2><p className="text-xs text-[#8A80A4]">A short guided pause to settle your attention.</p></div><Wind className="h-6 w-6 text-[#8B6CFF]"/></div><div className="mt-4 flex gap-2"><button onClick={() => setBreathMode('box')} className={`rounded-full px-4 py-2 text-xs font-semibold ${breathMode === 'box' ? 'bg-[#6B4EFF] text-white' : 'bg-[#F3EEFF] text-[#5B507A]'}`}>Box breathing</button><button onClick={() => setBreathMode('478')} className={`rounded-full px-4 py-2 text-xs font-semibold ${breathMode === '478' ? 'bg-[#6B4EFF] text-white' : 'bg-[#F3EEFF] text-[#5B507A]'}`}>4–7–8 calm</button></div><div className="mt-4 flex flex-col items-center rounded-2xl bg-[#F8F5FF] p-6"><div className={`flex h-32 w-32 items-center justify-center rounded-full border-4 border-[#BCA8FF] bg-white text-center transition-transform ${breath ? 'scale-105' : ''}`}><div><p className="font-semibold text-[#4E31E0]">{breath ? phase[phaseIndex] : 'Ready'}</p><p className="mt-1 text-xs text-[#8A80A4]">{breath ? `${seconds}s left` : '60-second reset'}</p></div></div><button onClick={() => { if (breath) setBreath(false); else { if (seconds <= 0) setSeconds(60); setBreath(true); } }} className="mt-4 rounded-full bg-[#6B4EFF] px-5 py-2.5 text-sm font-semibold text-white">{breath ? 'Pause breathing' : 'Start breathing'}</button></div></section>
    <section className="thrive-card rounded-[24px] p-5"><h2 className="font-display text-lg font-semibold text-[#24194A]">5–4–3–2–1 grounding</h2><p className="mt-1 text-xs text-[#8A80A4]">Bring attention gently back to the present. Check off each step as you notice it.</p><div className="mt-3 grid gap-2 sm:grid-cols-2">{groundingSteps.map(step => <label key={step} className="flex items-center gap-2 rounded-xl bg-[#F8F5FF] p-3 text-xs text-[#5B507A]"><input type="checkbox" checked={groundingDone.includes(step)} onChange={e => setGroundingDone(prev => e.target.checked ? [...prev,step] : prev.filter(x => x !== step))} className="accent-[#6B4EFF]"/>{step}</label>)}</div><button onClick={() => setGroundingDone([])} className="mt-3 text-xs font-semibold text-[#6B4EFF]">Reset grounding</button></section>
    <section className="grid gap-4 lg:grid-cols-2">
      <div className="thrive-card rounded-[24px] p-5"><h2 className="font-display text-lg font-semibold text-[#24194A]"><BookHeart className="mr-2 inline h-5 w-5 text-[#8B6CFF]"/>Gratitude & reflection journal</h2><select value={prompt} onChange={e => setPrompt(e.target.value)} className="mt-4 w-full rounded-xl border border-[#E5DDF7] bg-white p-3 text-sm"><option>One small thing I am grateful for today</option><option>A small win I almost overlooked</option><option>Something difficult I handled today</option><option>What I would tell a friend feeling this way</option></select><textarea value={journalText} onChange={e => setJournalText(e.target.value)} rows={3} placeholder="Write a few thoughts…" className="mt-3 w-full rounded-xl border border-[#E5DDF7] p-3 text-sm outline-none focus:border-[#9B82EF]"/><button onClick={saveJournal} className="mt-3 rounded-full bg-[#6B4EFF] px-4 py-2 text-xs font-semibold text-white">Save reflection</button><div className="mt-4 space-y-2">{journal.slice(0,4).map(j => <article key={j.id} className="rounded-xl bg-[#F8F5FF] p-3"><p className="text-[10px] text-[#8A80A4]">{j.date} · {j.prompt}</p><p className="mt-1 whitespace-pre-wrap text-sm text-[#4B3B70]">{j.response}</p></article>)}</div></div>
      <div className="thrive-card rounded-[24px] p-5"><h2 className="font-display text-lg font-semibold text-[#24194A]"><CheckCircle2 className="mr-2 inline h-5 w-5 text-[#8B6CFF]"/>Self-care checklist</h2><p className="mt-1 text-xs text-[#8A80A4]">Choose one or two that feel realistic today.</p><div className="mt-4 space-y-2">{careItems.map(([name, description]) => <label key={name} className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#F8F5FF] p-3"><input type="checkbox" checked={checked.includes(name)} onChange={e => setChecked(prev => e.target.checked ? [...prev,name] : prev.filter(x => x !== name))} className="mt-1 accent-[#6B4EFF]"/><span><span className="block text-sm font-semibold text-[#4B3B70]">{name}</span><span className="text-xs text-[#8A80A4]">{description}</span></span></label>)}</div></div>
    </section>
    <section className="thrive-card rounded-[24px] p-5"><h2 className="font-display text-lg font-semibold text-[#24194A]">Mood history</h2>{logs.length === 0 ? <p className="mt-3 text-sm text-[#8A80A4]">Your saved check-ins will appear here.</p> : <div className="mt-3 space-y-2">{logs.slice(0,12).map(log => <div key={log.id} className="flex items-center justify-between gap-3 rounded-xl bg-[#F8F5FF] p-3"><div><span className="text-sm font-semibold text-[#4B3B70]">{moodOptions.find(x => x.id === log.mood)?.emoji} {moodOptions.find(x => x.id === log.mood)?.label}</span><p className="text-xs text-[#8A80A4]">{log.date} · Energy {log.energy}/10 · {(log.emotions || []).join(', ')}</p>{log.note && <p className="mt-1 text-xs text-[#5B507A]">{log.note}</p>}</div><button onClick={() => setLogs(prev => prev.filter(x => x.id !== log.id))} className="text-xs text-rose-600">Delete</button></div>)}</div>}</section>
    <p className="text-[11px] leading-relaxed text-[#8A80A4]"><ShieldCheck className="mr-1 inline h-3.5 w-3.5"/>THRIVE is a self-reflection and wellness companion, not a medical service. If you feel unsafe or may harm yourself, contact local emergency services or a trusted person now.</p>
  </div>;
};
