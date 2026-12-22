import React, { useMemo, useState } from 'react';
import { CalendarHeart, Heart, Info, Trash2 } from 'lucide-react';
import { UserProfile } from '../../types/thrive';

interface Props {
  profile: UserProfile;
}

interface CycleData {
  periodStarts: string[];
  cycleLength: number;
  periodLength: number;
}

const emptyCycle: CycleData = { periodStarts: [], cycleLength: 28, periodLength: 5 };
const storageKey = (uid: string) => `thrive-period-tracker-v1-${uid}`;

const addDays = (dateKey: string, days: number) => {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const formatDate = (dateKey: string) =>
  new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const todayKey = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

const loadCycle = (uid: string): CycleData => {
  try {
    const raw = window.localStorage.getItem(storageKey(uid));
    if (!raw) return emptyCycle;
    const parsed = JSON.parse(raw) as Partial<CycleData>;
    return {
      periodStarts: Array.isArray(parsed.periodStarts) ? parsed.periodStarts.filter((d): d is string => typeof d === 'string') : [],
      cycleLength: Number.isFinite(parsed.cycleLength) ? Number(parsed.cycleLength) : 28,
      periodLength: Number.isFinite(parsed.periodLength) ? Number(parsed.periodLength) : 5,
    };
  } catch {
    return emptyCycle;
  }
};

export const PeriodTrackerView: React.FC<Props> = ({ profile }) => {
  const [cycle, setCycle] = useState<CycleData>(() => loadCycle(profile.uid));
  const [startDate, setStartDate] = useState(todayKey());
  const [cycleLength, setCycleLength] = useState(String(cycle.cycleLength));
  const [periodLength, setPeriodLength] = useState(String(cycle.periodLength));
  const [notice, setNotice] = useState('');

  const save = (next: CycleData) => {
    setCycle(next);
    try {
      window.localStorage.setItem(storageKey(profile.uid), JSON.stringify(next));
      setNotice('Your cycle details are saved on this device.');
    } catch {
      setNotice('Could not save on this device. Check browser storage settings.');
    }
  };

  const sortedStarts = useMemo(
    () => [...cycle.periodStarts].sort((a, b) => b.localeCompare(a)),
    [cycle.periodStarts],
  );
  const lastStart = sortedStarts[0];
  const nextExpected = lastStart ? addDays(lastStart, cycle.cycleLength) : null;
  const periodEnd = lastStart ? addDays(lastStart, cycle.periodLength - 1) : null;

  const logPeriod = (event: React.FormEvent) => {
    event.preventDefault();
    if (!startDate || startDate > todayKey()) return;
    const next: CycleData = {
      periodStarts: Array.from(new Set([startDate, ...cycle.periodStarts])).sort(),
      cycleLength: Math.min(45, Math.max(21, Number(cycleLength) || 28)),
      periodLength: Math.min(10, Math.max(2, Number(periodLength) || 5)),
    };
    save(next);
  };

  const updateCycleSettings = () => {
    save({
      ...cycle,
      cycleLength: Math.min(45, Math.max(21, Number(cycleLength) || 28)),
      periodLength: Math.min(10, Math.max(2, Number(periodLength) || 5)),
    });
  };

  return (
    <div className="max-w-5xl space-y-6 pb-10">
      <div className="rounded-[28px] bg-gradient-to-br from-[#FFF0F5] via-[#F8F2FF] to-white border border-[#F0DDEB] p-6 sm:p-8">
        <div className="flex items-center gap-3 text-[#B34D7B]">
          <div className="rounded-2xl bg-white/80 p-3"><CalendarHeart className="w-6 h-6" /></div>
          <span className="text-xs font-bold uppercase tracking-[0.18em]">Personal wellness</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold text-[#38233A]">Period Tracker</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#80677E]">
          Keep a private record of period start dates and view an approximate next-period estimate.
          Tracking is optional, and every cycle can be different.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <section className="rounded-[24px] border border-[#F0DDEB] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[#A64D78]">
            <Heart className="w-5 h-5" />
            <h2 className="font-semibold text-[#38233A]">Your cycle overview</h2>
          </div>
          {lastStart ? (
            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs text-[#927D91]">Last period started</p>
                <p className="text-lg font-bold text-[#38233A]">{formatDate(lastStart)}</p>
              </div>
              <div className="rounded-2xl bg-[#FFF3F7] p-4">
                <p className="text-xs text-[#927D91]">Estimated next period</p>
                <p className="text-xl font-bold text-[#A64D78]">{formatDate(nextExpected!)}</p>
                <p className="mt-1 text-xs text-[#927D91]">Based on your average cycle length of {cycle.cycleLength} days.</p>
              </div>
              <p className="text-xs text-[#927D91]">Estimated period window: {formatDate(lastStart)} – {formatDate(periodEnd!)}</p>
            </div>
          ) : (
            <p className="mt-5 rounded-2xl bg-[#FFF7FA] p-4 text-sm text-[#80677E]">
              Log your first period start date to see your cycle overview.
            </p>
          )}
        </section>

        <section className="rounded-[24px] border border-[#F0DDEB] bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-[#38233A]">Log a period</h2>
          <form onSubmit={logPeriod} className="mt-4 space-y-3">
            <label className="block text-xs font-semibold text-[#80677E]">
              Period start date
              <input
                type="date"
                max={todayKey()}
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#EADBE5] bg-white p-3 text-sm text-[#38233A]"
                required
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-[#80677E]">
                Cycle length (days)
                <input
                  type="number"
                  min="21"
                  max="45"
                  value={cycleLength}
                  onChange={(event) => setCycleLength(event.target.value)}
                  onBlur={updateCycleSettings}
                  className="mt-1.5 w-full rounded-xl border border-[#EADBE5] p-3 text-sm text-[#38233A]"
                />
              </label>
              <label className="block text-xs font-semibold text-[#80677E]">
                Period length (days)
                <input
                  type="number"
                  min="2"
                  max="10"
                  value={periodLength}
                  onChange={(event) => setPeriodLength(event.target.value)}
                  onBlur={updateCycleSettings}
                  className="mt-1.5 w-full rounded-xl border border-[#EADBE5] p-3 text-sm text-[#38233A]"
                />
              </label>
            </div>
            <button type="submit" className="w-full rounded-full bg-[#B65380] px-5 py-3 text-sm font-semibold text-white hover:bg-[#984269]">
              Save period date
            </button>
          </form>
          {notice && <p className="mt-3 text-xs text-[#80677E]">{notice}</p>}
        </section>
      </div>

      <section className="rounded-[24px] border border-[#F0DDEB] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-[#38233A]">Period history</h2>
          {cycle.periodStarts.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Delete all period dates saved on this device?')) save(emptyCycle);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A64D78] hover:text-[#81395D]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear history
            </button>
          )}
        </div>
        {sortedStarts.length ? (
          <div className="mt-4 divide-y divide-[#F4EAF0]">
            {sortedStarts.map((date) => (
              <div key={date} className="flex items-center justify-between py-3 text-sm">
                <span className="text-[#554454]">{formatDate(date)}</span>
                <span className="text-xs text-[#A17F95]">Period start</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#927D91]">No dates logged yet.</p>
        )}
      </section>

      <div className="flex gap-3 rounded-2xl border border-[#EADFE8] bg-[#FCFAFC] p-4 text-xs leading-5 text-[#806F7D]">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Estimates are not medical advice or birth-control guidance. Cycle dates are stored only in this browser on this device, not in your THRIVE cloud account. If your periods are unusually painful, very heavy, absent, or concerning, consider speaking with a qualified healthcare professional.
        </p>
      </div>
    </div>
  );
};
