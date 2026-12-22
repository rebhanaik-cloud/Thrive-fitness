import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Play,
  Pause,
  ArrowRight,
  RotateCcw,
  Plus,
  CheckCircle2,
  X,
  Repeat,
  FlipHorizontal2,
} from 'lucide-react';
import { EXERCISE_LIBRARY, HUMAN_AI_COACH_IMAGE_URL } from '../../data/seedData';
import { CustomWorkout, ExerciseCategory, ExerciseDefinition } from '../../types/thrive';
import { CoachFrameMode, EXERCISE_COACH_IMAGES, PhotoExerciseCoach } from './PhotoExerciseCoach';

interface ExerciseStudioViewProps {
  customWorkouts: CustomWorkout[];
  onCompleteWorkout: (name: string, durationSec: number, calories: number) => void;
  onSaveCustomWorkout: (name: string, exerciseIds: string[]) => void;
}

const CATEGORIES: { id: 'all' | ExerciseCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'strength', label: 'Strength' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'hiit', label: 'HIIT' },
  { id: 'yoga', label: 'Yoga' },
  { id: 'pilates', label: 'Pilates' },
  { id: 'flexibility', label: 'Flexibility' },
  { id: 'core', label: 'Core' },
  { id: 'lower-body', label: 'Lower Body' },
  { id: 'upper-body', label: 'Upper Body' },
];

export const ExerciseStudioView: React.FC<ExerciseStudioViewProps> = ({
  customWorkouts,
  onCompleteWorkout,
  onSaveCustomWorkout,
}) => {
  const [category, setCategory] = useState<'all' | ExerciseCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [coachSpeed, setCoachSpeed] = useState<number>(1);
  const [frameMode, setFrameMode] = useState<CoachFrameMode>('full');
  const [mirrored, setMirrored] = useState(false);
  const [autoDemo, setAutoDemo] = useState(false);
  const [phaseLabel, setPhaseLabel] = useState('Ready');
  const [timerRunning, setTimerRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(EXERCISE_LIBRARY[0].durationSec);
  const [isResting, setIsResting] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [completedMessage, setCompletedMessage] = useState('');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderName, setBuilderName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>(['forward-lunge', 'bodyweight-squat']);

  const filteredExercises = useMemo(() => {
    if (category === 'all') return EXERCISE_LIBRARY;
    return EXERCISE_LIBRARY.filter((e) => e.category === category);
  }, [category]);

  const activeExercise: ExerciseDefinition =
    filteredExercises[activeIndex % filteredExercises.length] || EXERCISE_LIBRARY[0];

  const handlePhaseChange = useCallback((label: string) => {
    setPhaseLabel(label);
  }, []);

  useEffect(() => {
    if (!autoDemo || !isPlaying || filteredExercises.length <= 1) return;
    const id = window.setInterval(() => {
      setIsResting(false);
      setCurrentSet(1);
      setActiveIndex((i) => (i + 1) % filteredExercises.length);
    }, 6500);
    return () => clearInterval(id);
  }, [autoDemo, isPlaying, filteredExercises.length]);

  useEffect(() => {
    setSecondsLeft(isResting ? activeExercise.restSec : activeExercise.durationSec);
  }, [activeExercise.id, activeExercise.durationSec, activeExercise.restSec, isResting]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!isResting && currentSet < activeExercise.sets) {
            setIsResting(true);
            return activeExercise.restSec;
          } else if (isResting) {
            setIsResting(false);
            setCurrentSet((s) => s + 1);
            return activeExercise.durationSec;
          } else {
            setTimerRunning(false);
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, isResting, currentSet, activeExercise]);

  const totalTimer = isResting ? activeExercise.restSec : activeExercise.durationSec;
  const pct = Math.max(0, Math.min(100, (secondsLeft / Math.max(1, totalTimer)) * 100));
  const ringR = 52;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC - (pct / 100) * ringC;

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const handleNextExercise = () => {
    setTimerRunning(false);
    setIsResting(false);
    setCurrentSet(1);
    setActiveIndex((i) => (i + 1) % filteredExercises.length);
  };

  const handleFinishSession = () => {
    onCompleteWorkout(activeExercise.name, activeExercise.durationSec * activeExercise.sets, 145);
    setCompletedMessage(`Saved "${activeExercise.name}" session to your history.`);
    window.setTimeout(() => setCompletedMessage(''), 4000);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!builderName.trim() || selectedIds.length === 0) return;
    onSaveCustomWorkout(builderName.trim(), selectedIds);
    setBuilderName('');
    setBuilderOpen(false);
    setCompletedMessage(`Created custom workout "${builderName.trim()}".`);
    window.setTimeout(() => setCompletedMessage(''), 4000);
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            Exercise Studio
          </h1>
          <p className="text-sm text-[#6E648C]">
            Guided AI coach demonstrations with live sets, tempo cues, rest timers, and custom plans.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBuilderOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Build Custom Plan
        </button>
      </div>

      {/* Category Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => {
              setCategory(c.id);
              setActiveIndex(0);
              setCurrentSet(1);
              setIsResting(false);
              setTimerRunning(false);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              category === c.id
                ? 'bg-[#6B4EFF] text-white'
                : 'bg-white border border-[#EAE4FA] text-[#5B507A] hover:bg-[#F3EEFF]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {completedMessage && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#E8F8EE] border border-[#BDE9CC] text-xs font-medium text-[#166534]">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{completedMessage}</span>
        </div>
      )}

      {/* Main Studio Card matching reference layout */}
      <div className="thrive-card rounded-[28px] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Live AI Woman Fitness Coach */}
        <div className="lg:col-span-5 relative bg-[#BEA7EE] flex flex-col justify-between">
          {/* Clean header bar above coach stage */}
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F5F0FC] border-b border-[#E4D9F7]">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src={HUMAN_AI_COACH_IMAGE_URL}
                alt="THRIVE AI Fitness Coach"
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-white shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#24194A] truncate leading-tight">
                  AI Fitness Coach
                </p>
                <p className="text-[10px] text-[#5B507A] truncate leading-tight">
                  {phaseLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setAutoDemo((prev) => !prev);
                setIsPlaying(true);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 transition-colors ${
                autoDemo
                  ? 'bg-[#6B4EFF] text-white'
                  : 'bg-white text-[#4E31E0] hover:bg-[#ECE4FF]'
              }`}
              title="Cycle smoothly through all exercise movements"
            >
              <Repeat className="w-3 h-3" />
              {autoDemo ? 'Demoing All' : 'Demo All'}
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center overflow-hidden"
            style={{
              background:
                'linear-gradient(108deg, #CF9AE0 0%, #BEA7EE 46%, #8EB7FA 100%)',
            }}
          >
            <PhotoExerciseCoach
              animationKey={activeExercise.animationKey}
              isPlaying={isPlaying}
              speed={coachSpeed}
              frameMode={frameMode}
              mirrored={mirrored}
              onPhaseChange={handlePhaseChange}
            />
          </div>

          {/* Consolidated bottom controls dock */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#F5F0FC] border-t border-[#E4D9F7] text-[11px]">
            <div className="flex items-center gap-1">
              {(
                [
                  { id: 'full', label: 'Full' },
                  { id: 'focus', label: 'Focus' },
                ] as const
              ).map((view) => (
                <button
                  key={view.id}
                  type="button"
                  onClick={() => setFrameMode(view.id)}
                  className={`px-2.5 py-0.5 rounded-full font-semibold cursor-pointer transition-colors ${
                    frameMode === view.id
                      ? 'bg-[#24194A] text-white'
                      : 'bg-white/90 text-[#524675] hover:bg-white'
                  }`}
                >
                  {view.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setMirrored((m) => !m)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold cursor-pointer transition-colors ${
                  mirrored
                    ? 'bg-[#24194A] text-white'
                    : 'bg-white/90 text-[#524675] hover:bg-white'
                }`}
                title="Mirror left and right sides"
              >
                <FlipHorizontal2 className="w-3 h-3" />
                Flip
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5 bg-white/90 rounded-full p-0.5">
                {[0.5, 1, 1.5].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => setCoachSpeed(spd)}
                    className={`px-1.5 py-0.5 rounded-full font-semibold tabular-nums cursor-pointer ${
                      coachSpeed === spd ? 'bg-[#6B4EFF] text-white' : 'text-[#524675]'
                    }`}
                  >
                    {spd}×
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#4E31E0] font-semibold cursor-pointer shrink-0 hover:bg-[#ECE4FF]"
              >
                {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>
        </div>

        {/* Center: Instructions */}
        <div className="lg:col-span-4 p-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#F0EBFA]">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1638]">
              {activeExercise.name}
            </h2>
            <p className="text-xs text-[#6E648C] mt-1">
              {activeExercise.tags.join(' · ')} · {activeExercise.difficulty}
            </p>

            <ol className="mt-5 space-y-3">
              {activeExercise.instructions.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-[#3F355C] leading-snug">
                  <span className="w-6 h-6 rounded-full bg-[#ECE7FF] text-[#4E31E0] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleNextExercise}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
            >
              Next Exercise
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleFinishSession}
              className="py-2.5 px-4 rounded-full bg-[#E8F8EE] text-[#166534] text-xs font-semibold hover:bg-[#D5F3E0] cursor-pointer whitespace-nowrap"
            >
              Log Done
            </button>
          </div>
        </div>

        {/* Right: Workout Timer & Target Muscles */}
        <div className="lg:col-span-3 p-6 flex flex-col items-center justify-between gap-5">
          <div className="text-center">
            <p className="text-xs font-semibold text-[#6B4EFF]">
              {isResting ? 'Rest Interval' : 'Active Timer'}
            </p>
            <div className="relative w-32 h-32 mx-auto mt-2">
              <svg viewBox="0 0 124 124" className="w-full h-full -rotate-90">
                <circle cx="62" cy="62" r={ringR} fill="none" stroke="#EFEAFC" strokeWidth="9" />
                <circle
                  cx="62"
                  cy="62"
                  r={ringR}
                  fill="none"
                  stroke={isResting ? '#18A558' : '#7C4DFF'}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center tabular-nums">
                <span className="font-mono text-2xl font-semibold text-[#1E1638]">
                  {formatTimer(secondsLeft)}
                </span>
                <span className="text-[11px] text-[#6E648C]">/ {totalTimer} sec</span>
              </div>
            </div>
            <div className="flex items-center justify-center gap-2 mt-3">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#24194A] text-white text-xs font-semibold cursor-pointer"
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {timerRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setIsResting(false);
                  setSecondsLeft(activeExercise.durationSec);
                }}
                className="p-2 rounded-full bg-[#F3EEFF] text-[#4E31E0] cursor-pointer"
                aria-label="Reset timer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full">
            <div className="rounded-2xl bg-[#F8F5FF] p-3 text-center tabular-nums">
              <p className="font-display text-lg font-bold text-[#1E1638]">
                {currentSet}/{activeExercise.sets}
              </p>
              <p className="text-[11px] text-[#6E648C]">Sets</p>
            </div>
            <div className="rounded-2xl bg-[#F8F5FF] p-3 text-center tabular-nums">
              <p className="font-display text-lg font-bold text-[#1E1638]">{activeExercise.reps}</p>
              <p className="text-[11px] text-[#6E648C]">Reps</p>
            </div>
          </div>

          <div className="w-full rounded-2xl bg-[#FCEAF6] p-3.5 text-center">
            <p className="text-[11px] font-medium text-[#7D4B6F]">Target Muscles</p>
            <p className="text-sm font-semibold text-[#1E1638] mt-0.5">
              {activeExercise.targetMuscles}
            </p>
          </div>
        </div>
      </div>

      {/* Exercise Queue & Custom Workouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 thrive-card rounded-[24px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Exercise Queue ({filteredExercises.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredExercises.map((ex, idx) => (
              <button
                key={ex.id}
                type="button"
                onClick={() => {
                  setActiveIndex(idx);
                  setCurrentSet(1);
                  setIsResting(false);
                  setTimerRunning(false);
                }}
                className={`flex items-center justify-between p-3 rounded-2xl text-left transition-colors cursor-pointer ${
                  ex.id === activeExercise.id
                    ? 'bg-[#ECE7FF] border border-[#C4B0FF]'
                    : 'bg-[#F9F7FF] hover:bg-[#F1ECFF] border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={EXERCISE_COACH_IMAGES[ex.animationKey]}
                    alt={ex.name}
                    className="w-11 h-14 rounded-xl object-cover object-top shrink-0 border border-white shadow-xs"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1E1638] truncate">{ex.name}</p>
                    <p className="text-xs text-[#6E648C] truncate">{ex.targetMuscles}</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-[#5B3DF5] tabular-nums shrink-0 ml-2">
                  {ex.sets}×{ex.reps}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 thrive-card rounded-[24px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Custom Plans
          </h3>
          <div className="space-y-2.5">
            {customWorkouts.map((cw) => (
              <div key={cw.id} className="p-3.5 rounded-2xl bg-[#F8F5FF]">
                <p className="text-sm font-semibold text-[#1E1638]">{cw.name}</p>
                <p className="text-xs text-[#6E648C] mt-0.5 tabular-nums">
                  {cw.exerciseIds.length} exercises · Saved {cw.createdAt}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom Workout Builder Modal */}
      {builderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1638]/30 backdrop-blur-sm">
          <div className="bg-white rounded-[26px] border border-[#EAE4FA] shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#1E1638]">
                Create Custom Workout
              </h3>
              <button
                type="button"
                onClick={() => setBuilderOpen(false)}
                className="p-1 text-[#6E648C] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateCustom} className="space-y-4">
              <input
                type="text"
                value={builderName}
                onChange={(e) => setBuilderName(e.target.value)}
                placeholder="Workout name (e.g., Core & Glutes)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4FF] border border-[#E5DCFA] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
              />
              <div className="max-h-56 overflow-y-auto space-y-1.5">
                {EXERCISE_LIBRARY.map((ex) => {
                  const checked = selectedIds.includes(ex.id);
                  return (
                    <button
                      key={ex.id}
                      type="button"
                      onClick={() =>
                        setSelectedIds((prev) =>
                          checked ? prev.filter((id) => id !== ex.id) : [...prev, ex.id],
                        )
                      }
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs font-medium cursor-pointer ${
                        checked
                          ? 'bg-[#ECE7FF] text-[#4E31E0]'
                          : 'bg-[#F9F7FF] text-[#4E436E]'
                      }`}
                    >
                      <span>{ex.name}</span>
                      <span>{checked ? 'Selected' : 'Add'}</span>
                    </button>
                  );
                })}
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#6B4EFF] text-white text-sm font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                Save Plan ({selectedIds.length} exercises)
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
