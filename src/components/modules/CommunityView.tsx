import React, { useState } from 'react';
import { Heart, MessageSquare, Trophy, Send, Check, Users, BookOpen, Footprints, HandHeart, Sparkles, Plus } from 'lucide-react';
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

export const CommunityView: React.FC<CommunityViewProps> = ({ posts, challenges, authorName, onToggleLike, onAddPost, onToggleJoinChallenge }) => {
  const [caption, setCaption] = useState('');
  const [metric, setMetric] = useState('');
  const [showComposer, setShowComposer] = useState(false);

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    onAddPost(caption.trim(), metric.trim() || 'A little win today');
    setCaption('');
    setMetric('');
    setShowComposer(false);
  };

  return <section className="mt-8 space-y-5 border-t border-[#EAE4F7] pt-8">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><span className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEAF4] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C34C91]"><Users className="h-3 w-3" /> Campus social</span><h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#241A43]">Your people. Your progress.</h2><p className="mt-1 text-sm text-[#766B91]">A feel-good feed for little wins, encouragement and finding your circle.</p></div><button type="button" onClick={() => setShowComposer((v) => !v)} className="inline-flex items-center gap-2 rounded-full bg-[#6B4EFF] px-5 py-3 text-xs font-bold text-white shadow-md shadow-[#6B4EFF]/20 hover:bg-[#583DDB]"><Plus className="h-4 w-4" /> Share a moment</button></div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-7 space-y-4">
        {showComposer && <form onSubmit={handlePost} className="rounded-[25px] border border-[#E8DFFC] bg-white p-5 shadow-sm space-y-3"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0EAFF] text-[#6B4EFF]"><Sparkles className="h-5 w-5" /></div><div><p className="text-sm font-bold text-[#241A43]">Share your little win</p><p className="text-[11px] text-[#887DA1]">Your progress might inspire someone else.</p></div></div><textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="What went well today? A study sprint, a walk, a kind moment..." rows={3} maxLength={500} className="w-full resize-none rounded-2xl border border-[#EAE4F7] bg-[#FBFAFF] p-3 text-sm text-[#332653] outline-none focus:border-[#A58BFF]" /><input type="text" value={metric} onChange={(e) => setMetric(e.target.value)} placeholder="Add a tag (e.g. 25 min focus, evening walk)" maxLength={80} className="w-full rounded-xl border border-[#EAE4F7] bg-[#FBFAFF] px-3 py-2.5 text-xs outline-none focus:border-[#A58BFF]" /><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowComposer(false)} className="rounded-full px-4 py-2 text-xs font-semibold text-[#766B91] hover:bg-[#F5F1FC]">Cancel</button><button type="submit" disabled={!caption.trim()} className="inline-flex items-center gap-2 rounded-full bg-[#6B4EFF] px-5 py-2.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"><Send className="h-3.5 w-3.5" /> Publish</button></div></form>}
        {posts.length === 0 && <div className="rounded-[25px] border border-dashed border-[#DCD2F0] bg-white p-8 text-center"><MessageSquare className="mx-auto h-8 w-8 text-[#A995D8]" /><h3 className="mt-3 font-display text-lg font-bold text-[#241A43]">The feed starts with you</h3><p className="mt-1 text-xs text-[#887DA1]">Share a small win, celebrate a classmate or post a moment worth remembering.</p><button type="button" onClick={() => setShowComposer(true)} className="mt-4 rounded-full bg-[#6B4EFF] px-5 py-2.5 text-xs font-bold text-white">Create first post</button></div>}
        {posts.map((post) => <article key={post.id} className="overflow-hidden rounded-[25px] border border-[#EAE4F7] bg-white shadow-[0_8px_28px_rgba(48,31,90,.045)]"><div className="flex items-center gap-3 p-5 pb-3"><img src={post.authorAvatar || DEFAULT_AVATAR_URL} alt={post.authorName} referrerPolicy="no-referrer" className="h-11 w-11 rounded-full border-2 border-[#F0EAFE] object-cover" /><div className="min-w-0 flex-1"><p className="text-sm font-bold text-[#241A43]">{post.authorName}</p><p className="text-[11px] text-[#9187A6]">{post.timeAgo}</p></div><span className="rounded-full bg-[#F2EEFF] px-3 py-1 text-[10px] font-semibold text-[#7559C8]">{post.metricSummary}</span></div><p className="px-5 pb-4 text-sm leading-relaxed text-[#43385E]">{post.caption}</p><div className="flex items-center gap-5 border-t border-[#F1EDF8] px-5 py-3"><button type="button" onClick={() => onToggleLike(post.id)} className={`inline-flex items-center gap-2 text-xs font-semibold ${post.likedByMe ? 'text-[#D9469F]' : 'text-[#807596] hover:text-[#D9469F]'}`}><Heart className={`h-4 w-4 ${post.likedByMe ? 'fill-current' : ''}`} /> {post.likes} cheers</button><span className="inline-flex items-center gap-2 text-xs text-[#807596]"><MessageSquare className="h-4 w-4" /> {post.comments.length} comments</span><span className="ml-auto inline-flex items-center gap-1 text-[10px] font-medium text-[#A296B9]"><Heart className="h-3 w-3" /> Good vibes only</span></div></article>)}
      </div>
      <aside className="lg:col-span-5 rounded-[25px] border border-[#EAE4F7] bg-[#FBFAFF] p-5 space-y-4"><div><div className="flex items-center gap-2"><Users className="h-5 w-5 text-[#795BE0]" /><h3 className="font-display text-lg font-bold text-[#241A43]">Find your people</h3></div><p className="mt-1 text-xs text-[#887DA1]">Join a circle built around something you enjoy.</p></div>{STUDENT_CIRCLES.map((circle) => { const challenge = challenges.find((item) => item.id === circle.challengeId); if (!challenge) return null; const CircleIcon = circle.Icon; return <div key={circle.challengeId} className="rounded-2xl border border-[#EAE4F7] bg-white p-4"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0EAFF] text-[#795BE0]"><CircleIcon className="h-5 w-5" /></span><div><p className="text-sm font-bold text-[#241A43]">{circle.title}</p><p className="text-[10px] text-[#988DAE]">{circle.members}</p></div></div><p className="mt-3 text-xs leading-relaxed text-[#766B91]">{circle.detail}</p><button type="button" onClick={() => onToggleJoinChallenge(challenge.id)} className={`mt-3 w-full rounded-full py-2.5 text-xs font-bold ${challenge.joined ? 'bg-[#EAF8EF] text-[#187344]' : 'bg-[#F0EAFF] text-[#6848D8] hover:bg-[#E6DEFF]'}`}>{challenge.joined ? <><Check className="mr-1 inline h-3.5 w-3.5" /> Joined · Leave</> : 'Join circle'}</button></div>; })}<div className="rounded-2xl bg-gradient-to-r from-[#FCEAF4] to-[#F0EAFF] p-4"><div className="flex items-center gap-2 text-[#C34C91]"><Heart className="h-4 w-4" /><p className="text-xs font-bold">The THRIVE vibe</p></div><p className="mt-1 text-xs leading-relaxed text-[#6F5B80]">Cheer each other on. No comparison, no pressure. Share only what feels comfortable and keep private health details to yourself.</p></div></aside>
    </div>
  </section>;
};
