import React, { useState } from 'react';
import { UserProfile, ActivityType, FitnessExperience } from '../../types/thrive';
import { CheckCircle2, ChevronRight, LogOut, Sparkles } from 'lucide-react';

interface Props {
  profile: UserProfile;
  onComplete: (profile: UserProfile) => Promise<void> | void;
  onSignOut: () => void;
}

const goalOptions = [
  'Improve mental well-being', 'Manage academic stress', 'Build healthy habits',
  'Improve fitness', 'Sleep better', 'Improve focus and productivity',
  'Eat more mindfully', 'Build consistency',
];

export const OnboardingView: React.FC<Props> = ({ profile, onComplete, onSignOut }) => {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<UserProfile>({
    ...profile,
    goals: [],
    preferredActivities: [],
    experience: 'beginner',
    age: undefined,
    heightCm: undefined,
    weightKg: undefined,
    aiDataPermission: false,
  });
  const [college, setCollege] = useState('');
  const [course, setCourse] = useState('');
  const [studyHours, setStudyHours] = useState('3–5 hours');
  const [stressors, setStressors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const toggle = (value: string, values: string[], setter: (v: string[]) => void) =>
    setter(values.includes(value) ? values.filter(x => x !== value) : [...values, value]);
  const card = 'rounded-2xl border px-4 py-3 text-sm transition cursor-pointer ';
  const selected = 'border-[#8065F5] bg-[#F1EDFF] text-[#5138C8]';
  const idle = 'border-[#E9E3F5] bg-white text-[#554B70] hover:border-[#B9A9F0]';
  const next = () => setStep(s => Math.min(3, s + 1));
  const finish = async () => {
    setSaving(true);
    try {
      await onComplete({
        ...draft,
        firstName: draft.displayName.trim().split(/\\s+/)[0] || 'Member',
        goals: draft.goals,
        collegeName: college.trim(),
        courseYear: course.trim(),
        studyHours,
        stressors,
        onboardingCompleted: true,
      });
    } catch {
      setSaving(false);
    }
  };
  return (
    <div className="min-h-screen bg-[#F8F6FF] px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-3xl rounded-[30px] bg-white border border-[#EAE4FA] shadow-xl p-6 sm:p-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-[#6B4EFF] font-bold"><Sparkles className="w-5 h-5"/> THRIVE</div>
          <button onClick={onSignOut} className="text-xs text-[#776D91] flex items-center gap-1"><LogOut className="w-3.5 h-3.5"/> Sign out</button>
        </div>
        <div className="h-1.5 bg-[#F0ECFA] rounded-full mb-8 overflow-hidden"><div className="h-full bg-[#8065F5] rounded-full transition-all" style={{width: ((step+1)/4*100)+'%'}}/></div>
        <p className="text-xs font-bold tracking-widest text-[#8065F5] uppercase">Step {step+1} of 4</p>
        {step===0 && <section className="space-y-5 mt-3">
          <h1 className="text-3xl font-bold text-[#21183D]">Let's make THRIVE yours.</h1>
          <p className="text-sm text-[#756B8D]">A few details help us personalize your wellness space. You can skip optional details.</p>
          <label className="block text-sm font-semibold text-[#51466F]">What should we call you?
            <input required value={draft.displayName} onChange={e=>setDraft({...draft,displayName:e.target.value})} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal" placeholder="Your name"/>
          </label>
          <label className="block text-sm font-semibold text-[#51466F]">Age (optional)
            <input type="number" min="13" max="100" value={draft.age ?? ''} onChange={e=>setDraft({...draft,age:Number(e.target.value)||undefined})} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal" placeholder="Age"/>
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-sm font-semibold text-[#51466F]">College / institution (optional)<input value={college} onChange={e=>setCollege(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal" placeholder="College name"/></label>
            <label className="text-sm font-semibold text-[#51466F]">Course / year (optional)<input value={course} onChange={e=>setCourse(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal" placeholder="e.g. CSE, 2nd year"/></label>
          </div>
        </section>}
        {step===1 && <section className="space-y-4 mt-3">
          <h1 className="text-3xl font-bold text-[#21183D]">What would you like to work on?</h1>
          <p className="text-sm text-[#756B8D]">Choose as many as you like. Your dashboard will prioritize these goals.</p>
          <div className="grid sm:grid-cols-2 gap-3">{goalOptions.map(g=><button type="button" key={g} onClick={()=>toggle(g,draft.goals,v=>setDraft({...draft,goals:v}))} className={card+(draft.goals.includes(g)?selected:idle)}>{draft.goals.includes(g)?'✓  ':'＋  '}{g}</button>)}</div>
        </section>}
        {step===2 && <section className="space-y-4 mt-3">
          <h1 className="text-3xl font-bold text-[#21183D]">Your student routine</h1>
          <p className="text-sm text-[#756B8D]">This helps THRIVE suggest realistic study and recovery routines.</p>
          <label className="block text-sm font-semibold text-[#51466F]">Typical study time per day
            <select value={studyHours} onChange={e=>setStudyHours(e.target.value)} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal"><option>Under 2 hours</option><option>3–5 hours</option><option>6–8 hours</option><option>More than 8 hours</option></select>
          </label>
          <p className="text-sm font-semibold text-[#51466F]">What tends to stress you? (optional)</p>
          <div className="grid sm:grid-cols-2 gap-3">{['Exams','Assignments and deadlines','Time management','Backlog / workload','Sleep schedule','Personal pressure'].map(x=><button type="button" key={x} onClick={()=>toggle(x,stressors,setStressors)} className={card+(stressors.includes(x)?selected:idle)}>{stressors.includes(x)?'✓  ':'＋  '}{x}</button>)}</div>
        </section>}
        {step===3 && <section className="space-y-4 mt-3">
          <h1 className="text-3xl font-bold text-[#21183D]">Your wellness preferences</h1>
          <p className="text-sm text-[#756B8D]">You can change these any time in Profile & Settings.</p>
          <label className="block text-sm font-semibold text-[#51466F]">Fitness experience
            <select value={draft.experience} onChange={e=>setDraft({...draft,experience:e.target.value as FitnessExperience})} className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select>
          </label>
          <p className="text-sm font-semibold text-[#51466F]">Preferred movement</p>
          <div className="flex flex-wrap gap-2">{(['running','walking','cycling'] as ActivityType[]).map(a=><button type="button" key={a} onClick={()=>toggle(a,draft.preferredActivities,v=>setDraft({...draft,preferredActivities:v as ActivityType[]}))} className={card+(draft.preferredActivities.includes(a)?selected:idle)}>{a}</button>)}</div>
          <div className="rounded-2xl bg-[#F8F6FF] p-4 text-xs text-[#665B82]">Your study routine: <b>{studyHours}</b>. Stress areas: <b>{stressors.length?stressors.join(', '):'Not specified'}</b>. These answers guide future personalization. You can edit them later.</div>
          <label className="flex gap-2 text-xs text-[#665B82]"><input type="checkbox" checked={draft.aiDataPermission} onChange={e=>setDraft({...draft,aiDataPermission:e.target.checked})}/> Allow THRIVE AI to use the wellness information I choose to share for personalized suggestions.</label>
        </section>}
        <div className="flex items-center justify-between mt-9">
          <button disabled={step===0||saving} onClick={()=>setStep(s=>Math.max(0,s-1))} className="px-5 py-3 rounded-full text-sm text-[#665B82] disabled:opacity-30">Back</button>
          {step<3 ? <button disabled={step===0&&!draft.displayName.trim()} onClick={next} className="px-6 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold disabled:opacity-40">Continue <ChevronRight className="inline w-4 h-4"/></button> : <button disabled={saving||!draft.displayName.trim()} onClick={finish} className="px-6 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold disabled:opacity-50">{saving?'Saving…':'Complete setup'} <CheckCircle2 className="inline w-4 h-4"/></button>}
        </div>
      </div>
    </div>
  );
};
