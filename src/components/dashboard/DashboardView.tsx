import React, { useState } from 'react';
import {
  Flame,
  Footprints,
  Clock,
  Droplets,
  Check,
  ArrowRight,
  Plus,
  TrendingUp,
  TrendingDown,
  X,
  Dumbbell,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import {
  NavModuleId,
  PlanItem,
  ThriveAppState,
} from '../../types/thrive';
import { AiOrb } from '../brand/AiOrb';
import { formatReadableDate, WELLNESS_STUDIO_IMAGE_URL } from '../../data/seedData';

interface DashboardViewProps {
  state: ThriveAppState;
  isDemoMode: boolean;
  onNavigate: (id: NavModuleId) => void;
  onTogglePlanItem: (id: string) => void;
  onAddPlanItem: (title: string, category: PlanItem['category'], durationOrTarget: string) => void;
  onQuickIncrement: (metric: 'calories' | 'steps' | 'active' | 'water') => void;
  onLogWeight: (weightKg: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  isDemoMode,
  onNavigate,
  onTogglePlanItem,
  onAddPlanItem,
  onQuickIncrement,
  onLogWeight,
}) => {
  const { profile, metrics, planItems, activityDays, weightEntries } = state;
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [weightModalOpen, setWeightModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCat, setNewTaskCat] = useState<PlanItem['category']>('cardio');
  const [newWeightInput, setNewWeightInput] = useState(
    String(weightEntries[weightEntries.length - 1]?.weightKg ?? 60),
  );

  const firstWeight = weightEntries[0]?.weightKg ?? 0;
  const latestWeight = weightEntries[weightEntries.length - 1]?.weightKg ?? 0;
  const weightDelta = Number((latestWeight - firstWeight).toFixed(1));
  const completedCount = planItems.filter((p) => p.completed).length;

  const ringRadius = 44;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (Math.min(100, Math.max(0, metrics.weeklyGoalPct)) / 100) * ringCircumference;

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (!trimmed) return;
    onAddPlanItem(trimmed, newTaskCat, '20 min');
    setNewTaskTitle('');
  };

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(newWeightInput);
    if (!Number.isFinite(parsed) || parsed < 25 || parsed > 300) return;
    onLogWeight(parsed);
    setWeightModalOpen(false);
  };

  const kpiCards = [
    {
      id: 'calories' as const,
      label: 'Calories',
      value: `${metrics.caloriesKcal.toLocaleString()}`,
      unit: 'kcal',
      delta: `${metrics.caloriesDeltaPct}%`,
      bgClass: 'thrive-kpi-peach',
      iconBg: 'bg-[#FFDFC2]',
      iconColor: 'text-[#F2741F]',
      Icon: Flame,
      hint: '+25 kcal',
    },
    {
      id: 'steps' as const,
      label: 'Steps',
      value: `${metrics.steps.toLocaleString()}`,
      unit: '',
      delta: `${metrics.stepsDeltaPct}%`,
      bgClass: 'thrive-kpi-mint',
      iconBg: 'bg-[#CBF0D8]',
      iconColor: 'text-[#18A558]',
      Icon: Footprints,
      hint: '+250 steps',
    },
    {
      id: 'active' as const,
      label: 'Active Minutes',
      value: `${metrics.activeMinutes}`,
      unit: 'min',
      delta: `${metrics.activeMinutesDeltaPct}%`,
      bgClass: 'thrive-kpi-rose',
      iconBg: 'bg-[#F8D0EA]',
      iconColor: 'text-[#D9469F]',
      Icon: Clock,
      hint: '+5 min',
    },
    {
      id: 'water' as const,
      label: 'Water Intake',
      value: `${metrics.waterLiters.toFixed(1)}`,
      unit: 'L',
      delta: `${metrics.waterDeltaPct}%`,
      bgClass: 'thrive-kpi-sky',
      iconBg: 'bg-[#C9E4FF]',
      iconColor: 'text-[#2589F5]',
      Icon: Droplets,
      hint: '+0.25 L',
    },
  ];

  return (
    <div className="space-y-6 pb-8">
      {isDemoMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-white/75 border border-[#E6DDFB] text-xs text-[#5B507A]">
          <span>
            Viewing <strong className="font-semibold text-[#24194A]">Demo Mode</strong> sample data. Sign in with Google to persist your workouts, meals, and goals.
          </span>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="text-[#5B3DF5] font-semibold hover:underline cursor-pointer whitespace-nowrap"
          >
            Account & Goals
          </button>
        </div>
      )}

      {/* Hero Row: Greeting + Today's Plan | Central Glowing AI Orb | 2x2 Pastel KPI Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* Left column */}
        <div className="xl:col-span-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-[#7B719A] mb-1">
              {formatReadableDate()}
            </p>
            <h1 className="font-display text-[30px] sm:text-[34px] font-bold tracking-[-0.025em] text-[#1E1638] leading-tight">
              Hello, {profile.firstName}!
            </h1>
            <p className="text-sm text-[#6E648C] mt-1">
              Let’s make today count — {completedCount} of {planItems.length} plan items complete.
            </p>
          </div>

          <div className="thrive-plan-card rounded-[26px] p-5">
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[17px] font-semibold text-[#24194A]">
                Today’s Plan
              </h2>
              <span className="text-xs font-medium text-[#6B4EFF] tabular-nums">
                {completedCount}/{planItems.length} done
              </span>
            </div>

            <div className="space-y-2.5">
              {planItems.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTogglePlanItem(item.id)}
                  className="w-full flex items-center gap-3 text-left py-1 rounded-xl hover:bg-white/40 transition-colors px-1.5 -mx-1.5 cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      item.completed
                        ? 'bg-[#214235] text-white'
                        : 'border-2 border-[#A798DA] bg-white/70'
                    }`}
                  >
                    {item.completed && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-[14px] flex-1 truncate ${
                      item.completed
                        ? 'text-[#392C61] font-medium'
                        : 'text-[#524675] font-normal'
                    }`}
                  >
                    {item.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPlanModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] transition-colors cursor-pointer whitespace-nowrap"
              >
                View Plan
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('exercise-studio')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/75 text-[#4E31E0] text-xs font-medium hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
              >
                <Dumbbell className="w-3.5 h-3.5" />
                Start Workout
              </button>
            </div>
          </div>
        </div>

        {/* Center column: Luminous Animated THRIVE AI Orb */}
        <div className="xl:col-span-4 flex flex-col items-center justify-center py-4">
          <AiOrb
            size="lg"
            label="THRIVE"
            subtitle="Your AI Fitness Partner"
            onClick={() => onNavigate('ai-coach')}
          />
          <button
            type="button"
            onClick={() => onNavigate('ai-coach')}
            className="mt-3 px-4 py-1.5 rounded-full bg-white/80 border border-[#E5DCFA] text-xs font-medium text-[#52418A] hover:bg-white hover:text-[#4E31E0] transition-colors cursor-pointer"
          >
            Ask AI Coach anything
          </button>
        </div>

        {/* Right column: 2x2 Pastel KPI Grid */}
        <div className="xl:col-span-4 grid grid-cols-2 gap-3.5">
          {kpiCards.map((card) => {
            const Icon = card.Icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onQuickIncrement(card.id)}
                className={`${card.bgClass} rounded-[24px] p-4 sm:p-5 text-left transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer group`}
                title={`Click to log ${card.hint}`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`w-9 h-9 rounded-full ${card.iconBg} ${card.iconColor} flex items-center justify-center`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                  <span className="text-[11px] font-medium text-[#6E648C] opacity-0 group-hover:opacity-100 transition-opacity">
                    {card.hint}
                  </span>
                </div>

                <p className="text-[12.5px] font-medium text-[#554A75] mt-3.5">{card.label}</p>
                <div className="mt-0.5 flex items-baseline gap-1 tabular-nums">
                  <span className="font-display text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#1E1638]">
                    {card.value}
                  </span>
                  {card.unit && (
                    <span className="text-xs font-semibold text-[#5E547A]">{card.unit}</span>
                  )}
                </div>

                <div className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#168A4A] tabular-nums">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>{card.delta}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Your Activity Bar Chart */}
        <div className="lg:col-span-5 thrive-card rounded-[26px] p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#1E1638]">
                Your Activity
              </h2>
              <p className="text-xs text-[#6E648C]">Weekly active minutes</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('analytics')}
              className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
            >
              Details
            </button>
          </div>
          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityDays} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="thriveBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9A6BFF" />
                    <stop offset="100%" stopColor="#6342F5" />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#7C729B', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#968DB3', fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(107, 78, 255, 0.08)', radius: 8 }}
                  contentStyle={{
                    borderRadius: 14,
                    border: '1px solid #EAE4FA',
                    boxShadow: '0 10px 24px -10px rgba(36, 25, 74, 0.18)',
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="minutes"
                  name="Minutes"
                  fill="url(#thriveBarGrad)"
                  radius={[8, 8, 6, 6]}
                  barSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weight Trend Area Chart */}
        <div className="lg:col-span-4 thrive-card rounded-[26px] p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#1E1638]">
                Weight Trend
              </h2>
              <p className="text-xs text-[#6E648C] tabular-nums">
                Latest: {latestWeight.toFixed(1)} kg
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums ${
                  weightDelta <= 0 ? 'text-[#168A4A]' : 'text-[#B54708]'
                }`}
              >
                {weightDelta <= 0 ? (
                  <TrendingDown className="w-3.5 h-3.5" />
                ) : (
                  <TrendingUp className="w-3.5 h-3.5" />
                )}
                {Math.abs(weightDelta).toFixed(1)} kg
              </span>
              <button
                type="button"
                onClick={() => setWeightModalOpen(true)}
                className="p-1.5 rounded-lg bg-[#F3EEFF] text-[#5B3DF5] hover:bg-[#E7DEFF] cursor-pointer"
                title="Log weight"
                aria-label="Log weight"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="h-[175px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightEntries} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="thriveWeightFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#7C729B', fontSize: 11 }}
                />
                <YAxis
                  domain={['dataMin - 0.8', 'dataMax + 0.8']}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#968DB3', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: '1px solid #EAE4FA',
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="weightKg"
                  name="Weight (kg)"
                  stroke="#6B4EFF"
                  strokeWidth={2.5}
                  fill="url(#thriveWeightFill)"
                  dot={{ r: 3.5, fill: '#6B4EFF', strokeWidth: 2, stroke: '#FFFFFF' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Goal Ring Card */}
        <div className="lg:col-span-3 thrive-card rounded-[26px] p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-[#1E1638]">
                Weekly Goal
              </h2>
              <p className="text-xs text-[#6E648C] mt-0.5 tabular-nums">
                {metrics.weeklySessionsDone} of {profile.weeklySessionGoal} sessions
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center my-2">
            <div className="relative w-28 h-28">
              <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                <defs>
                  <linearGradient id="goalRingGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#26B87A" />
                    <stop offset="55%" stopColor="#7C4DFF" />
                    <stop offset="100%" stopColor="#EC7DC6" />
                  </linearGradient>
                </defs>
                <circle
                  cx="55"
                  cy="55"
                  r={ringRadius}
                  fill="none"
                  stroke="#EFEAFC"
                  strokeWidth="10"
                />
                <circle
                  cx="55"
                  cy="55"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#goalRingGrad)"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                <span className="font-display text-2xl font-bold text-[#1E1638]">
                  {metrics.weeklyGoalPct}%
                </span>
                <span className="text-[10.5px] font-medium text-[#6E648C]">Complete</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('run-move')}
            className="w-full py-2 rounded-xl bg-[#F3EEFF] text-[#4E31E0] text-xs font-semibold hover:bg-[#E7DEFF] transition-colors cursor-pointer"
          >
            Track Next Session
          </button>
        </div>
      </div>

      {/* Full Plan Modal */}
      {planModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1638]/30 backdrop-blur-sm">
          <div className="bg-white rounded-[28px] border border-[#EAE4FA] shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="relative h-36 overflow-hidden">
              <img
                src={WELLNESS_STUDIO_IMAGE_URL}
                alt="Wellness studio mat and water bottle"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1E1638]/75 via-[#1E1638]/25 to-transparent" />
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-[#1E1638] cursor-pointer"
                aria-label="Close plan modal"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-5 text-white">
                <h3 className="font-display text-xl font-bold">Today’s Wellness Plan</h3>
                <p className="text-xs text-white/85">{completedCount} of {planItems.length} completed</p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {planItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTogglePlanItem(item.id)}
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-2xl bg-[#F8F5FF] hover:bg-[#F0EAFF] transition-colors cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          item.completed ? 'bg-[#214235] text-white' : 'border-2 border-[#A798DA]'
                        }`}
                      >
                        {item.completed && <Check className="w-3 h-3" />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1E1638] truncate">{item.title}</p>
                        <p className="text-xs text-[#6E648C]">
                          {item.scheduledTime} · {item.durationOrTarget}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#F0EBFA]">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Add a plan task (e.g., 15 min core)"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
                />
                <select
                  value={newTaskCat}
                  onChange={(e) => setNewTaskCat(e.target.value as PlanItem['category'])}
                  className="px-3 py-2 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-xs font-medium text-[#24194A]"
                >
                  <option value="cardio">Cardio</option>
                  <option value="strength">Strength</option>
                  <option value="mobility">Mobility</option>
                  <option value="nutrition">Nutrition</option>
                  <option value="recovery">Recovery</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
                >
                  Add
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Weight Log Modal */}
      {weightModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1638]/30 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] border border-[#EAE4FA] shadow-2xl p-6 max-w-xs w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-[#1E1638]">Log Weight</h3>
              <button
                type="button"
                onClick={() => setWeightModalOpen(false)}
                className="p-1 text-[#6E648C] hover:text-[#1E1638] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveWeight} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#6E648C] block mb-1">
                  Today’s weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="25"
                  max="300"
                  value={newWeightInput}
                  onChange={(e) => setNewWeightInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-base font-semibold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                Save Measurement
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
