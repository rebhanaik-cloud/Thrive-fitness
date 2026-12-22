import React, { useState } from 'react';
import { Sparkles, Loader2, Trophy } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { ThriveAppState } from '../../types/thrive';

interface AnalyticsViewProps {
  state: ThriveAppState;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ state }) => {
  const [range, setRange] = useState<'7D' | '30D' | '90D'>('7D');
  const [reportText, setReportText] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');

  const multiplier = range === '7D' ? 1 : range === '30D' ? 3.8 : 11.2;
  const totalDistance = Number(
    (state.activityDays.reduce((s, d) => s + d.distanceKm, 0) * multiplier).toFixed(1),
  );
  const totalCalories = Math.round(
    state.activityDays.reduce((s, d) => s + d.calories, 0) * multiplier,
  );
  const habitCompletionPct = Math.round(
    (state.habits.filter((h) => h.completedToday).length / Math.max(1, state.habits.length)) * 100,
  );
  const sleepAvgHours =
    state.sleepLogs.reduce((s, l) => s + l.hours, 0) / Math.max(1, state.sleepLogs.length);

  const handleGenerateSummary = async () => {
    setReportLoading(true);
    setReportError('');
    try {
      const res = await fetch('/api/ai/weekly-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: state.profile.firstName,
          weeklyMinutes: state.activityDays.map((d) => d.minutes),
          weeklyDistancesKm: state.activityDays.map((d) => d.distanceKm),
          weeklyCalories: state.activityDays.map((d) => d.calories),
          habitCompletionPct,
          sleepAvgHours,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate weekly report.');
      setReportText(String(data.summary));
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Unable to reach AI service.');
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            Progress & Analytics
          </h1>
          <p className="text-sm text-[#6E648C]">
            Track activity trends, consistency, weight progress, and AI weekly summaries.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white rounded-full border border-[#EAE4FA]">
          {(['7D', '30D', '90D'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
                range === r ? 'bg-[#6B4EFF] text-white' : 'text-[#5B507A] hover:bg-[#F3EEFF]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Headline Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="thrive-card rounded-[24px] p-5">
          <p className="text-xs text-[#6E648C]">Running & Activity Distance ({range})</p>
          <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">
            {totalDistance} <span className="text-base font-medium text-[#6E648C]">km</span>
          </p>
        </div>
        <div className="thrive-card rounded-[24px] p-5">
          <p className="text-xs text-[#6E648C]">Calories Burned ({range})</p>
          <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">
            {totalCalories.toLocaleString()} <span className="text-base font-medium text-[#6E648C]">kcal</span>
          </p>
        </div>
        <div className="thrive-card rounded-[24px] p-5">
          <p className="text-xs text-[#6E648C]">Habit Consistency</p>
          <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">
            {habitCompletionPct}%
          </p>
        </div>
      </div>

      {/* AI Weekly Summary Banner */}
      <div className="thrive-plan-card rounded-[26px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#1E1638]">
              AI Weekly Fitness Summary
            </h2>
            <p className="text-xs text-[#5B507A] mt-0.5">
              Generated from deterministic server-calculated totals for your week.
            </p>
          </div>
          <button
            type="button"
            disabled={reportLoading}
            onClick={handleGenerateSummary}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] disabled:opacity-60 cursor-pointer"
          >
            {reportLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Generate Report
          </button>
        </div>
        {reportError && <p className="text-xs text-[#B42318] mt-3">{reportError}</p>}
        {reportText && (
          <p className="text-sm text-[#24194A] mt-3.5 leading-relaxed bg-white/75 rounded-2xl p-4 border border-[#E5DCFA]">
            {reportText}
          </p>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="thrive-card rounded-[26px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Distance Trend (km)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={state.activityDays} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="anaDistGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6B4EFF" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#6B4EFF" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#7C729B', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#968DB3', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE4FA', fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="distanceKm"
                  name="Distance (km)"
                  stroke="#6B4EFF"
                  strokeWidth={2.5}
                  fill="url(#anaDistGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="thrive-card rounded-[26px] p-5">
          <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">
            Calories Burned by Day
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.activityDays} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#7C729B', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#968DB3', fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #EAE4FA', fontSize: 12 }} />
                <Bar dataKey="calories" name="kcal" fill="#9A6BFF" radius={[8, 8, 6, 6]} barSize={26} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Personal Records */}
      <div className="thrive-card rounded-[26px] p-5">
        <h3 className="font-display text-base font-semibold text-[#1E1638] mb-3">Personal Records</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { label: 'Fastest 5K', value: '32:10' },
            { label: 'Fastest 10K', value: '1:05:23' },
            { label: 'Longest Ride', value: '14.8 km' },
          ].map((pr) => (
            <div key={pr.label} className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#F8F5FF]">
              <span className="inline-flex items-center gap-2 text-sm font-medium text-[#1E1638]">
                <Trophy className="w-4 h-4 text-[#D97706]" />
                {pr.label}
              </span>
              <span className="font-mono text-sm font-bold text-[#4E31E0] tabular-nums">{pr.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
