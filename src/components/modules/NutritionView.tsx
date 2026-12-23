import React, { useState, useMemo } from 'react';
import {
  Plus,
  Droplets,
  Trash2,
  Sparkles,
  Search,
  X,
  Loader2,
  AlertCircle,
  Check,
  Flame,
  Moon,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
} from 'recharts';
import { FOOD_CATALOG, getTodayDateKey } from '../../data/seedData';
import { HabitItem, MealEntry, MealType, SleepLog, UserProfile } from '../../types/thrive';

interface NutritionViewProps {
  profile: UserProfile;
  meals: MealEntry[];
  waterLiters: number;
  habits: HabitItem[];
  sleepLogs: SleepLog[];
  onAddMeal: (meal: MealEntry) => void;
  onDeleteMeal: (id: string) => void;
  onAddWater: (deltaLiters: number) => void;
  onToggleHabit: (id: string) => void;
  onAddHabit: (title: string, target: string) => void;
  onLogSleep: (hours: number, quality: SleepLog['quality']) => void;
}

export const NutritionView: React.FC<NutritionViewProps> = ({
  profile,
  meals,
  waterLiters,
  habits,
  sleepLogs,
  onAddMeal,
  onDeleteMeal,
  onAddWater,
  onToggleHabit,
  onAddHabit,
  onLogSleep,
}) => {
  const [tab, setTab] = useState<'diary' | 'habits' | 'water-sleep' | 'macros'>('diary');
  const [addOpen, setAddOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [mealType, setMealType] = useState<MealType>('lunch');
  const [manualName, setManualName] = useState('');
  const [manualServing, setManualServing] = useState('1 serving');
  const [manualQty, setManualQty] = useState('1');
  const [manualCal, setManualCal] = useState('');
  const [manualProt, setManualProt] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');

  // Habits & Sleep inputs
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitTarget, setNewHabitTarget] = useState('');
  const [sleepHours, setSleepHours] = useState('7.5');
  const [sleepQuality, setSleepQuality] = useState<SleepLog['quality']>('Great');

  // Optional AI food estimate state
  const [aiDesc, setAiDesc] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNote, setAiNote] = useState('');

  const totals = useMemo(
    () =>
      meals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          proteinG: acc.proteinG + m.proteinG,
          carbsG: acc.carbsG + m.carbsG,
          fatG: acc.fatG + m.fatG,
        }),
        { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      ),
    [meals],
  );

  const remainingCal = Math.max(0, profile.dailyNutritionCalorieGoal - totals.calories);
  const donutData = [
    { name: 'Consumed', value: Math.max(1, totals.calories) },
    { name: 'Remaining', value: Math.max(0, remainingCal) },
  ];

  const waterPct = Math.min(
    100,
    Math.round((waterLiters / Math.max(0.5, profile.dailyWaterGoalLiters)) * 100),
  );

  const habitsDoneCount = habits.filter((h) => h.completedToday).length;
  const habitsPct = Math.round((habitsDoneCount / Math.max(1, habits.length)) * 100);
  const avgSleep =
    sleepLogs.reduce((s, l) => s + l.hours, 0) / Math.max(1, sleepLogs.length);

  const filteredCatalog = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return FOOD_CATALOG.slice(0, 6);
    return FOOD_CATALOG.filter((f) => f.name.toLowerCase().includes(q));
  }, [searchText]);

  const handleSelectFood = (item: (typeof FOOD_CATALOG)[number]) => {
    setManualName(item.name);
    setManualServing(item.serving);
    setManualQty('1');
    setManualCal(String(item.calories));
    setManualProt(String(item.proteinG));
    setManualCarbs(String(item.carbsG));
    setManualFat(String(item.fatG));
    setAiNote('');
  };

  const handleAiEstimate = async () => {
    const description = aiDesc.trim();
    if (!description) return;
    setAiLoading(true);
    setAiError('');
    setAiNote('');

    // Return instantly for foods already in THRIVE's local nutrition catalog.
    // Only send unfamiliar meals to Gemini, avoiding a network round-trip for common items.
    const normalizeFood = (value: string) =>
      value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const query = normalizeFood(description);
    const quickMatch = FOOD_CATALOG.find((food) => {
      const catalogName = normalizeFood(food.name);
      return query === catalogName || catalogName === query;
    });

    if (quickMatch) {
      setManualName(quickMatch.name);
      setManualServing(quickMatch.serving);
      setManualQty('1');
      setManualCal(String(quickMatch.calories));
      setManualProt(String(quickMatch.proteinG));
      setManualCarbs(String(quickMatch.carbsG));
      setManualFat(String(quickMatch.fatG));
      setAiNote('Instant estimate from THRIVE food database. Values are approximate and editable.');
      setAiLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/ai/food-estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not estimate meal.');
      const est = data.estimate;
      setManualName(String(est.name || description));
      setManualServing(String(est.serving || '1 estimated serving'));
      setManualQty('1');
      setManualCal(String(Math.round(Number(est.calories) || 0)));
      setManualProt(String(Math.round(Number(est.proteinG) || 0)));
      setManualCarbs(String(Math.round(Number(est.carbsG) || 0)));
      setManualFat(String(Math.round(Number(est.fatG) || 0)));
      setAiNote(`AI estimate (editable, approximate): ${String(est.note || 'Verify portions before saving.')}`);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Estimation failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    const qty = Math.max(0.25, parseFloat(manualQty) || 1);
    const entry: MealEntry = {
      id: `meal-${Date.now()}`,
      mealType,
      name: manualName.trim(),
      serving: manualServing.trim() || '1 serving',
      quantity: qty,
      calories: Math.round((parseFloat(manualCal) || 0) * qty),
      proteinG: Math.round((parseFloat(manualProt) || 0) * qty),
      carbsG: Math.round((parseFloat(manualCarbs) || 0) * qty),
      fatG: Math.round((parseFloat(manualFat) || 0) * qty),
      timeLabel: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      dateKey: getTodayDateKey(),
      aiEstimated: Boolean(aiNote),
    };
    onAddMeal(entry);
    setManualName('');
    setManualCal('');
    setManualProt('');
    setManualCarbs('');
    setManualFat('');
    setAiDesc('');
    setAiNote('');
    setAddOpen(false);
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;
    onAddHabit(newHabitTitle.trim(), newHabitTarget.trim() || 'Daily');
    setNewHabitTitle('');
    setNewHabitTarget('');
  };

  const handleSleepSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseFloat(sleepHours);
    if (!Number.isFinite(h) || h < 1 || h > 16) return;
    onLogSleep(h, sleepQuality);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            Nutrition & Healthy Habits
          </h1>
          <p className="text-sm text-[#6E648C]">
            Meals, macros, hydration, daily healthy habits, and sleep recovery in one view.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white rounded-full border border-[#EAE4FA] overflow-x-auto max-w-full">
          {(
            [
              { id: 'diary', label: 'Food Diary' },
              { id: 'habits', label: 'Healthy Habits' },
              { id: 'water-sleep', label: 'Water & Sleep' },
              { id: 'macros', label: 'Macros' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === t.id ? 'bg-[#6B4EFF] text-white' : 'text-[#5B507A] hover:bg-[#F3EEFF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Unified KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 tabular-nums">
        <div className="thrive-kpi-peach rounded-[22px] p-4">
          <p className="text-xs font-medium text-[#8C5221]">Calories Eaten</p>
          <p className="font-display text-2xl font-bold text-[#1E1638] mt-1">
            {totals.calories} <span className="text-xs font-medium text-[#7A5432]">kcal</span>
          </p>
        </div>
        <div className="thrive-kpi-mint rounded-[22px] p-4">
          <p className="text-xs font-medium text-[#2E6B47]">Habits Done</p>
          <p className="font-display text-2xl font-bold text-[#1E1638] mt-1">
            {habitsPct}% <span className="text-xs font-medium text-[#4D7F62]">({habitsDoneCount}/{habits.length})</span>
          </p>
        </div>
        <div className="thrive-kpi-sky rounded-[22px] p-4">
          <p className="text-xs font-medium text-[#2A5E9E]">Water Today</p>
          <p className="font-display text-2xl font-bold text-[#1E1638] mt-1">
            {waterLiters.toFixed(2)} <span className="text-xs font-medium text-[#3C70B3]">L</span>
          </p>
        </div>
        <div className="thrive-kpi-rose rounded-[22px] p-4">
          <p className="text-xs font-medium text-[#8C3670]">Avg Sleep</p>
          <p className="font-display text-2xl font-bold text-[#1E1638] mt-1">
            {avgSleep.toFixed(1)} <span className="text-xs font-medium text-[#A14B84]">hrs</span>
          </p>
        </div>
      </div>

      {/* FOOD DIARY & MACROS OVERVIEW */}
      {(tab === 'diary' || tab === 'macros') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Meals List */}
          <div className="lg:col-span-5 thrive-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-semibold text-[#1E1638]">Today’s Meals</h2>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#ECE7FF] text-[#4E31E0] text-xs font-semibold hover:bg-[#DFD6FF] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Meal
              </button>
            </div>

            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {meals.length === 0 ? (
                <p className="text-sm text-[#6E648C] py-8 text-center">
                  No meals logged yet. Click Add Meal to start tracking.
                </p>
              ) : (
                meals.map((meal) => (
                  <div
                    key={meal.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F9F7FF] hover:bg-[#F3EEFF] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E1638] truncate">{meal.name}</p>
                      <p className="text-xs text-[#6E648C] mt-0.5 tabular-nums capitalize">
                        {meal.mealType} · {meal.calories} kcal · {meal.timeLabel}
                        {meal.aiEstimated ? ' · AI est.' : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMeal(meal.id)}
                      className="p-2 rounded-xl text-[#968DB3] hover:text-[#B42318] hover:bg-[#FEF3F2] cursor-pointer shrink-0"
                      aria-label={`Remove ${meal.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Daily Calories Donut & Macro Bars */}
          <div className="lg:col-span-4 thrive-card rounded-[26px] p-5 flex flex-col justify-between">
            <div className="relative h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    innerRadius={62}
                    outerRadius={78}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill="#F2B84B" />
                    <Cell fill="#7C4DFF" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none tabular-nums">
                <span className="text-xs text-[#6E648C]">Daily Calories</span>
                <span className="font-display text-3xl font-bold text-[#1E1638]">
                  {totals.calories}
                </span>
                <span className="text-xs text-[#7C729B]">/ {profile.dailyNutritionCalorieGoal} kcal</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-5 text-xs text-[#5B507A] mb-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F2B84B]" /> Consumed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C4DFF]" /> Remaining ({remainingCal})
              </span>
            </div>

            <div className="space-y-3 tabular-nums">
              {[
                { label: 'Protein', val: totals.proteinG, goal: profile.dailyProteinGoalG, color: 'bg-[#6B4EFF]' },
                { label: 'Carbs', val: totals.carbsG, goal: profile.dailyCarbsGoalG, color: 'bg-[#9F7AEA]' },
                { label: 'Fats', val: totals.fatG, goal: profile.dailyFatGoalG, color: 'bg-[#EC7DC6]' },
              ].map((macro) => {
                const p = Math.min(100, Math.round((macro.val / Math.max(1, macro.goal)) * 100));
                return (
                  <div key={macro.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#24194A]">{macro.label}</span>
                      <span className="text-[#6E648C]">
                        {macro.val}g / {macro.goal}g
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EFEAFC] overflow-hidden">
                      <div className={`h-full rounded-full ${macro.color} transition-all duration-300`} style={{ width: `${p}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Quick Habits Snapshot + Water */}
          <div className="lg:col-span-3 space-y-5">
            <div className="thrive-card rounded-[26px] p-5">
              <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
                Water Intake
              </h3>
              <div className="flex items-center gap-2.5 tabular-nums mb-3">
                <span className="w-9 h-9 rounded-full bg-[#DCEEFF] text-[#2589F5] flex items-center justify-center">
                  <Droplets className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-display text-xl font-bold text-[#1E1638]">
                    {waterLiters.toFixed(2)} L
                  </p>
                  <p className="text-xs text-[#6E648C]">Goal {profile.dailyWaterGoalLiters} L</p>
                </div>
              </div>
              <div className="h-2.5 rounded-full bg-[#E6F2FF] overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-[#5B7CFA] transition-all duration-300"
                  style={{ width: `${waterPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAddWater(0.25)}
                  className="py-2 rounded-xl bg-[#EDF6FF] text-[#1E5EB8] text-xs font-semibold hover:bg-[#DCEEFF] cursor-pointer"
                >
                  +250 ml
                </button>
                <button
                  type="button"
                  onClick={() => onAddWater(0.5)}
                  className="py-2 rounded-xl bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
                >
                  +500 ml
                </button>
              </div>
            </div>

            <div className="thrive-card rounded-[26px] p-5">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="font-display text-sm font-semibold text-[#1E1638]">
                  Quick Habits
                </h3>
                <button
                  type="button"
                  onClick={() => setTab('habits')}
                  className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              <div className="space-y-2">
                {habits.slice(0, 3).map((habit) => (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => onToggleHabit(habit.id)}
                    className="w-full flex items-center gap-2.5 text-left py-1 cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                        habit.completedToday
                          ? 'bg-[#6B4EFF] text-white'
                          : 'border-2 border-[#B8A9E6]'
                      }`}
                    >
                      {habit.completedToday && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                    </span>
                    <span className="text-xs font-medium text-[#24194A] truncate flex-1">
                      {habit.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMBINED HEALTHY HABITS SECTION (always visible below diary on diary tab or standalone on habits tab) */}
      {(tab === 'diary' || tab === 'habits') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 thrive-card rounded-[26px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#1E1638]">
                Daily Healthy Habits
              </h2>
              <span className="text-xs font-semibold text-[#5B3DF5] tabular-nums">
                {habitsDoneCount}/{habits.length} done ({habitsPct}%)
              </span>
            </div>

            <div className="space-y-2.5">
              {habits.map((habit) => (
                <button
                  key={habit.id}
                  type="button"
                  onClick={() => onToggleHabit(habit.id)}
                  className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F9F7FF] hover:bg-[#F1ECFF] transition-colors cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        habit.completedToday
                          ? 'bg-[#6B4EFF] text-white'
                          : 'border-2 border-[#B8A9E6] bg-white'
                      }`}
                    >
                      {habit.completedToday && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#1E1638] truncate">{habit.title}</p>
                      <p className="text-xs text-[#6E648C]">{habit.target}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D97706] tabular-nums shrink-0">
                    <Flame className="w-3.5 h-3.5" />
                    {habit.streakDays}d
                  </span>
                </button>
              ))}
            </div>

            <form
              onSubmit={handleAddHabit}
              className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#F0EBFA]"
            >
              <input
                type="text"
                value={newHabitTitle}
                onChange={(e) => setNewHabitTitle(e.target.value)}
                placeholder="New habit (e.g., Morning sunlight)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm"
              />
              <input
                type="text"
                value={newHabitTarget}
                onChange={(e) => setNewHabitTarget(e.target.value)}
                placeholder="Target"
                className="sm:w-32 px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            </form>
          </div>

          <div className="lg:col-span-5 thrive-card rounded-[26px] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Moon className="w-4 h-4 text-[#6B4EFF]" />
                <h2 className="font-display text-lg font-semibold text-[#1E1638]">Sleep Recovery</h2>
              </div>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sleepLogs} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#7C729B', fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE4FA', fontSize: 12 }} />
                    <Bar dataKey="hours" name="Hours" fill="#8B5CF6" radius={[8, 8, 6, 6]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <form onSubmit={handleSleepSubmit} className="space-y-2.5 pt-2 border-t border-[#F0EBFA]">
              <p className="text-xs font-medium text-[#5B507A]">Log last night ({getTodayDateKey()})</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="16"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="w-24 px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm tabular-nums"
                />
                <select
                  value={sleepQuality}
                  onChange={(e) => setSleepQuality(e.target.value as SleepLog['quality'])}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm"
                >
                  <option value="Great">Great</option>
                  <option value="Good">Good</option>
                  <option value="Fair">Fair</option>
                  <option value="Restless">Restless</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* WATER & SLEEP FOCUSED TAB */}
      {tab === 'water-sleep' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="thrive-card rounded-[26px] p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1E1638]">Hydration Tracker</h2>
            <div className="flex items-center gap-3 tabular-nums">
              <span className="w-12 h-12 rounded-2xl bg-[#DCEEFF] text-[#2589F5] flex items-center justify-center">
                <Droplets className="w-6 h-6" />
              </span>
              <div>
                <p className="font-display text-3xl font-bold text-[#1E1638]">
                  {waterLiters.toFixed(2)} L
                </p>
                <p className="text-xs text-[#6E648C]">
                  {waterPct}% of {profile.dailyWaterGoalLiters} L daily goal
                </p>
              </div>
            </div>
            <div className="h-3 rounded-full bg-[#E6F2FF] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5B7CFA] transition-all duration-300"
                style={{ width: `${waterPct}%` }}
              />
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => onAddWater(0.25)}
                className="flex-1 py-2.5 rounded-xl bg-[#EDF6FF] text-[#1E5EB8] text-xs font-semibold hover:bg-[#DCEEFF] cursor-pointer"
              >
                +250 ml Glass
              </button>
              <button
                type="button"
                onClick={() => onAddWater(0.5)}
                className="flex-1 py-2.5 rounded-xl bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                +500 ml Bottle
              </button>
            </div>
          </div>

          <div className="thrive-card rounded-[26px] p-6 flex flex-col justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#1E1638] mb-3">
                Weekly Sleep Duration
              </h2>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={sleepLogs} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#7C729B', fontSize: 12 }} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE4FA', fontSize: 12 }} />
                    <Bar dataKey="hours" name="Hours" fill="#8B5CF6" radius={[8, 8, 6, 6]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <form onSubmit={handleSleepSubmit} className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min="1"
                max="16"
                value={sleepHours}
                onChange={(e) => setSleepHours(e.target.value)}
                className="w-24 px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm tabular-nums"
              />
              <select
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value as SleepLog['quality'])}
                className="flex-1 px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm"
              >
                <option value="Great">Great</option>
                <option value="Good">Good</option>
                <option value="Fair">Fair</option>
                <option value="Restless">Restless</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] cursor-pointer"
              >
                Save Sleep
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Meal Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1638]/35 backdrop-blur-sm">
          <div className="bg-white rounded-[28px] border border-[#EAE4FA] shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold text-[#1E1638]">Add Meal</h3>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="p-1.5 rounded-xl text-[#6E648C] hover:bg-[#F3EEFF] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F7F3FF] border border-[#E6DCFB] p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4E31E0]">
                <Sparkles className="w-3.5 h-3.5" />
                AI Meal Estimate (editable approximate values)
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={aiDesc}
                  onChange={(e) => setAiDesc(e.target.value)}
                  placeholder="Describe your meal (e.g., veggie bowl with tofu)"
                  className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#E2D8FA] text-xs focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
                />
                <button
                  type="button"
                  onClick={handleAiEstimate}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] disabled:opacity-60 cursor-pointer"
                >
                  {aiLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Estimate
                </button>
              </div>
              {aiError && (
                <p className="flex items-center gap-1 text-xs text-[#B42318]">
                  <AlertCircle className="w-3.5 h-3.5" />
                  {aiError}
                </p>
              )}
              {aiNote && <p className="text-[11px] text-[#5B507A]">{aiNote}</p>}
            </div>

            <div>
              <div className="relative mb-2">
                <Search className="w-3.5 h-3.5 text-[#8B81A8] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search quick food database..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#EAE4FA] text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
                {filteredCatalog.map((food) => (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => handleSelectFood(food)}
                    className="p-2 rounded-xl bg-[#F9F7FF] hover:bg-[#ECE7FF] text-left cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#1E1638] truncate">{food.name}</p>
                    <p className="text-[11px] text-[#6E648C] tabular-nums">{food.calories} kcal</p>
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSaveMeal} className="space-y-3 border-t border-[#F2EDFC] pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Meal name"
                  className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm"
                />
                <select
                  value={mealType}
                  onChange={(e) => setMealType(e.target.value as MealType)}
                  className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-sm"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="snack">Snack</option>
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <input type="text" value={manualServing} onChange={(e) => setManualServing(e.target.value)} placeholder="Serving" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs" />
                <input type="number" step="0.25" min="0.25" value={manualQty} onChange={(e) => setManualQty(e.target.value)} placeholder="Qty" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs tabular-nums" />
                <input type="number" min="0" value={manualCal} onChange={(e) => setManualCal(e.target.value)} placeholder="Calories" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs tabular-nums" />
                <input type="number" min="0" value={manualProt} onChange={(e) => setManualProt(e.target.value)} placeholder="Protein (g)" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs tabular-nums" />
                <input type="number" min="0" value={manualCarbs} onChange={(e) => setManualCarbs(e.target.value)} placeholder="Carbs (g)" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs tabular-nums" />
                <input type="number" min="0" value={manualFat} onChange={(e) => setManualFat(e.target.value)} placeholder="Fat (g)" className="px-3 py-2 rounded-xl bg-[#F9F7FF] border border-[#E5DCFA] text-xs tabular-nums" />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                Save to Food Diary
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
