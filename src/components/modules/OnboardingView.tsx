import React, { useState } from 'react';
import { UserProfile } from '../../types/thrive';
import { CheckCircle2, LogOut, Sparkles } from 'lucide-react';

interface Props {
  profile: UserProfile;
  onComplete: (profile: UserProfile) => Promise<void> | void;
  onSignOut: () => void;
}

const goalOptions = [
  'Improve mental well-being',
  'Manage academic stress',
  'Build healthy habits',
  'Improve fitness',
  'Sleep better',
  'Improve focus and productivity',
  'Eat more mindfully',
  'Build consistency',
];

export const OnboardingView: React.FC<Props> = ({ profile, onComplete, onSignOut }) => {
  const [goals, setGoals] = useState<string[]>(profile.goals || []);
  const [weightKg, setWeightKg] = useState(profile.weightKg ? String(profile.weightKg) : '');
  const [calorieGoal, setCalorieGoal] = useState(String(profile.dailyCalorieGoal || 2000));
  const [saving, setSaving] = useState(false);
  const toggleGoal = (goal: string) => {
    setGoals((current) =>
      current.includes(goal) ? current.filter((item) => item !== goal) : [...current, goal],
    );
  };

  const finish = async () => {
    const weight = Number(weightKg);
    const calories = Number(calorieGoal);
    if (!Number.isFinite(weight) || weight < 25 || weight > 300) return;
    if (!Number.isFinite(calories) || calories < 800 || calories > 8000 || goals.length === 0) return;

    setSaving(true);
    try {
      // Update only onboarding answers; preserve all other existing account data.
      await onComplete({
        ...profile,
        weightKg: weight,
        goals,
        dailyCalorieGoal: calories,
        dailyNutritionCalorieGoal: calories,
        onboardingCompleted: true,
      });
    } catch {
      setSaving(false);
    }
  };

  const card = 'rounded-2xl border px-4 py-3 text-sm transition cursor-pointer text-left ';
  const selected = 'border-[#8065F5] bg-[#F1EDFF] text-[#5138C8]';
  const idle = 'border-[#E9E3F5] bg-white text-[#554B70] hover:border-[#B9A9F0]';

  return (
    <div className="min-h-screen bg-[#F8F6FF] px-4 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-[30px] bg-white border border-[#EAE4FA] shadow-xl p-6 sm:p-10">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-[#6B4EFF] font-bold">
            <Sparkles className="w-5 h-5" /> THRIVE
          </div>
          <button onClick={onSignOut} className="text-xs text-[#776D91] flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>

        <p className="text-xs font-bold tracking-widest text-[#8065F5] uppercase">Quick setup</p>
        <h1 className="text-3xl font-bold text-[#21183D] mt-3">Let's personalize THRIVE.</h1>
        <p className="text-sm text-[#756B8D] mt-2 mb-7">
          Just three things. You can update them any time in your profile.
        </p>

        <div className="space-y-6">
          <label className="block text-sm font-semibold text-[#51466F]">
            Current weight (kg)
            <input
              type="number"
              min="25"
              max="300"
              step="0.1"
              value={weightKg}
              onChange={(event) => setWeightKg(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal"
              placeholder="Enter your current weight"
            />
          </label>

          <div>
            <p className="text-sm font-semibold text-[#51466F] mb-3">Your wellness goals</p>
            <div className="grid sm:grid-cols-2 gap-3">
              {goalOptions.map((goal) => (
                <button
                  type="button"
                  key={goal}
                  onClick={() => toggleGoal(goal)}
                  className={card + (goals.includes(goal) ? selected : idle)}
                >
                  {goals.includes(goal) ? '✓  ' : '＋  '}
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-[#51466F]">
            Daily calorie goal (kcal)
            <input
              type="number"
              min="800"
              max="8000"
              step="50"
              value={calorieGoal}
              onChange={(event) => setCalorieGoal(event.target.value)}
              className="mt-2 w-full rounded-xl border border-[#E6DFF3] p-3 font-normal"
              placeholder="e.g. 2000"
            />
            <span className="block mt-1 text-xs font-normal text-[#8A819F]">
              This is a tracking target, not a medical or dietary prescription.
            </span>
          </label>
        </div>

        <button
          disabled={saving || !weightKg || Number(weightKg) < 25 || Number(weightKg) > 300 || goals.length === 0 || Number(calorieGoal) < 800 || Number(calorieGoal) > 8000}
          onClick={finish}
          className="mt-8 w-full px-6 py-3 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Complete setup'}
          <CheckCircle2 className="inline w-4 h-4 ml-2" />
        </button>
      </div>
    </div>
  );
};
