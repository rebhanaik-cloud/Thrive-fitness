import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
  type QuerySnapshot,
  type DocumentData,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ActivityRecord,
  ActivityType,
  AiChatMessage,
  ChallengeItem,
  CommunityPost,
  CustomWorkout,
  DailyMetrics,
  HabitItem,
  MealEntry,
  NotificationItem,
  PlanItem,
  SleepLog,
  ThriveAppState,
  UserProfile,
  WeightEntry,
} from '../types/thrive';
import { createInitialAppState, getTodayDateKey } from '../data/seedData';

const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
const ALLOWED_ACTIVITIES: ActivityType[] = ['running', 'walking', 'cycling'];

function safeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 120);
  if (!ID_PATTERN.test(cleaned)) {
    return `id-${Date.now()}`;
  }
  return cleaned;
}

function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function str(v: string, max: number): string {
  return String(v || '').trim().slice(0, max);
}

function strArray(arr: string[] | undefined, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => str(s, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function safePreferredActivities(arr: ActivityType[] | undefined): ActivityType[] {
  if (!Array.isArray(arr)) return ['running', 'walking', 'cycling'];
  const filtered = Array.from(
    new Set(arr.filter((a): a is ActivityType => ALLOWED_ACTIVITIES.includes(a))),
  ).slice(0, 3);
  return filtered.length ? filtered : ['running'];
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof (ts as { seconds?: unknown }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return 0;
}

export async function loadCloudState(
  uid: string,
  authUser: { displayName: string; email: string; photoUrl: string },
): Promise<ThriveAppState | null> {
  const ownerId = safeId(uid);
  const path = `users/${ownerId}`;
  try {
    const profileSnap = await getDoc(doc(db, 'users', ownerId));
    if (!profileSnap.exists()) return null;

    const p = profileSnap.data();
    const todayKey = getTodayDateKey();
    const base = createInitialAppState({
      uid: ownerId,
      displayName: String(p.displayName || authUser.displayName || 'Thrive Member'),
      firstName: String(p.firstName || authUser.displayName?.split(' ')[0] || 'Member'),
      email: String(p.email || authUser.email || ''),
      photoUrl: String(p.photoUrl || authUser.photoUrl || ''),
    });

    const [
      dailySnap,
      planSnap,
      actSnap,
      customWorkoutSnap,
      mealSnap,
      habitSnap,
      sleepSnap,
      weightSnap,
      aiSnap,
      challengeSnap,
      postSnap,
      notifSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'users', ownerId, 'dailyLogs', todayKey)).catch((e) => {
        console.error('Could not load daily metrics; continuing with empty metrics.', e);
        return null;
      }),
      getDocs(
        query(collection(db, 'users', ownerId, 'planItems'), where('ownerId', '==', ownerId), limit(30)),
      ).catch((e) => { console.error('Could not load planItems; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'activities'), where('ownerId', '==', ownerId), limit(30)),
      ).catch((e) => { console.error('Could not load activities; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'customWorkouts'), where('ownerId', '==', ownerId), limit(25)),
      ).catch((e) => { console.error('Could not load customWorkouts; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'meals'), where('ownerId', '==', ownerId), limit(40)),
      ).catch((e) => { console.error('Could not load meals; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'habits'), where('ownerId', '==', ownerId), limit(30)),
      ).catch((e) => { console.error('Could not load habits; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'sleepLogs'), where('ownerId', '==', ownerId), limit(14)),
      ).catch((e) => { console.error('Could not load sleepLogs; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'weightEntries'), where('ownerId', '==', ownerId), limit(30)),
      ).catch((e) => { console.error('Could not load weightEntries; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'aiMessages'), where('ownerId', '==', ownerId), limit(40)),
      ).catch((e) => { console.error('Could not load aiMessages; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'challenges'), where('ownerId', '==', ownerId), limit(20)),
      ).catch((e) => { console.error('Could not load challenges; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'communityPosts'), where('ownerId', '==', ownerId), limit(30)),
      ).catch((e) => { console.error('Could not load communityPosts; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
      getDocs(
        query(collection(db, 'users', ownerId, 'notifications'), where('ownerId', '==', ownerId), limit(20)),
      ).catch((e) => { console.error('Could not load notifications; continuing with an empty list.', e); return { docs: [] } as unknown as QuerySnapshot<DocumentData>; }),
    ]);

    const profile: UserProfile = {
      ...base.profile,
      uid: ownerId,
      displayName: String(p.displayName || base.profile.displayName),
      firstName: String(p.firstName || base.profile.firstName),
      email: String(p.email || base.profile.email),
      photoUrl: String(p.photoUrl || base.profile.photoUrl),
      age: typeof p.age === 'number' ? p.age : undefined,
      gender: p.gender === 'male' || p.gender === 'female' ? p.gender : undefined,
      experience: (p.experience as UserProfile['experience']) || base.profile.experience,
      preferredActivities: Array.isArray(p.preferredActivities)
        ? safePreferredActivities(p.preferredActivities as ActivityType[])
        : base.profile.preferredActivities,
      goals: Array.isArray(p.goals) ? strArray(p.goals as string[], 10, 80) : base.profile.goals,
      dietaryPreferences: Array.isArray(p.dietaryPreferences)
        ? strArray(p.dietaryPreferences as string[], 10, 60)
        : base.profile.dietaryPreferences,
      heightCm: typeof p.heightCm === 'number' ? p.heightCm : undefined,
      weightKg: typeof p.weightKg === 'number' ? p.weightKg : undefined,
      dailyCalorieGoal: Number(p.dailyCalorieGoal ?? base.profile.dailyCalorieGoal),
      dailyNutritionCalorieGoal: Number(
        p.dailyNutritionCalorieGoal ?? base.profile.dailyNutritionCalorieGoal,
      ),
      dailyStepGoal: Number(p.dailyStepGoal ?? base.profile.dailyStepGoal),
      dailyActiveMinutesGoal: Number(p.dailyActiveMinutesGoal ?? base.profile.dailyActiveMinutesGoal),
      dailyWaterGoalLiters: Number(p.dailyWaterGoalLiters ?? base.profile.dailyWaterGoalLiters),
      dailyProteinGoalG: Number(p.dailyProteinGoalG ?? base.profile.dailyProteinGoalG),
      dailyCarbsGoalG: Number(p.dailyCarbsGoalG ?? base.profile.dailyCarbsGoalG),
      dailyFatGoalG: Number(p.dailyFatGoalG ?? base.profile.dailyFatGoalG),
      weeklySessionGoal: Number(p.weeklySessionGoal ?? base.profile.weeklySessionGoal),
      targetWeightKg: Number(p.targetWeightKg ?? base.profile.targetWeightKg),
      aiDataPermission: typeof p.aiDataPermission === 'boolean' ? p.aiDataPermission : true,
      onboardingCompleted: p.onboardingCompleted === true,
      collegeName: String(p.collegeName || ''),
      courseYear: String(p.courseYear || ''),
      studyHours: String(p.studyHours || ''),
      stressors: Array.isArray(p.stressors) ? strArray(p.stressors as string[], 10, 80) : [],
    };

    const metrics: DailyMetrics = dailySnap?.exists()
      ? {
          dateKey: todayKey,
          caloriesKcal: Number(dailySnap.data().caloriesKcal ?? 0),
          caloriesDeltaPct: Number(dailySnap.data().caloriesDeltaPct ?? 0),
          steps: Number(dailySnap.data().steps ?? 0),
          stepsDeltaPct: Number(dailySnap.data().stepsDeltaPct ?? 0),
          activeMinutes: Number(dailySnap.data().activeMinutes ?? 0),
          activeMinutesDeltaPct: Number(dailySnap.data().activeMinutesDeltaPct ?? 0),
          waterLiters: Number(dailySnap.data().waterLiters ?? 0),
          waterDeltaPct: Number(dailySnap.data().waterDeltaPct ?? 0),
          weeklySessionsDone: Number(dailySnap.data().weeklySessionsDone ?? 0),
          weeklyGoalPct: Number(dailySnap.data().weeklyGoalPct ?? 0),
        }
      : { dateKey: todayKey, caloriesKcal: 0, caloriesDeltaPct: 0, steps: 0, stepsDeltaPct: 0, activeMinutes: 0, activeMinutesDeltaPct: 0, waterLiters: 0, waterDeltaPct: 0, weeklySessionsDone: 0, weeklyGoalPct: 0 };

    const planItems: PlanItem[] = planSnap.docs
      .map((d) => ({
        id: d.id,
        title: String(d.data().title || ''),
        category: (d.data().category as PlanItem['category']) || 'cardio',
        scheduledTime: String(d.data().scheduledTime || ''),
        durationOrTarget: String(d.data().durationOrTarget || ''),
        completed: Boolean(d.data().completed),
        sortOrder: Number(d.data().sortOrder ?? 0),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);

    const activities: ActivityRecord[] = actSnap.docs
      .map((d) => ({
        id: d.id,
        type: (d.data().type as ActivityRecord['type']) || 'running',
        title: String(d.data().title || 'Activity'),
        dateKey: String(d.data().dateKey || todayKey),
        durationSec: Number(d.data().durationSec ?? 0),
        distanceKm: Number(d.data().distanceKm ?? 0),
        avgPaceSecPerKm: Number(d.data().avgPaceSecPerKm ?? 0),
        caloriesKcal: Number(d.data().caloriesKcal ?? 0),
        steps: Number(d.data().steps ?? 0),
        route: Array.isArray(d.data().route)
          ? (d.data().route as { lat: number; lng: number }[]).map((point) => [Number(point.lat), Number(point.lng)] as [number, number])
          : [],
      }))
      .sort((a, b) => b.dateKey.localeCompare(a.dateKey));

    const customWorkouts: CustomWorkout[] = customWorkoutSnap.docs
      .map((d) => ({
        id: d.id,
        name: String(d.data().name || 'Custom Routine'),
        exerciseIds: Array.isArray(d.data().exerciseIds)
          ? (d.data().exerciseIds as string[]).map(String)
          : [],
        createdAt: String(d.data().dateKey || todayKey),
      }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const meals: MealEntry[] = mealSnap.docs
      .map((d) => ({
        id: d.id,
        mealType: (d.data().mealType as MealEntry['mealType']) || 'snack',
        name: String(d.data().name || ''),
        serving: String(d.data().serving || '1 serving'),
        quantity: Number(d.data().quantity ?? 1),
        calories: Number(d.data().calories ?? 0),
        proteinG: Number(d.data().proteinG ?? 0),
        carbsG: Number(d.data().carbsG ?? 0),
        fatG: Number(d.data().fatG ?? 0),
        timeLabel: String(d.data().timeLabel || 'Today'),
        dateKey: String(d.data().dateKey || todayKey),
        aiEstimated: Boolean(d.data().aiEstimated),
        _ts: timestampToMs(d.data().createdAt),
      }))
      .sort((a, b) => b._ts - a._ts)
      .map(({ _ts: _unused, ...rest }) => rest);

    const habits: HabitItem[] = habitSnap.docs.map((d) => ({
      id: d.id,
      title: String(d.data().title || ''),
      target: String(d.data().target || ''),
      streakDays: Number(d.data().streakDays ?? 0),
      completedToday: Boolean(d.data().completedToday),
      category: (d.data().category as HabitItem['category']) || 'custom',
    }));

    const sleepLogs: SleepLog[] = sleepSnap.docs
      .map((d) => ({
        id: d.id,
        dateKey: String(d.data().dateKey || d.id),
        label: String(d.data().label || d.id),
        hours: Number(d.data().hours ?? 7.5),
        quality: (d.data().quality as SleepLog['quality']) || 'Good',
      }))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    const weightEntries: WeightEntry[] = weightSnap.docs
      .map((d) => ({
        id: d.id,
        label: String(d.data().label || ''),
        dateKey: String(d.data().dateKey || todayKey),
        weightKg: Number(d.data().weightKg ?? 60),
      }))
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    const aiMessages: AiChatMessage[] = aiSnap.docs
      .map((d) => ({
        id: d.id,
        role: (d.data().role as AiChatMessage['role']) || 'assistant',
        content: String(d.data().content || ''),
        createdAt: String(d.data().timeLabel || 'Saved'),
        _ts: timestampToMs(d.data().createdAt),
      }))
      .sort((a, b) => a._ts - b._ts || a.id.localeCompare(b.id))
      .map(({ _ts: _unused, ...rest }) => rest);

    const challenges: ChallengeItem[] = challengeSnap.docs.map((d) => ({
      id: d.id,
      title: String(d.data().title || ''),
      description: String(d.data().description || ''),
      progress: Number(d.data().progress ?? 0),
      target: Number(d.data().target ?? 1),
      unit: String(d.data().unit || 'days'),
      joined: Boolean(d.data().joined),
      badgeLabel: String(d.data().badgeLabel || 'Badge'),
    }));

    const communityPosts: CommunityPost[] = postSnap.docs
      .map((d) => ({
        id: d.id,
        authorName: String(d.data().authorName || authUser.displayName || 'Member'),
        authorAvatar: String(d.data().authorAvatar || profile.photoUrl),
        timeAgo: String(d.data().timeAgo || 'Saved'),
        caption: String(d.data().caption || ''),
        metricSummary: String(d.data().metricSummary || 'Workout completed'),
        likes: Number(d.data().likes ?? 0),
        likedByMe: Boolean(d.data().likedByMe),
        comments: [],
        _ts: timestampToMs(d.data().createdAt),
      }))
      .sort((a, b) => b._ts - a._ts)
      .map(({ _ts: _unused, ...rest }) => rest);

    const notifications: NotificationItem[] = notifSnap.docs
      .map((d) => ({
        id: d.id,
        title: String(d.data().title || ''),
        message: String(d.data().message || ''),
        timeAgo: String(d.data().timeAgo || 'Recently'),
        read: Boolean(d.data().read),
        category: (d.data().category as NotificationItem['category']) || 'goal',
        _ts: timestampToMs(d.data().createdAt),
      }))
      .sort((a, b) => b._ts - a._ts)
      .map(({ _ts: _unused, ...rest }) => rest);

    return {
      ...base,
      profile,
      metrics,
      planItems,
      activities,
      customWorkouts,
      meals,
      habits,
      sleepLogs,
      weightEntries,
      aiMessages,
      challenges,
      communityPosts,
      notifications,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function initializeCloudAccount(state: ThriveAppState): Promise<void> {
  const ownerId = safeId(state.profile.uid);
  const path = `users/${ownerId}`;
  try {
    await setDoc(doc(db, 'users', ownerId), {
      ownerId,
      displayName: str(state.profile.displayName, 80) || 'Thrive Member',
      firstName: str(state.profile.firstName, 40) || 'Member',
      email: str(state.profile.email, 160),
      photoUrl: str(state.profile.photoUrl, 500),
      age: state.profile.age ? clamp(state.profile.age, 10, 120) : null,
      gender: state.profile.gender ?? null,
      experience: state.profile.experience,
      heightCm: state.profile.heightCm ? clamp(state.profile.heightCm, 80, 260) : null,
      weightKg: state.profile.weightKg ? clamp(state.profile.weightKg, 25, 300) : null,
      preferredActivities: safePreferredActivities(state.profile.preferredActivities),
      goals: strArray(state.profile.goals, 10, 80),
      dietaryPreferences: strArray(state.profile.dietaryPreferences, 10, 60),
      dailyCalorieGoal: clamp(state.profile.dailyCalorieGoal, 100, 10000),
      dailyNutritionCalorieGoal: clamp(state.profile.dailyNutritionCalorieGoal, 800, 8000),
      dailyStepGoal: clamp(state.profile.dailyStepGoal, 500, 100000),
      dailyActiveMinutesGoal: clamp(state.profile.dailyActiveMinutesGoal, 10, 600),
      dailyWaterGoalLiters: clamp(state.profile.dailyWaterGoalLiters, 0.5, 10),
      dailyProteinGoalG: clamp(state.profile.dailyProteinGoalG, 10, 500),
      dailyCarbsGoalG: clamp(state.profile.dailyCarbsGoalG, 10, 1000),
      dailyFatGoalG: clamp(state.profile.dailyFatGoalG, 10, 400),
      weeklySessionGoal: clamp(state.profile.weeklySessionGoal, 1, 21),
      targetWeightKg: clamp(state.profile.targetWeightKg, 25, 300),
      aiDataPermission: Boolean(state.profile.aiDataPermission),
      onboardingCompleted: Boolean(state.profile.onboardingCompleted),
      collegeName: str(state.profile.collegeName || '', 120),
      courseYear: str(state.profile.courseYear || '', 80),
      studyHours: str(state.profile.studyHours || '', 40),
      stressors: strArray(state.profile.stressors, 10, 80),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    // Keep initial seed compact (<= 10 docs) to stay quota-friendly
    const batch = writeBatch(db);
    const todayKey = getTodayDateKey();
    batch.set(doc(db, 'users', ownerId, 'dailyLogs', todayKey), {
      ownerId,
      dateKey: todayKey,
      caloriesKcal: clamp(state.metrics.caloriesKcal, 0, 20000),
      caloriesDeltaPct: clamp(state.metrics.caloriesDeltaPct, -100, 500),
      steps: clamp(state.metrics.steps, 0, 200000),
      stepsDeltaPct: clamp(state.metrics.stepsDeltaPct, -100, 500),
      activeMinutes: clamp(state.metrics.activeMinutes, 0, 1440),
      activeMinutesDeltaPct: clamp(state.metrics.activeMinutesDeltaPct, -100, 500),
      waterLiters: clamp(state.metrics.waterLiters, 0, 20),
      waterDeltaPct: clamp(state.metrics.waterDeltaPct, -100, 500),
      weeklySessionsDone: clamp(state.metrics.weeklySessionsDone, 0, 50),
      weeklyGoalPct: clamp(state.metrics.weeklyGoalPct, 0, 100),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    state.planItems.slice(0, 4).forEach((item) => {
      batch.set(doc(db, 'users', ownerId, 'planItems', safeId(item.id)), {
        ownerId,
        title: str(item.title, 100),
        category: item.category,
        scheduledTime: str(item.scheduledTime, 32),
        durationOrTarget: str(item.durationOrTarget, 48),
        completed: Boolean(item.completed),
        sortOrder: clamp(item.sortOrder, 0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    state.habits.slice(0, 5).forEach((hab) => {
      batch.set(doc(db, 'users', ownerId, 'habits', safeId(hab.id)), {
        ownerId,
        title: str(hab.title, 80),
        target: str(hab.target, 64),
        streakDays: clamp(hab.streakDays, 0, 10000),
        completedToday: Boolean(hab.completedToday),
        category: hab.category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncProfile(uid: string, profile: UserProfile): Promise<void> {
  const ownerId = safeId(uid);
  const path = `users/${ownerId}`;
  try {
    // Merge-write so onboarding can recover if account initialization was interrupted.
    // Preserve createdAt on existing profiles; initialize it for missing profiles.
    const profileRef = doc(db, 'users', ownerId);
    const existingProfile = await getDoc(profileRef);
    await setDoc(profileRef, {
      createdAt: existingProfile.exists() ? existingProfile.data().createdAt : serverTimestamp(),
      ownerId,
      displayName: str(profile.displayName, 80) || 'Thrive Member',
      firstName: str(profile.firstName, 40) || 'Member',
      email: str(profile.email, 160),
      photoUrl: str(profile.photoUrl, 500),
      age: profile.age ? clamp(profile.age, 10, 120) : null,
      gender: profile.gender ?? null,
      experience: profile.experience,
      heightCm: profile.heightCm ? clamp(profile.heightCm, 80, 260) : null,
      weightKg: profile.weightKg ? clamp(profile.weightKg, 25, 300) : null,
      preferredActivities: safePreferredActivities(profile.preferredActivities),
      goals: strArray(profile.goals, 10, 80),
      dietaryPreferences: strArray(profile.dietaryPreferences, 10, 60),
      dailyCalorieGoal: clamp(profile.dailyCalorieGoal, 100, 10000),
      dailyNutritionCalorieGoal: clamp(profile.dailyNutritionCalorieGoal, 800, 8000),
      dailyStepGoal: clamp(profile.dailyStepGoal, 500, 100000),
      dailyActiveMinutesGoal: clamp(profile.dailyActiveMinutesGoal, 10, 600),
      dailyWaterGoalLiters: clamp(profile.dailyWaterGoalLiters, 0.5, 10),
      dailyProteinGoalG: clamp(profile.dailyProteinGoalG, 10, 500),
      dailyCarbsGoalG: clamp(profile.dailyCarbsGoalG, 10, 1000),
      dailyFatGoalG: clamp(profile.dailyFatGoalG, 10, 400),
      weeklySessionGoal: clamp(profile.weeklySessionGoal, 1, 21),
      targetWeightKg: clamp(profile.targetWeightKg, 25, 300),
      aiDataPermission: Boolean(profile.aiDataPermission),
      onboardingCompleted: Boolean(profile.onboardingCompleted),
      collegeName: str(profile.collegeName || '', 120),
      courseYear: str(profile.courseYear || '', 80),
      studyHours: str(profile.studyHours || '', 40),
      stressors: strArray(profile.stressors, 10, 80),
      updatedAt: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function syncDailyMetrics(uid: string, metrics: DailyMetrics): Promise<void> {
  const ownerId = safeId(uid);
  const path = `users/${ownerId}/dailyLogs/${metrics.dateKey}`;
  try {
    const ref = doc(db, 'users', ownerId, 'dailyLogs', metrics.dateKey);
    const snap = await getDoc(ref);
    const payload = {
      caloriesKcal: clamp(metrics.caloriesKcal, 0, 20000),
      caloriesDeltaPct: clamp(metrics.caloriesDeltaPct, -100, 500),
      steps: clamp(metrics.steps, 0, 200000),
      stepsDeltaPct: clamp(metrics.stepsDeltaPct, -100, 500),
      activeMinutes: clamp(metrics.activeMinutes, 0, 1440),
      activeMinutesDeltaPct: clamp(metrics.activeMinutesDeltaPct, -100, 500),
      waterLiters: clamp(Number(metrics.waterLiters.toFixed(2)), 0, 20),
      waterDeltaPct: clamp(metrics.waterDeltaPct, -100, 500),
      weeklySessionsDone: clamp(metrics.weeklySessionsDone, 0, 50),
      weeklyGoalPct: clamp(metrics.weeklyGoalPct, 0, 100),
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ownerId, dateKey: metrics.dateKey, ...payload, createdAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function upsertPlanItem(uid: string, item: PlanItem): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(item.id);
  const path = `users/${ownerId}/planItems/${id}`;
  try {
    const ref = doc(db, 'users', ownerId, 'planItems', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: str(item.title, 100),
        category: item.category,
        scheduledTime: str(item.scheduledTime, 32),
        durationOrTarget: str(item.durationOrTarget, 48),
        completed: Boolean(item.completed),
        sortOrder: clamp(item.sortOrder, 0, 100),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        title: str(item.title, 100),
        category: item.category,
        scheduledTime: str(item.scheduledTime, 32),
        durationOrTarget: str(item.durationOrTarget, 48),
        completed: Boolean(item.completed),
        sortOrder: clamp(item.sortOrder, 0, 100),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function removePlanItem(uid: string, itemId: string): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(itemId);
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'planItems', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${ownerId}/planItems/${id}`);
  }
}

export async function saveActivity(uid: string, activity: ActivityRecord): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(activity.id);
  try {
    await setDoc(doc(db, 'users', ownerId, 'activities', id), {
      ownerId,
      type: activity.type,
      title: str(activity.title, 100),
      dateKey: activity.dateKey,
      durationSec: clamp(activity.durationSec, 0, 86400),
      distanceKm: clamp(Number(activity.distanceKm.toFixed(2)), 0, 500),
      avgPaceSecPerKm: clamp(Math.round(activity.avgPaceSecPerKm), 0, 7200),
      caloriesKcal: clamp(Math.round(activity.caloriesKcal), 0, 20000),
      steps: clamp(Math.round(activity.steps), 0, 200000),
      route: activity.route.length > 0
        ? activity.route.filter((_, index) => index % Math.max(1, Math.ceil(activity.route.length / 1500)) === 0).slice(0, 1500).map(([lat, lng]) => ({ lat, lng }))
        : [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${ownerId}/activities/${id}`);
  }
}

export async function saveCustomWorkout(uid: string, workout: CustomWorkout): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(workout.id);
  try {
    await setDoc(doc(db, 'users', ownerId, 'customWorkouts', id), {
      ownerId,
      name: str(workout.name, 80) || 'Custom Routine',
      exerciseIds: strArray(workout.exerciseIds, 20, 64),
      dateKey: workout.createdAt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${ownerId}/customWorkouts/${id}`);
  }
}

export async function saveMeal(uid: string, meal: MealEntry): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(meal.id);
  try {
    await setDoc(doc(db, 'users', ownerId, 'meals', id), {
      ownerId,
      mealType: meal.mealType,
      name: str(meal.name, 100),
      serving: str(meal.serving, 64),
      quantity: clamp(meal.quantity, 0.1, 50),
      calories: clamp(Math.round(meal.calories), 0, 10000),
      proteinG: clamp(Math.round(meal.proteinG), 0, 500),
      carbsG: clamp(Math.round(meal.carbsG), 0, 1000),
      fatG: clamp(Math.round(meal.fatG), 0, 500),
      timeLabel: str(meal.timeLabel, 24),
      aiEstimated: Boolean(meal.aiEstimated),
      dateKey: meal.dateKey,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${ownerId}/meals/${id}`);
  }
}

export async function removeMeal(uid: string, mealId: string): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(mealId);
  try {
    await deleteDoc(doc(db, 'users', ownerId, 'meals', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${ownerId}/meals/${id}`);
  }
}

export async function upsertHabit(uid: string, habit: HabitItem): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(habit.id);
  try {
    const ref = doc(db, 'users', ownerId, 'habits', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        title: str(habit.title, 80),
        target: str(habit.target, 64),
        streakDays: clamp(habit.streakDays, 0, 10000),
        completedToday: Boolean(habit.completedToday),
        category: habit.category,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        title: str(habit.title, 80),
        target: str(habit.target, 64),
        streakDays: clamp(habit.streakDays, 0, 10000),
        completedToday: Boolean(habit.completedToday),
        category: habit.category,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${ownerId}/habits/${id}`);
  }
}

export async function upsertSleepLog(uid: string, log: SleepLog): Promise<void> {
  const ownerId = safeId(uid);
  const dateKey = log.dateKey;
  const path = `users/${ownerId}/sleepLogs/${dateKey}`;
  try {
    const ref = doc(db, 'users', ownerId, 'sleepLogs', dateKey);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        label: str(log.label, 24),
        hours: clamp(Number(log.hours.toFixed(1)), 0, 24),
        quality: log.quality,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        dateKey,
        label: str(log.label, 24),
        hours: clamp(Number(log.hours.toFixed(1)), 0, 24),
        quality: log.quality,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function saveWeight(uid: string, entry: WeightEntry): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(entry.id);
  try {
    const ref = doc(db, 'users', ownerId, 'weightEntries', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        weightKg: clamp(Number(entry.weightKg.toFixed(1)), 25, 300),
        label: str(entry.label, 24),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        label: str(entry.label, 24),
        dateKey: entry.dateKey,
        weightKg: clamp(Number(entry.weightKg.toFixed(1)), 25, 300),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${ownerId}/weightEntries/${id}`);
  }
}

export async function saveAiMessage(uid: string, msg: AiChatMessage): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(msg.id);
  try {
    await setDoc(doc(db, 'users', ownerId, 'aiMessages', id), {
      ownerId,
      role: msg.role,
      content: str(msg.content, 2400),
      timeLabel: str(msg.createdAt, 24),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${ownerId}/aiMessages/${id}`);
  }
}

export async function upsertChallenge(uid: string, challenge: ChallengeItem): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(challenge.id);
  const path = `users/${ownerId}/challenges/${id}`;
  try {
    const ref = doc(db, 'users', ownerId, 'challenges', id);
    const snap = await getDoc(ref);
    const payload = {
      title: str(challenge.title, 80),
      description: str(challenge.description, 240),
      progress: clamp(Math.round(challenge.progress), 0, 1000),
      target: clamp(Math.round(challenge.target), 1, 1000),
      unit: str(challenge.unit, 24) || 'days',
      joined: Boolean(challenge.joined),
      badgeLabel: str(challenge.badgeLabel, 48) || 'Badge',
      updatedAt: serverTimestamp(),
    };
    if (snap.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, { ownerId, ...payload, createdAt: serverTimestamp() });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function upsertCommunityPost(uid: string, post: CommunityPost): Promise<void> {
  const ownerId = safeId(uid);
  const id = safeId(post.id);
  const path = `users/${ownerId}/communityPosts/${id}`;
  try {
    const ref = doc(db, 'users', ownerId, 'communityPosts', id);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        caption: str(post.caption, 400),
        metricSummary: str(post.metricSummary, 80),
        likes: clamp(Math.round(post.likes), 0, 1000000),
        likedByMe: Boolean(post.likedByMe),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId,
        authorName: str(post.authorName, 80) || 'Member',
        authorAvatar: str(post.authorAvatar, 500),
        timeAgo: str(post.timeAgo, 32) || 'Just now',
        caption: str(post.caption, 400),
        metricSummary: str(post.metricSummary, 80),
        likes: clamp(Math.round(post.likes), 0, 1000000),
        likedByMe: Boolean(post.likedByMe),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function markAllNotificationsReadCloud(
  uid: string,
  notifications: NotificationItem[],
): Promise<void> {
  const ownerId = safeId(uid);
  try {
    const items = notifications.slice(0, 20);
    const snaps = await Promise.all(
      items.map((n) => getDoc(doc(db, 'users', ownerId, 'notifications', safeId(n.id)))),
    );
    const batch = writeBatch(db);
    items.forEach((n, idx) => {
      const id = safeId(n.id);
      const ref = doc(db, 'users', ownerId, 'notifications', id);
      if (snaps[idx].exists()) {
        batch.update(ref, {
          read: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ownerId,
          title: str(n.title, 80),
          message: str(n.message, 240),
          timeAgo: str(n.timeAgo, 32),
          read: true,
          category: n.category,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${ownerId}/notifications`);
  }
}
