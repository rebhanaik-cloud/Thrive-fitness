import React from 'react';
import { Trophy, Flame, Award, Check, Plus, Star, Zap } from 'lucide-react';
import { ChallengeItem } from '../../types/thrive';

interface ChallengesViewProps {
  challenges: ChallengeItem[];
  onToggleJoinChallenge: (challengeId: string) => void;
  onLogChallengeProgress: (challengeId: string) => void;
}

const BADGE_ACCENTS = [
  'bg-[#F3EEFF] text-[#6B4EFF]',
  'bg-[#E6F2FF] text-[#2589F5]',
  'bg-[#E8F8EE] text-[#18A558]',
  'bg-[#FFF1E3] text-[#F2741F]',
  'bg-[#FCE7F3] text-[#D9469F]',
  'bg-[#E0F2FE] text-[#0284C7]',
  'bg-[#FEF3C7] text-[#B45309]',
];

export const ChallengesView: React.FC<ChallengesViewProps> = ({
  challenges,
  onToggleJoinChallenge,
  onLogChallengeProgress,
}) => {
  const joinedCount = challenges.filter((c) => c.joined).length;
  const completedCount = challenges.filter((c) => c.progress >= c.target).length;
  const totalPoints =
    challenges.reduce((sum, c) => sum + c.progress * 50, 0) + completedCount * 200;
  const badgeShelf = challenges.map((challenge, index) => ({
    id: challenge.id,
    title: challenge.badgeLabel,
    subtitle: `Complete: ${challenge.title}`,
    unlocked: challenge.progress >= challenge.target && challenge.target > 0,
    accent: BADGE_ACCENTS[index % BADGE_ACCENTS.length],
  }));
  const unlockedBadges = badgeShelf.filter((badge) => badge.unlocked).length;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
            THRIVE Challenges
          </h1>
          <p className="text-sm text-[#6E648C]">
            Small student-life wins count: focus sessions, mood check-ins, movement, rest and campus kindness.
          </p>
        </div>
      </div>

      {/* Rewards & Streak Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
        <div className="thrive-kpi-peach rounded-[24px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#8C5221]">Active Challenges</p>
            <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">{joinedCount}</p>
            <p className="text-xs text-[#A36532] mt-0.5">{completedCount} completed</p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-[#FFDFC2] text-[#F2741F] flex items-center justify-center">
            <Flame className="w-5 h-5" />
          </span>
        </div>

        <div className="thrive-kpi-rose rounded-[24px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#8C3670]">Reward Points</p>
            <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">
              {totalPoints.toLocaleString()}
            </p>
            <p className="text-xs text-[#A14B84] mt-0.5">50 pts per activity · 200 bonus per completed challenge</p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-[#F8D0EA] text-[#D9469F] flex items-center justify-center">
            <Star className="w-5 h-5" />
          </span>
        </div>

        <div className="thrive-kpi-mint rounded-[24px] p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-[#2E6B47]">Badges Unlocked</p>
            <p className="font-display text-3xl font-bold text-[#1E1638] mt-1">
              {unlockedBadges}/{badgeShelf.length}
            </p>
            <p className="text-xs text-[#3C7F57] mt-0.5">{badgeShelf.find((badge) => !badge.unlocked)?.title || 'All badges earned!'}</p>
          </div>
          <span className="w-11 h-11 rounded-2xl bg-[#CBF0D8] text-[#18A558] flex items-center justify-center">
            <Award className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {challenges.map((ch) => {
          const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target)) * 100));
          const isDone = ch.progress >= ch.target;
          return (
            <div
              key={ch.id}
              className="thrive-card rounded-[26px] p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#6B4EFF]">{ch.badgeLabel}</p>
                    <h2 className="font-display text-lg font-bold text-[#1E1638] mt-0.5">
                      {ch.title}
                    </h2>
                  </div>
                  <span className="w-10 h-10 rounded-2xl bg-[#FFF1D6] text-[#D97706] flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" />
                  </span>
                </div>
                <p className="text-xs text-[#6E648C] mt-2 leading-relaxed">{ch.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#24194A] tabular-nums mb-1.5">
                  <span>
                    {ch.progress} / {ch.target} {ch.unit}
                  </span>
                  <span>{pct}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#EFEAFC] overflow-hidden mb-4">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isDone
                        ? 'bg-[#18A558]'
                        : 'bg-gradient-to-r from-[#8D6BFF] via-[#6B4EFF] to-[#EC7DC6]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleJoinChallenge(ch.id)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      ch.joined
                        ? 'bg-[#E8F8EE] text-[#166534] hover:bg-[#D5F3E0]'
                        : 'bg-[#6B4EFF] text-white hover:bg-[#5A3EE8]'
                    }`}
                  >
                    {ch.joined && <Check className="w-3.5 h-3.5" />}
                    {ch.joined ? (isDone ? 'Completed' : 'Joined') : 'Join Challenge'}
                  </button>

                  {ch.joined && !isDone && (
                    <button
                      type="button"
                      onClick={() => onLogChallengeProgress(ch.id)}
                      className="inline-flex items-center justify-center gap-1 px-3.5 py-2.5 rounded-full bg-[#24194A] text-white text-xs font-semibold hover:bg-[#352669] cursor-pointer whitespace-nowrap"
                      title="Log one completed activity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Log
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Badges Shelf */}
      <div className="thrive-card rounded-[26px] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-semibold text-[#1E1638]">
            Badges & Milestones
          </h2>
          <span className="text-xs text-[#6E648C]">Complete a challenge to unlock its badge</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {badgeShelf.map((badge) => (
            <div
              key={badge.id}
              className={`rounded-2xl p-4 border ${
                badge.unlocked
                  ? 'bg-white border-[#EAE4FA]'
                  : 'bg-[#F8F5FF]/70 border-dashed border-[#DCD2FA] opacity-70'
              }`}
            >
              <span
                className={`w-10 h-10 rounded-xl ${badge.accent} flex items-center justify-center mb-3`}
              >
                {badge.unlocked ? <Award className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
              </span>
              <p className="text-sm font-semibold text-[#1E1638]">{badge.title}</p>
              <p className="text-xs text-[#6E648C] mt-0.5">
                {badge.unlocked ? 'Unlocked' : 'Locked'} · {badge.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
