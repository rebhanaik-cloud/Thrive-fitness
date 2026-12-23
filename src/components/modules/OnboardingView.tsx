import React, { useMemo, useState } from 'react';
import { UserProfile, ActivityType, FitnessExperience } from '../../types/thrive';
import { CheckCircle2, LogOut, Sparkles } from 'lucide-react';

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
const activityOptions: { value: ActivityType; label: string }[] = [
  { value: 'walking', label: 'Walking' }, { value: 'running', label: 'Running' },
  { value: 'cycling', label: 'Cycling' },
];
const stressorOptions = [
  'Exams', 'Assignments and deadlines', 'Time management',
  'Personal challenges', 'Social pressure', 'Sleep routine',
];
const dietaryOptions = ['Vegetarian', 'Vegan', 'Eggetarian', 'Non-vegetarian', 'No preference'];

const estimateCaloriesFromWeight = (weightKg: number) =>
  Math.max(800, Math.min(8000, Math.round((weightKg * 30) / 50) * 50));

export const OnboardingView: React.FC<Props> = ({ profile, onComplete, onSignOut }) => {
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [gender, setGender] = useState<'male' | 'female' | ''>(profile.gender || '');
  const [heightCm, setHeightCm] = useState(profile.heightCm ? String(profile.heightCm) : '');
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [collegeName, setCollegeName] = useState(profile.collegeName || '');
  const [courseYear, setCourseYear] = useState(profile.courseYear || '');
  const [studyHours, setStudyHours] = useState(profile.studyHours || '');
  const [experience, setExperience] = useState<FitnessExperience>(profile.experience || 'beginner');
  const [goals, setGoals] = useState<string[]>(profile.goals || []);
  const [preferredActivities, setPreferredActivities] = useState<ActivityType[]>(profile.preferredActivities || []);
  const [dietaryPreferences, setDietaryPreferences] = useState<string[]>(profile.dietaryPreferences || []);
  const [stressors, setStressors] = useState<string[]>(profile.stressors || []);
  const [saving, setSaving] = useState(false);

  const estimatedCalories = useMemo(() => {
    const weight = Number(weightKg);
    return Number.isFinite(weight) && weight >= 25 && weight <= 300
      ? estimateCaloriesFromWeight(weight) : null;
  }, [weightKg]);

  const toggle = <T extends string,>(items: T[], value: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(items.includes(value) ? items.filter((item) => item !== value) : [...items, value]);
  };

  const finish = async () => {
    const weight = Number(weightKg);
    const ageValue = Number(age);
    const heightValue = Number(heightCm);
    if (!gender || !Number.isFinite(weight) || weight < 25 || weight > 300 ||
        !Number.isFinite(ageValue) || ageValue < 13 || ageValue > 100 ||
        !Number.isFinite(heightValue) || heightValue < 100 || heightValue > 230 ||
        goals.length === 0) return;

    setSaving(true);
    try {
      await onComplete({
        ...profile,
        age: ageValue,
        gender,
        heightCm: heightValue,
        weightKg: weight,
        collegeName: collegeName.trim(),
        courseYear,
        studyHours,
        experience,
        goals,
        preferredActivities,
        dietaryPreferences,
        stressors,
        dailyNutritionCalorieGoal: estimateCaloriesFromWeight(weight),
        onboardingCompleted: true,
      });
    } catch {
      setSaving(false);
    }
  };

  const field = 'mt-2 w-full rounded-xl border border-[#E6DFF3] bg-white p-3 text-sm font-normal text-[#30234F] outline-none focus:border-[#9B82EF] focus:ring-4 focus:ring-[#6B4EFF]/10';
  const card = 'rounded-xl border px-3 py-3 text-sm transition cursor-pointer text-left ';
  const selected = 'border-[#8065F5] bg-[#F1EDFF] text-[#5138C8]';
  const idle = 'border-[#E9E3F5] bg-white text-[#554B70] hover:border-[#B9A9F0]';

  const choices = (items: string[], selectedItems: string[], setter: (value: string) => void) => (
    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {items.map((item) => (
        <button type="button" key={item} onClick={() => setter(item)}
          className={card + (selectedItems.includes(item) ? selected : idle)}>
          {selectedItems.includes(item) ? '✓  ' : '+  '}{item}
        </button>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F6FF] px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-3xl rounded-[30px] bg-white border border-[#EAE4FA] shadow-xl p-6 sm:p-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-[#6B4EFF] font-bold"><Sparkles className="w-5 h-5" /> THRIVE</div>
          <button onClick={onSignOut} className="text-xs text-[#776D91] flex items-center gap-1"><LogOut className="w-3.5 h-3.5" /> Sign out</button>
        </div>

        <p className="text-xs font-bold tracking-widest text-[#8065F5] uppercase">Student profile setup</p>
        <h1 className="text-3xl font-bold text-[#21183D] mt-3">Let's get to know you.</h1>
        <p className="text-sm text-[#756B8D] mt-2 mb-7">A few details help THRIVE tailor your wellness, fitness and academic-balance experience. You can update these later in your profile.</p>

        <div className="space-y-7">
          <section>
            <h2 className="font-semibold text-[#352750]">Basic details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-[#51466F]">Age
                <input type="number" min="13" max="100" value={age} onChange={(e) => setAge(e.target.value)} className={field} placeholder="Your age" />
              </label>
              <label className="block text-sm font-semibold text-[#51466F]">Gender
                <select value={gender} onChange={(e) => setGender(e.target.value as 'male' | 'female' | '')} className={field}>
                  <option value="">Select gender</option><option value="female">Female</option><option value="male">Male</option>
                </select>
              </label>
              <label className="block text-sm font-semibold text-[#51466F]">Height (cm)
                <input type="number" min="100" max="230" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={field} placeholder="e.g. 165" />
              </label>
              <label className="block text-sm font-semibold text-[#51466F]">Current weight (kg)
                <input type="number" min="25" max="300" step="0.1" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={field} placeholder="e.g. 60" />
              </label>
            </div>
            <p className="mt-2 text-xs text-[#8A819F]">Only the details needed to personalize your account are requested. You can leave college details blank.</p>
          </section>

          <section>
            <h2 className="font-semibold text-[#352750]">College & academics</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold text-[#51466F]">College / institution
                <input value={collegeName} onChange={(e) => setCollegeName(e.target.value)} className={field} placeholder="College name (optional)" />
              </label>
              <label className="block text-sm font-semibold text-[#51466F]">Course & year
                <input value={courseYear} onChange={(e) => setCourseYear(e.target.value)} className={field} placeholder="e.g. CSE · 2nd year" />
              </label>
              <label className="block text-sm font-semibold text-[#51466F]">Usual daily study time
                <select value={studyHours} onChange={(e) => setStudyHours(e.target.value)} className={field}>
                  <option value="">Select (optional)</option><option value="Under 1 hour">Under 1 hour</option><option value="1–2 hours">1–2 hours</option><option value="2–4 hours">2–4 hours</option><option value="4–6 hours">4–6 hours</option><option value="6+ hours">6+ hours</option>
                </select>
              </label>
            </div>
            <p className="mt-4 text-sm font-semibold text-[#51466F]">What currently causes you academic stress? (Optional)</p>
            {stressorOptions.map((item) => (
              <label key={item} className="mr-4 mt-3 inline-flex items-center gap-2 text-sm text-[#655A7E]">
                <input type="checkbox" checked={stressors.includes(item)} onChange={() => toggle(stressors, item, setStressors)} className="accent-[#6B4EFF]" />{item}
              </label>
            ))}
          </section>

          <section>
            <h2 className="font-semibold text-[#352750]">Wellness & fitness</h2>
            <p className="mt-4 text-sm font-semibold text-[#51466F]">Your main goals (choose at least one)</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {goalOptions.map((goal) => <button type="button" key={goal} onClick={() => toggle(goals, goal, setGoals)} className={card + (goals.includes(goal) ? selected : idle)}>{goals.includes(goal) ? '✓  ' : '+  '}{goal}</button>)}
            </div>
            <p className="mt-5 text-sm font-semibold text-[#51466F]">Fitness experience</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map((level) => <button type="button" key={level} onClick={() => setExperience(level)} className={card + (experience === level ? selected : idle)}>{level[0].toUpperCase() + level.slice(1)}</button>)}
            </div>
            <p className="mt-5 text-sm font-semibold text-[#51466F]">Activities you enjoy (Optional)</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {activityOptions.map((item) => <button type="button" key={item.value} onClick={() => toggle(preferredActivities, item.value, setPreferredActivities)} className={card + (preferredActivities.includes(item.value) ? selected : idle)}>{preferredActivities.includes(item.value) ? '✓  ' : '+  '}{item.label}</button>)}
            </div>
            <p className="mt-5 text-sm font-semibold text-[#51466F]">Dietary preference (Optional)</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {dietaryOptions.map((item) => <button type="button" key={item} onClick={() => toggle(dietaryPreferences, item, setDietaryPreferences)} className={card + (dietaryPreferences.includes(item) ? selected : idle)}>{dietaryPreferences.includes(item) ? '✓  ' : '+  '}{item}</button>)}
            </div>
          </section>

          <div className="rounded-2xl border border-[#E9E3F5] bg-[#FAF8FF] p-4">
            <p className="text-sm font-semibold text-[#51466F]">Estimated daily nutrition tracking target</p>
            <p className="text-2xl font-bold text-[#6B4EFF] mt-1">{estimatedCalories ? estimatedCalories.toLocaleString() : '—'} <span className="text-sm font-medium">kcal/day</span></p>
            <p className="text-xs text-[#8A819F] mt-1">This is a rough app estimate based on weight alone, not a personalized nutrition prescription. Actual energy needs depend on several factors.</p>
          </div>
        </div>

        <button disabled={saving || !age || Number(age) < 13 || Number(age) > 100 || !heightCm || Number(heightCm) < 100 || Number(heightCm) > 230 || !weightKg || Number(weightKg) < 25 || Number(weightKg) > 300 || !gender || goals.length === 0}
          onClick={finish} className="mt-8 w-full px-6 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold disabled:opacity-50">
          {saving ? 'Saving your profile…' : 'Save details & enter THRIVE'} <CheckCircle2 className="inline w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};
