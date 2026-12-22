import React, { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { MotionConfig } from 'framer-motion';
import { Activity, ArrowRight, BookHeart, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { auth, googleProvider, testConnection } from './lib/firebase';
import {
  ActivityRecord,
  AiChatMessage,
  ChallengeItem,
  CommunityPost,
  CustomWorkout,
  MealEntry,
  NavModuleId,
  PlanItem,
  SleepLog,
  ThriveAppState,
  UserProfile,
} from './types/thrive';
import { createInitialAppState, createFreshUserAppState, DEFAULT_AVATAR_URL, getTodayDateKey } from './data/seedData';
import {
  initializeCloudAccount,
  loadCloudState,
  markAllNotificationsReadCloud,
  removeMeal,
  saveActivity,
  saveAiMessage,
  saveCustomWorkout,
  saveMeal,
  saveWeight,
  syncDailyMetrics,
  syncProfile,
  upsertChallenge,
  upsertCommunityPost,
  upsertHabit,
  upsertPlanItem,
  upsertSleepLog,
} from './services/thriveStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { DashboardView } from './components/dashboard/DashboardView';
import { RunMoveView } from './components/modules/RunMoveView';
import { ExerciseStudioView } from './components/modules/ExerciseStudioView';
import { NutritionView } from './components/modules/NutritionView';
import { AcademicBalanceView } from './components/modules/AcademicBalanceView';
import { FocusStudyView } from './components/modules/FocusStudyView';
import { AiCoachView } from './components/modules/AiCoachView';
import { ChallengesView } from './components/modules/ChallengesView';
import { AnalyticsView } from './components/modules/AnalyticsView';
import { CommunityView } from './components/modules/CommunityView';
import { ProfileView } from './components/modules/ProfileView';
import { OnboardingView } from './components/modules/OnboardingView';
import { PeriodTrackerView } from './components/modules/PeriodTrackerView';


function WelcomeAuthScreen({ onSignIn, notice }: { onSignIn: () => void; notice: string }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F8F5FF] px-5 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#DCCFFF]/60 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[28rem] w-[28rem] rounded-full bg-[#FAD7EC]/60 blur-3xl" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[34px] border border-white/80 bg-white/80 shadow-[0_30px_100px_rgba(63,42,110,.13)] backdrop-blur-xl lg:grid-cols-2">
        <section className="flex flex-col justify-between bg-gradient-to-br from-[#211744] via-[#49318A] to-[#8A55C7] p-8 text-white sm:p-11">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-2 text-xs font-semibold tracking-wide"><Sparkles className="h-4 w-4" /> YOUR WELLNESS COMPANION</div>
            <h1 className="mt-9 font-display text-4xl font-bold leading-tight sm:text-5xl">A better rhythm starts with <span className="text-[#F7B8DC]">you.</span></h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/75">Make space for your mind, studies and movement. Build healthy streaks, celebrate little wins and find your people.</p>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-2">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><Flame className="h-5 w-5 text-[#FFC78B]" /><p className="mt-2 text-[11px] font-semibold">Daily streaks</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><BookHeart className="h-5 w-5 text-[#F7B8DC]" /><p className="mt-2 text-[11px] font-semibold">Student balance</p></div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-3"><Activity className="h-5 w-5 text-[#B9F0D0]" /><p className="mt-2 text-[11px] font-semibold">Wellness goals</p></div>
          </div>
        </section>
        <section className="flex flex-col justify-center p-8 sm:p-11">
          <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0EAFF] text-[#6B4EFF]"><Activity className="h-6 w-6" /></div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#9279D6]">Welcome to THRIVE</p>
          <h2 className="mt-2 font-display text-3xl font-bold text-[#241A43]">Start your journey</h2>
          <p className="mt-3 text-sm leading-6 text-[#766B91]">Create an account or sign in to access your personal wellness space. Your dashboard stays private until you sign in.</p>
          <button type="button" onClick={onSignIn} className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#6B4EFF] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#6B4EFF]/20 transition hover:-translate-y-0.5 hover:bg-[#583DDB]">Create account with Google <ArrowRight className="h-4 w-4" /></button>
          <button type="button" onClick={onSignIn} className="mt-3 w-full rounded-full border border-[#E5DDF7] bg-white px-5 py-3 text-sm font-semibold text-[#4B3B70] transition hover:bg-[#F8F5FF]">Already have an account? Sign in</button>
          <div className="mt-6 flex items-start gap-2 rounded-2xl bg-[#F7F4FF] p-3.5 text-xs leading-relaxed text-[#766B91]"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6B4EFF]" /> Your personal progress and profile are shown after authentication.</div>
          {notice && <p role="alert" className="mt-4 rounded-xl bg-[#FEF3F2] p-3 text-xs text-[#B42318]">{notice}</p>}
          <p className="mt-8 text-center text-[11px] text-[#A096B5]">Small steps. Real progress. Your pace.</p>
        </section>
      </div>
    </main>
  );
}

function ThriveShell() {
  const [activeModule, setActiveModule] = useState<NavModuleId>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [accountLoading, setAccountLoading] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string>('');
  const [state, setState] = useState<ThriveAppState>(() => createInitialAppState());

  // Always read latest snapshot inside handlers without triggering Firestore writes inside setState updaters
  const stateRef = useRef<ThriveAppState>(state);
  stateRef.current = state;

  const showNotice = useCallback((message: string) => {
    setSyncNotice(message);
    window.setTimeout(() => {
      setSyncNotice((prev) => (prev === message ? '' : prev));
    }, 5000);
  }, []);

  const persistTask = useCallback(
    (promise: Promise<unknown>, fallbackMessage: string) => {
      void promise.catch((err) => {
        console.error(fallbackMessage, err);
        showNotice(fallbackMessage);
      });
    },
    [showNotice],
  );

  // Validate Firestore connectivity once on startup
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener with graceful Demo Mode when signed out
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        setAccountLoading(false);
        setNeedsOnboarding(false);
        return;
      }
      setAccountLoading(true);
      const userFallback = {
        displayName: user.displayName || 'Thrive Member',
        email: user.email || '',
        photoUrl: user.photoURL || DEFAULT_AVATAR_URL,
      };
      // Clear the previous session immediately; never render another account's data while loading.
      setState(createFreshUserAppState({
        uid: user.uid,
        displayName: userFallback.displayName,
        firstName: userFallback.displayName.split(' ')[0] || 'Member',
        email: userFallback.email,
        photoUrl: userFallback.photoUrl,
      }));
      setNeedsOnboarding(false);
      try {
        const existing = await loadCloudState(user.uid, userFallback);
        if (existing) {
          // Add newly released student challenges to existing accounts without resetting progress.
          const challengeCatalog = createInitialAppState().challenges;
          const existingChallengeIds = new Set(existing.challenges.map((challenge) => challenge.id));
          const newlyAddedChallenges = challengeCatalog.filter((challenge) => !existingChallengeIds.has(challenge.id));
          const mergedState = {
            ...existing,
            challenges: [...existing.challenges, ...newlyAddedChallenges],
          };
          setState(mergedState);
          setNeedsOnboarding(existing.profile.onboardingCompleted === false);
          if (newlyAddedChallenges.length > 0) {
            await Promise.all(newlyAddedChallenges.map((challenge) => upsertChallenge(user.uid, challenge)));
          }
          setAccountLoading(false);
        } else {
          const fresh = createFreshUserAppState({
            uid: user.uid,
            displayName: userFallback.displayName,
            firstName: userFallback.displayName.split(' ')[0] || 'Member',
            email: userFallback.email,
            photoUrl: userFallback.photoUrl,
          });
          setState(fresh);
          setNeedsOnboarding(true);
          await initializeCloudAccount(fresh);
          setAccountLoading(false);
        }
      } catch (err) {
        console.error('Could not load cloud profile:', err);
        showNotice('Could not load your saved cloud data. Please refresh and try again.');
        setAccountLoading(false);
      }
    });
    return unsub;
  }, [showNotice]);

  const handleSignIn = useCallback(async () => {
    try {
      // Popup sign-in avoids redirect sessionStorage state loss in partitioned browsers.
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const authError = err as { code?: string; message?: string };
      const code = authError?.code || 'unknown';
      console.error('Google Sign-In failed:', { code, message: authError?.message, error: err });

      const messages: Record<string, string> = {
        'auth/unauthorized-domain': 'localhost is not authorized in Firebase. Add localhost under Authentication → Settings → Authorized domains.',
        'auth/operation-not-allowed': 'Google sign-in is disabled. Enable Google under Firebase Authentication → Sign-in method.',
        'auth/popup-blocked': 'Your browser blocked the Google sign-in popup. Allow popups for localhost and try again.',
        'auth/popup-closed-by-user': 'The Google sign-in window was closed before sign-in finished. Try again.',
        'auth/cancelled-popup-request': 'A Google sign-in request is already open. Finish it or try again.',
        'auth/network-request-failed': 'Could not reach Firebase. Check your internet connection and retry.',
        'auth/invalid-api-key': 'Firebase rejected the API key in firebase-applet-config.json.',
      };
      showNotice(messages[code] || `Google sign-in failed (${code}). Check the browser console for details.`);
    }
  }, [showNotice]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign-out failed:', err);
      showNotice('Could not sign out cleanly. Please refresh.');
    }
  }, [showNotice]);

  const handleTogglePlanItem = (id: string) => {
    const current = stateRef.current.planItems.find((item) => item.id === id);
    if (!current) return;
    const updatedItem: PlanItem = { ...current, completed: !current.completed };
    setState((prev) => ({
      ...prev,
      planItems: prev.planItems.map((item) => (item.id === id ? updatedItem : item)),
    }));
    if (authUser) {
      persistTask(upsertPlanItem(authUser.uid, updatedItem), 'Could not save plan update.');
    }
  };

  const handleAddPlanItem = (
    title: string,
    category: PlanItem['category'],
    durationOrTarget: string,
  ) => {
    const item: PlanItem = {
      id: `plan-${Date.now()}`,
      title,
      category,
      scheduledTime: 'Flexible',
      durationOrTarget,
      completed: false,
      sortOrder: stateRef.current.planItems.length + 1,
    };
    setState((prev) => ({ ...prev, planItems: [...prev.planItems, item] }));
    if (authUser) {
      persistTask(upsertPlanItem(authUser.uid, item), 'Could not save new plan item.');
    }
  };

  const handleQuickIncrement = (metric: 'calories' | 'steps' | 'active' | 'water') => {
    const m = { ...stateRef.current.metrics };
    if (metric === 'calories') m.caloriesKcal += 25;
    if (metric === 'steps') m.steps += 250;
    if (metric === 'active') m.activeMinutes += 5;
    if (metric === 'water') m.waterLiters = Number((m.waterLiters + 0.25).toFixed(2));
    setState((prev) => ({ ...prev, metrics: m }));
    if (authUser) {
      persistTask(syncDailyMetrics(authUser.uid, m), 'Could not sync daily metrics.');
    }
  };

  const handleLogWeight = (weightKg: number) => {
    const todayKey = getTodayDateKey();
    const entry = { id: `w-${todayKey}`, label: 'Today', dateKey: todayKey, weightKg };
    const nextProfile: UserProfile = {
      ...stateRef.current.profile,
      weightKg,
      dailyNutritionCalorieGoal: Math.max(800, Math.min(8000, Math.round((weightKg * 30) / 50) * 50)),
    };
    setState((prev) => {
      const others = prev.weightEntries.filter((w) => w.dateKey !== todayKey);
      return {
        ...prev,
        profile: nextProfile,
        weightEntries: [...others, entry],
      };
    });
    if (authUser) {
      persistTask(saveWeight(authUser.uid, entry), 'Could not save weight log.');
      persistTask(syncProfile(authUser.uid, nextProfile), 'Could not update profile weight.');
    }
  };

  const handleSaveActivity = (record: ActivityRecord) => {
    const prevState = stateRef.current;
    const nextSessions = prevState.metrics.weeklySessionsDone + 1;
    const nextMetrics = {
      ...prevState.metrics,
      caloriesKcal: prevState.metrics.caloriesKcal + record.caloriesKcal,
      steps: prevState.metrics.steps + record.steps,
      activeMinutes: prevState.metrics.activeMinutes + Math.round(record.durationSec / 60),
      weeklySessionsDone: nextSessions,
      weeklyGoalPct: Math.min(
        100,
        Math.round((nextSessions / prevState.profile.weeklySessionGoal) * 100),
      ),
    };
    setState((prev) => ({
      ...prev,
      metrics: nextMetrics,
      activities: [record, ...prev.activities],
    }));
    if (authUser) {
      persistTask(saveActivity(authUser.uid, record), 'Could not save activity session.');
      persistTask(syncDailyMetrics(authUser.uid, nextMetrics), 'Could not update daily totals.');
    }
  };

  const handleCompleteWorkout = (name: string, durationSec: number, calories: number) => {
    handleSaveActivity({
      id: `wk-${Date.now()}`,
      type: 'running',
      title: `Studio: ${name}`,
      dateKey: getTodayDateKey(),
      durationSec,
      distanceKm: 0,
      avgPaceSecPerKm: 0,
      caloriesKcal: calories,
      steps: 0,
      route: [],
    });
  };

  const handleSaveCustomWorkout = (name: string, exerciseIds: string[]) => {
    const workout: CustomWorkout = {
      id: `cw-${Date.now()}`,
      name,
      exerciseIds,
      createdAt: getTodayDateKey(),
    };
    setState((prev) => ({
      ...prev,
      customWorkouts: [workout, ...prev.customWorkouts],
    }));
    if (authUser) {
      persistTask(saveCustomWorkout(authUser.uid, workout), 'Could not save custom workout.');
    }
  };

  const handleAddMeal = (meal: MealEntry) => {
    setState((prev) => ({ ...prev, meals: [meal, ...prev.meals] }));
    if (authUser) {
      persistTask(saveMeal(authUser.uid, meal), 'Could not save meal entry.');
    }
  };

  const handleDeleteMeal = (id: string) => {
    setState((prev) => ({ ...prev, meals: prev.meals.filter((m) => m.id !== id) }));
    if (authUser) {
      persistTask(removeMeal(authUser.uid, id), 'Could not remove meal entry.');
    }
  };

  const handleAddWater = (deltaLiters: number) => {
    const m = {
      ...stateRef.current.metrics,
      waterLiters: Number((stateRef.current.metrics.waterLiters + deltaLiters).toFixed(2)),
    };
    setState((prev) => ({ ...prev, metrics: m }));
    if (authUser) {
      persistTask(syncDailyMetrics(authUser.uid, m), 'Could not sync water intake.');
    }
  };

  const handleAddAiMessage = (msg: AiChatMessage) => {
    setState((prev) => ({ ...prev, aiMessages: [...prev.aiMessages, msg] }));
    if (authUser) {
      persistTask(saveAiMessage(authUser.uid, msg), 'Could not save AI message.');
    }
  };

  const handleToggleDataPermission = () => {
    const profile: UserProfile = {
      ...stateRef.current.profile,
      aiDataPermission: !stateRef.current.profile.aiDataPermission,
    };
    setState((prev) => ({ ...prev, profile }));
    if (authUser) {
      persistTask(syncProfile(authUser.uid, profile), 'Could not save privacy setting.');
    }
  };

  const handleToggleHabit = (id: string) => {
    const current = stateRef.current.habits.find((h) => h.id === id);
    if (!current) return;
    const nextDone = !current.completedToday;
    const updated = {
      ...current,
      completedToday: nextDone,
      streakDays: nextDone ? current.streakDays + 1 : Math.max(0, current.streakDays - 1),
    };
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? updated : h)),
    }));
    if (authUser) {
      persistTask(upsertHabit(authUser.uid, updated), 'Could not save habit update.');
    }
  };

  const handleAddHabit = (title: string, target: string) => {
    const newHabit = {
      id: `hab-${Date.now()}`,
      title,
      target,
      streakDays: 0,
      completedToday: false,
      category: 'custom' as const,
    };
    setState((prev) => ({ ...prev, habits: [...prev.habits, newHabit] }));
    if (authUser) {
      persistTask(upsertHabit(authUser.uid, newHabit), 'Could not save new habit.');
    }
  };

  const handleLogSleep = (hours: number, quality: SleepLog['quality']) => {
    const todayKey = getTodayDateKey();
    const log: SleepLog = {
      id: todayKey,
      dateKey: todayKey,
      label: 'Today',
      hours,
      quality,
    };
    setState((prev) => ({
      ...prev,
      sleepLogs: [
        ...prev.sleepLogs.slice(-6).filter((l) => l.dateKey !== todayKey),
        log,
      ],
    }));
    if (authUser) {
      persistTask(upsertSleepLog(authUser.uid, log), 'Could not save sleep log.');
    }
  };

  const handleSaveProfile = async (updated: UserProfile) => {
    try {
      if (authUser) {
        // Do not leave onboarding until Firestore confirms this user's profile was saved.
        await syncProfile(authUser.uid, updated);
      }
      setState((prev) => ({ ...prev, profile: updated }));
      if (updated.onboardingCompleted) setNeedsOnboarding(false);
    } catch (err) {
      console.error('Could not save profile changes:', err);
      showNotice('Could not save profile changes. Check that the latest Firestore rules are published, then try again.');
      throw err;
    }
  };

  const handleToggleJoinChallenge = (challengeId: string) => {
    const current = stateRef.current.challenges.find((c) => c.id === challengeId);
    if (!current) return;
    const updated: ChallengeItem = { ...current, joined: !current.joined };
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === challengeId ? updated : c)),
    }));
    if (authUser) {
      persistTask(upsertChallenge(authUser.uid, updated), 'Could not save challenge status.');
    }
  };

  const handleLogChallengeProgress = (challengeId: string) => {
    const current = stateRef.current.challenges.find((c) => c.id === challengeId);
    if (!current) return;
    const updated: ChallengeItem = {
      ...current,
      progress: Math.min(current.target, current.progress + 1),
    };
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === challengeId ? updated : c)),
    }));
    if (authUser) {
      persistTask(upsertChallenge(authUser.uid, updated), 'Could not save challenge progress.');
    }
  };

  const handleToggleLike = (postId: string) => {
    const current = stateRef.current.communityPosts.find((p) => p.id === postId);
    if (!current) return;
    const updated: CommunityPost = {
      ...current,
      likedByMe: !current.likedByMe,
      likes: current.likedByMe ? Math.max(0, current.likes - 1) : current.likes + 1,
    };
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => (p.id === postId ? updated : p)),
    }));
    if (authUser) {
      persistTask(upsertCommunityPost(authUser.uid, updated), 'Could not save post like.');
    }
  };

  const handleAddPost = (caption: string, metricSummary: string) => {
    const profile = stateRef.current.profile;
    const post: CommunityPost = {
      id: `post-${Date.now()}`,
      authorName: profile.displayName,
      authorAvatar: profile.photoUrl,
      timeAgo: 'Just now',
      caption,
      metricSummary,
      likes: 0,
      likedByMe: false,
      comments: [],
    };
    setState((prev) => ({
      ...prev,
      communityPosts: [post, ...prev.communityPosts],
    }));
    if (authUser) {
      persistTask(upsertCommunityPost(authUser.uid, post), 'Could not save community post.');
    }
  };

  const handleMarkAllRead = () => {
    const snapshot = stateRef.current.notifications;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    if (authUser && snapshot.length) {
      persistTask(
        markAllNotificationsReadCloud(authUser.uid, snapshot),
        'Could not update notification status.',
      );
    }
  };

  if (!authReady || (authUser && accountLoading)) {
    return <div className="flex min-h-screen items-center justify-center bg-[#F8F5FF]"><div className="text-center"><div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E7DFFC] border-t-[#6B4EFF]" /><p className="mt-4 text-sm font-medium text-[#766B91]">Getting your THRIVE space ready...</p></div></div>;
  }

  if (!authUser) {
    return <WelcomeAuthScreen onSignIn={handleSignIn} notice={syncNotice} />;
  }

  if (authUser && needsOnboarding) {
    return <OnboardingView profile={state.profile} onComplete={handleSaveProfile} onSignOut={handleSignOut} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex">
        <Sidebar
          activeModule={activeModule}
          onSelect={setActiveModule}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          gender={state.profile.gender}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <TopHeader
            profile={state.profile}
            isSignedIn={Boolean(authUser)}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onNavigate={setActiveModule}
            notifications={state.notifications}
            onMarkAllRead={handleMarkAllRead}
          />

          {syncNotice && (
            <div className="px-4 sm:px-7 pt-3 max-w-[1400px] w-full mx-auto">
              <div className="rounded-2xl bg-[#FEF3F2] border border-[#FECDCA] px-4 py-2.5 text-xs font-medium text-[#B42318]">
                {syncNotice}
              </div>
            </div>
          )}

          <main className="flex-1 px-4 sm:px-7 pt-5 max-w-[1400px] w-full mx-auto">
            {activeModule === 'dashboard' && (
              <DashboardView
                state={state}
                isDemoMode={!authUser}
                onNavigate={setActiveModule}
                onTogglePlanItem={handleTogglePlanItem}
                onAddPlanItem={handleAddPlanItem}
                onQuickIncrement={handleQuickIncrement}
                onLogWeight={handleLogWeight}
              />
            )}

            {activeModule === 'run-move' && (
              <RunMoveView
                activities={state.activities}
                activityDays={state.activityDays}
                onSaveActivity={handleSaveActivity}
              />
            )}

            {activeModule === 'exercise-studio' && (
              <ExerciseStudioView
                customWorkouts={state.customWorkouts}
                onCompleteWorkout={handleCompleteWorkout}
                onSaveCustomWorkout={handleSaveCustomWorkout}
              />
            )}

            {activeModule === 'nutrition' && (
              <NutritionView
                profile={state.profile}
                meals={state.meals}
                waterLiters={state.metrics.waterLiters}
                habits={state.habits}
                sleepLogs={state.sleepLogs}
                onAddMeal={handleAddMeal}
                onDeleteMeal={handleDeleteMeal}
                onAddWater={handleAddWater}
                onToggleHabit={handleToggleHabit}
                onAddHabit={handleAddHabit}
                onLogSleep={handleLogSleep}
              />
            )}

            {activeModule === 'academic-balance' && <AcademicBalanceView />}

            {activeModule === 'focus-study' && <FocusStudyView />}

            {activeModule === 'period-tracker' && state.profile.gender === 'female' && (
              <PeriodTrackerView profile={state.profile} />
            )}

            {activeModule === 'ai-coach' && (
              <AiCoachView
                state={state}
                onAddAiMessage={handleAddAiMessage}
                onToggleDataPermission={handleToggleDataPermission}
              />
            )}

            {activeModule === 'challenges' && (
              <>
                <ChallengesView
                  challenges={state.challenges}
                  onToggleJoinChallenge={handleToggleJoinChallenge}
                  onLogChallengeProgress={handleLogChallengeProgress}
                />
                <div className="mt-8">
                  <CommunityView
                    posts={state.communityPosts}
                    challenges={state.challenges}
                    authorName={state.profile.displayName}
                    onToggleLike={handleToggleLike}
                    onAddPost={handleAddPost}
                    onToggleJoinChallenge={handleToggleJoinChallenge}
                  />
                </div>
              </>
            )}

            {activeModule === 'analytics' && <AnalyticsView state={state} />}

            {activeModule === 'profile' && (
              <ProfileView
                profile={state.profile}
                isSignedIn={Boolean(authUser)}
                onSignIn={handleSignIn}
                onSignOut={handleSignOut}
                onSaveProfile={handleSaveProfile}
                onResetDemo={() => setState(createInitialAppState())}
              />
            )}
          </main>
        </div>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThriveShell />
    </ErrorBoundary>
  );
}
