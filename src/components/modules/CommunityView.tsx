import React, { useState } from 'react';
import { Heart, MessageSquare, Trophy, Send, Check, Users, BookOpen, Footprints, HandHeart } from 'lucide-react';
import { ChallengeItem, CommunityPost } from '../../types/thrive';
import { DEFAULT_AVATAR_URL } from '../../data/seedData';

interface CommunityViewProps {
  posts: CommunityPost[];
  challenges: ChallengeItem[];
  authorName: string;
  onToggleLike: (postId: string) => void;
  onAddPost: (caption: string, metricSummary: string) => void;
  onToggleJoinChallenge: (challengeId: string) => void;
}

const STUDENT_CIRCLES = [
  { challengeId: 'ch-focus-sprint', title: 'Study & Focus Buddies', detail: 'Quiet co-study sessions, focus sprints and gentle accountability.', members: 'Study together', Icon: BookOpen },
  { challengeId: 'ch-move-break', title: 'Campus Move Club', detail: 'Walk between classes, stretch and make movement social.', members: 'Move together', Icon: Footprints },
  { challengeId: 'ch-kindness-chain', title: 'Good Energy Circle', detail: 'Share notes, encourage classmates and celebrate small wins.', members: 'Support each other', Icon: HandHeart },
];

export const CommunityView: React.FC<CommunityViewProps> = ({
  posts,
  challenges,
  authorName,
  onToggleLike,
  onAddPost,
  onToggleJoinChallenge,
}) => {
  const [caption, setCaption] = useState('');
  const [metric, setMetric] = useState('');

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    onAddPost(caption.trim(), metric.trim() || 'Workout completed');
    setCaption('');
    setMetric('');
  };

  return (
    <div className="space-y-5 pb-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1E1638]">
          THRIVE Community & Challenges
        </h1>
        <p className="text-sm text-[#6E648C]">
          A supportive student space for study wins, healthy habits, encouragement and real-life campus connections.
        </p>
      </div>

      {/* Challenges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {challenges.map((ch) => {
          const pct = Math.min(100, Math.round((ch.progress / Math.max(1, ch.target)) * 100));
          return (
            <div key={ch.id} className="thrive-card rounded-[26px] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#1E1638]">{ch.title}</h2>
                  <Trophy className="w-5 h-5 text-[#D97706] shrink-0" />
                </div>
                <p className="text-xs text-[#6E648C] mt-1.5 leading-relaxed">{ch.description}</p>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#24194A] tabular-nums mb-1.5">
                  <span>
                    {ch.progress} / {ch.target} {ch.unit}
                  </span>
                  <span>{ch.badgeLabel}</span>
                </div>
                <div className="h-2 rounded-full bg-[#EFEAFC] overflow-hidden mb-3">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8D6BFF] to-[#6B4EFF]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => onToggleJoinChallenge(ch.id)}
                  className={`w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    ch.joined
                      ? 'bg-[#E8F8EE] text-[#166534]'
                      : 'bg-[#6B4EFF] text-white hover:bg-[#5A3EE8]'
                  }`}
                >
                  {ch.joined && <Check className="w-3.5 h-3.5" />}
                  {ch.joined ? 'Joined' : 'Join Challenge'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Community Feed & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-4">
          <form onSubmit={handlePost} className="thrive-card rounded-[26px] p-4 space-y-2.5">
            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder={`Share a study win, wellness moment or something kind a classmate did...`}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5FF] border border-[#E5DCFA] text-sm focus:outline-none focus:ring-2 focus:ring-[#6B4EFF]/30"
            />
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={metric}
                onChange={(e) => setMetric(e.target.value)}
                placeholder="Optional context (e.g., 45-min focus sprint)"
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#F8F5FF] border border-[#E5DCFA] text-xs"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#6B4EFF] text-white text-xs font-semibold hover:bg-[#5A3EE8] cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Post
              </button>
            </div>
          </form>

          {posts.map((post) => (
            <div key={post.id} className="thrive-card rounded-[26px] p-5 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src={post.authorAvatar || DEFAULT_AVATAR_URL}
                  alt={post.authorName}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#E5DCFA]"
                />
                <div>
                  <p className="text-sm font-semibold text-[#1E1638]">{post.authorName}</p>
                  <p className="text-xs text-[#7C729B]">
                    {post.timeAgo} · {post.metricSummary}
                  </p>
                </div>
              </div>
              <p className="text-sm text-[#392E57] leading-relaxed">{post.caption}</p>
              <div className="flex items-center gap-5 pt-2 border-t border-[#F2EDFC] text-xs">
                <button
                  type="button"
                  onClick={() => onToggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 font-medium cursor-pointer ${
                    post.likedByMe ? 'text-[#D9469F]' : 'text-[#6E648C] hover:text-[#D9469F]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-[#D9469F]' : ''}`} />
                  <span className="tabular-nums">{post.likes}</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-[#6E648C]">
                  <MessageSquare className="w-4 h-4" />
                  <span className="tabular-nums">{post.comments.length}</span>
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Student circles */}
        <div className="lg:col-span-5 thrive-card rounded-[26px] p-5 h-fit space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-5 h-5 text-[#6B4EFF]" />
              <h2 className="font-display text-lg font-semibold text-[#1E1638]">Find your student circle</h2>
            </div>
            <p className="text-xs text-[#7C729B]">Join around a shared habit — no rankings or pressure.</p>
          </div>
          {STUDENT_CIRCLES.map((circle) => {
            const challenge = challenges.find((item) => item.id === circle.challengeId);
            if (!challenge) return null;
            const CircleIcon = circle.Icon;
            return (
              <div key={circle.challengeId} className="rounded-2xl border border-[#EAE4FA] bg-[#FAF8FF] p-4">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-9 h-9 rounded-xl bg-white text-[#6B4EFF] flex items-center justify-center"><CircleIcon className="w-4 h-4" /></span>
                  <div>
                    <p className="text-sm font-semibold text-[#1E1638]">{circle.title}</p>
                    <p className="text-[11px] text-[#7C729B]">{circle.members}</p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#6E648C] mb-3">{circle.detail}</p>
                <button type="button" onClick={() => onToggleJoinChallenge(challenge.id)} className={`w-full py-2 rounded-full text-xs font-semibold cursor-pointer ${challenge.joined ? 'bg-[#E8F8EE] text-[#166534]' : 'bg-[#6B4EFF] text-white hover:bg-[#5A3EE8]'}`}>
                  {challenge.joined ? 'Joined · Leave circle' : 'Join this circle'}
                </button>
              </div>
            );
          })}
          <div className="rounded-2xl bg-[#F2EEFF] p-4">
            <div className="flex items-center gap-2 mb-1"><Heart className="w-4 h-4 text-[#D9469F]" /><p className="text-xs font-semibold text-[#392E57]">Community promise</p></div>
            <p className="text-xs leading-relaxed text-[#6E648C]">Celebrate effort, not comparison. Share only what you are comfortable sharing, and keep personal or health details private.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
