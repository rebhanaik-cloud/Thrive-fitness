import React from 'react';
import { Trophy, Flame, Award, Check, Plus, Star, Zap, Target, Sparkles } from 'lucide-react';
import { ChallengeItem } from '../../types/thrive';

interface ChallengesViewProps {
  challenges: ChallengeItem[];
  onToggleJoinChallenge: (challengeId: string) => void;
  onLogChallengeProgress: (challengeId: string) => void;
}

const BADGE_ACCENTS = [
  'bg-[#F3EEFF] text-[#6B4EFF]', 'bg-[#E6F2FF] text-[#2589F5]',
  'bg-[#E8F8EE] text-[#18A558]', 'bg-[#FFF1E3] text-[#F2741F]',
  'bg-[#FCE7F3] text-[#D9469F]', 'bg-[#E0F2FE] text-[#0284C7]',
  'bg-[#FEF3C7] text-[#B45309]',
];

export const ChallengesView: React.FC<ChallengesViewProps> = ({ challenges, onToggleJoinChallenge, onLogChallengeProgress }) => {
  const joinedCount = challenges.filter((c) => c.joined).length;
  const completedCount = challenges.filter((c) => c.progress >= c.target).length;
  const totalPoints = challenges.reduce((sum, c) => sum + c.progress * 50, 0) + completedCount * 200;
  const badgeShelf = challenges.map((challenge, index) => ({
    id: challenge.id, title: challenge.badgeLabel, subtitle: challenge.title,
    unlocked: challenge.progress >= challenge.target && challenge.target > 0,
    accent: BADGE_ACCENTS[index % BADGE_ACCENTS.length],
  }));
  const unlockedBadges = badgeShelf.filter((badge) => badge.unlocked).length;

  return (
    <div className="space-y-7 pb-10">
      <section className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#211744] via-[#49318A] to-[#8A55C7] p-6 sm:p-8 text-white shadow-lg">
        <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute right-24 bottom-[-90px] h-52 w-52 rounded-full bg-[#F58BCB]/20 blur-2xl" />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/90"><Sparkles className="h-3.5 w-3.5" /> YOUR CAMPUS, YOUR PACE</span>
            <h1 className="mt-4 font-display text-3xl sm:text-4xl font-bold tracking-tight">Make progress. Keep the streak alive.</h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/75">Tiny wins add up. Join a challenge, check in on your progress and celebrate consistency with your campus community.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[330px]">
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4"><Flame className="h-5 w-5 text-[#FFC78B]" /><p className="mt-3 text-2xl font-bold tabular-nums">{joinedCount}</p><p className="text-[10px] sm:text-xs text-white/70">Joined</p></div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4"><Star className="h-5 w-5 text-[#FFE69A]" /><p className="mt-3 text-2xl font-bold tabular-nums">{totalPoints.toLocaleString()}</p><p className="text-[10px] sm:text-xs text-white/70">Points</p></div>
            <div className="rounded-2xl bg-white/10 border border-white/10 p-3 sm:p-4"><Award className="h-5 w-5 text-[#A8F0C2]" /><p className="mt-3 text-2xl font-bold tabular-nums">{unlockedBadges}</p><p className="text-[10px] sm:text-xs text-white/70">Badges</p></div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div><p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#8A75C6]">Build your rhythm</p><h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#211744]">Challenges in your orbit</h2><p className="mt-1 text-xs sm:text-sm text-[#766B91]">Pick a small goal. Log each step. Earn your next badge.</p></div>
          <span className="rounded-full bg-[#F1ECFF] px-3 py-1.5 text-xs font-semibold text-[#6B4EFF]">{completedCount} completed</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {challenges.map((ch, index) => {
            const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target)) * 100));
            const isDone = ch.progress >= ch.target;
            return <article key={ch.id} className="group rounded-[25px] border border-[#EAE4F7] bg-white p-5 shadow-[0_8px_30px_rgba(48,31,90,.045)] transition-all hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(48,31,90,.09)]">
              <div className="flex items-start justify-between gap-3"><div><span className="text-[10px] font-bold uppercase tracking-wider text-[#9279D6]">{ch.badgeLabel}</span><h3 className="mt-1 font-display text-lg font-bold text-[#241A43]">{ch.title}</h3></div><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${isDone ? 'bg-[#E5F8EC] text-[#159653]' : 'bg-[#FFF2DB] text-[#D68B24]'}`}>{isDone ? <Check className="h-5 w-5" /> : <Target className="h-5 w-5" />}</span></div>
              <p className="mt-2 min-h-[38px] text-xs leading-relaxed text-[#766B91]">{ch.description}</p>
              <div className="mt-5 flex items-center justify-between text-xs font-semibold text-[#332653]"><span>{ch.progress} / {ch.target} {ch.unit}</span><span>{pct}%</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#F0ECF8]"><div className={`h-full rounded-full transition-all ${isDone ? 'bg-[#29B765]' : 'bg-gradient-to-r from-[#9B7BFF] to-[#E47BC0]'}`} style={{ width: `${pct}%` }} /></div>
              <div className="mt-4 flex gap-2"><button type="button" onClick={() => onToggleJoinChallenge(ch.id)} className={`flex-1 rounded-full py-2.5 text-xs font-bold transition-colors ${ch.joined ? 'bg-[#EAF8EF] text-[#187344] hover:bg-[#DDF3E5]' : 'bg-[#6B4EFF] text-white hover:bg-[#583DDB]'}`}>{ch.joined ? (isDone ? 'Challenge complete' : '✓ Joined') : 'Join challenge'}</button>{ch.joined && !isDone && <button type="button" onClick={() => onLogChallengeProgress(ch.id)} title="Log one completed activity" className="inline-flex items-center gap-1 rounded-full bg-[#241A43] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#3B2B69]"><Plus className="h-3.5 w-3.5" /> Check in</button>}</div>
            </article>;
          })}
        </div>
      </section>

      <section className="rounded-[26px] border border-[#EAE4F7] bg-[#FBFAFF] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-bold uppercase tracking-[.16em] text-[#8A75C6]">Your collection</p><h2 className="mt-1 font-display text-xl font-bold text-[#241A43]">Badges & milestones</h2></div><p className="text-xs text-[#766B91]">{unlockedBadges} of {badgeShelf.length} unlocked</p></div>
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2">{badgeShelf.map((badge) => <div key={badge.id} className={`min-w-[145px] flex-1 rounded-2xl border p-4 ${badge.unlocked ? 'border-[#E7DFFC] bg-white' : 'border-dashed border-[#DED6EE] bg-white/60 opacity-65'}`}><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${badge.accent}`}>{badge.unlocked ? <Award className="h-5 w-5" /> : <Zap className="h-5 w-5" />}</span><p className="mt-3 text-sm font-bold text-[#241A43]">{badge.title}</p><p className="mt-1 text-[10px] text-[#766B91]">{badge.unlocked ? 'Unlocked' : 'Locked'} · {badge.subtitle}</p></div>)}</div>
      </section>
      <p className="text-center text-[11px] text-[#9187A6]">Consistency over perfection · Take breaks whenever you need them.</p>
    </div>
  );
};
