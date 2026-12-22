import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, CheckCircle2, RotateCcw } from 'lucide-react';
import { ActivityType, FitnessExperience, UserProfile } from '../../types/thrive';

interface ProfileViewProps {
  profile: UserProfile;
  isSignedIn: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onSaveProfile: (updated: UserProfile) => void;
  onResetDemo: () => void;
}

const estimateCaloriesFromWeight = (weightKg: number) =>
  Math.max(800, Math.min(8000, Math.round((weightKg * 30) / 50) * 50));

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  isSignedIn,
  onSignIn,
  onSignOut,
  onSaveProfile,
  onResetDemo,
}) => {
  const [draft, setDraft] = useState<UserProfile>(profile);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const first = draft.displayName.trim().split(' ')[0] || draft.firstName;
    onSaveProfile({
      ...draft,
      firstName: first,
      dailyNutritionCalorieGoal: draft.weightKg
        ? estimateCaloriesFromWeight(draft.weightKg)
        : draft.dailyNutritionCalorieGoal,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 3000);
  };

  const toggleActivity = (act: ActivityType) => {
    setDraft((prev) => ({
      ...prev,
      preferredActivities: prev.preferredActivities.includes(act)
        ? prev.preferredActivities.filter((a) => a !== act)
        : [...prev.preferredActivities, act],
    }));
  };

  return (
    <div className="space-y-5 pb-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            Profile & Personalization
          </h1>
          <p className="text-sm text-[#6E648C]">
            Customize your goals, daily targets, preferences, and cloud sync account.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#EAE4FA] text-xs font-semibold text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In with Google
            </button>
          )}
        </div>
      </div>

      {/* Account Status Card */}
      <div className="thrive-card rounded-[26px] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={profile.photoUrl}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border-2 border-white ring-2 ring-[#DCD2FA]"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-[#1E1638]">{profile.displayName}</h2>
            <p className="text-xs text-[#6E648C]">
              {isSignedIn
                ? `Cloud synced with Firestore · ${profile.email}`
                : 'Demo Mode · Sign in with Google to save across sessions'}
            </p>
          </div>
        </div>
        {!isSignedIn && (
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F3EEFF] text-[#4E31E0] text-xs font-semibold hover:bg-[#E7DEFF] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Demo Data
          </button>
        )}
      </div>

      {/* Editable Onboarding & Goals Form */}
      <form onSubmit={handleSubmit} className="thrive-card rounded-[26px] p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={draft.displayName}
              onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Age (optional)</label>
            <input
              type="number"
              min="10"
              max="120"
              value={draft.age ?? ''}
              onChange={(e) => setDraft({ ...draft, age: Number(e.target.value) || undefined })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Gender</label>
            <select
              value={draft.gender || ''}
              onChange={(e) => setDraft({ ...draft, gender: (e.target.value || undefined) as UserProfile['gender'] })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm"
            >
              <option value="">Choose gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Fitness Experience</label>
            <select
              value={draft.experience}
              onChange={(e) =>
                setDraft({ ...draft, experience: e.target.value as FitnessExperience })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Height (cm, optional)</label>
            <input
              type="number"
              min="80"
              max="260"
              value={draft.heightCm ?? ''}
              onChange={(e) =>
                setDraft({ ...draft, heightCm: Number(e.target.value) || undefined })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Current Weight (kg)</label>
            <input
              type="number"
              min="25"
              max="300"
              step="0.1"
              value={draft.weightKg ?? ''}
              onChange={(e) => {
                const weightKg = Number(e.target.value) || undefined;
                setDraft({
                  ...draft,
                  weightKg,
                  dailyNutritionCalorieGoal: weightKg
                    ? estimateCaloriesFromWeight(weightKg)
                    : draft.dailyNutritionCalorieGoal,
                });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Daily Active Calorie Burn Goal</label>
            <input
              type="number"
              min="100"
              max="10000"
              value={draft.dailyCalorieGoal}
              onChange={(e) => setDraft({ ...draft, dailyCalorieGoal: Number(e.target.value) || 600 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div className="rounded-xl border border-[#E5DCFA] bg-[#F9F7FF] px-3.5 py-3">
            <p className="text-xs font-medium text-[#5B507A]">Estimated Daily Nutrition Target</p>
            <p className="mt-1 text-lg font-bold text-[#4E31E0]">
              {draft.dailyNutritionCalorieGoal.toLocaleString()} kcal/day
            </p>
            <p className="mt-1 text-[11px] text-[#7B7197]">
              Automatically estimated at about 30 kcal per kg of current weight. This is a rough tracking reference, not a personal diet prescription.
            </p>
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Daily Step Goal</label>
            <input
              type="number"
              min="500"
              max="100000"
              value={draft.dailyStepGoal}
              onChange={(e) => setDraft({ ...draft, dailyStepGoal: Number(e.target.value) || 10000 })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Daily Water Goal (L)</label>
            <input
              type="number"
              step="0.1"
              min="0.5"
              max="10"
              value={draft.dailyWaterGoalLiters}
              onChange={(e) =>
                setDraft({ ...draft, dailyWaterGoalLiters: Number(e.target.value) || 2.5 })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Weekly Workout Sessions Goal</label>
            <input
              type="number"
              min="1"
              max="21"
              value={draft.weeklySessionGoal}
              onChange={(e) =>
                setDraft({ ...draft, weeklySessionGoal: Number(e.target.value) || 6 })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[#5B507A] block mb-1">Target Weight (kg)</label>
            <input
              type="number"
              step="0.1"
              min="25"
              max="300"
              value={draft.targetWeightKg}
              onChange={(e) =>
                setDraft({ ...draft, targetWeightKg: Number(e.target.value) || 58 })
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-[#5B507A] mb-2">Preferred Activities</p>
          <div className="flex flex-wrap gap-2">
            {(['running', 'walking', 'cycling'] as const).map((act) => {
              const active = draft.preferredActivities.includes(act);
              return (
                <button
                  key={act}
                  type="button"
                  onClick={() => toggleActivity(act)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                    active
                      ? 'bg-[#6B4EFF] text-white'
                      : 'bg-[#F5F1FF] text-[#5B507A]'
                  }`}
                >
                  {act}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-[#4E436E] cursor-pointer">
          <input
            type="checkbox"
            checked={draft.aiDataPermission}
            onChange={(e) => setDraft({ ...draft, aiDataPermission: e.target.checked })}
            className="rounded accent-[#6B4EFF]"
          />
          Allow THRIVE AI Coach to reference my fitness metrics for personalized recommendations
        </label>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
          >
            Save Profile
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534]">
              <CheckCircle2 className="w-4 h-4" />
              Changes saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
