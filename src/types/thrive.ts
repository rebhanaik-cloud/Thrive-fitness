export type NavModuleId =
  | 'dashboard'
  | 'run-move'
  | 'exercise-studio'
  | 'nutrition'
  | 'academic-balance'
  | 'focus-study'
  | 'mental-health'\n  | 'ai-coach'
  | 'challenges'
  | 'analytics'
  | 'period-tracker'
  | 'profile';

export type FitnessExperience = 'beginner' | 'intermediate' | 'advanced';
export type ActivityType = 'running' | 'walking' | 'cycling';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type ExerciseCategory =
  | 'strength'
  | 'cardio'
  | 'hiit'
  | 'yoga'
  | 'pilates'
  | 'flexibility'
  | 'core'
  | 'lower-body'
  | 'upper-body';

export interface NavModuleConfig {
  id: NavModuleId;
  label: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  firstName: string;
  email: string;
  photoUrl: string;
  age?: number;
  gender?: 'male' | 'female';
  experience: FitnessExperience;
  goals: string[];
  preferredActivities: ActivityType[];
  heightCm?: number;
  weightKg?: number;
  dietaryPreferences: string[];
  dailyCalorieGoal: number;
  dailyNutritionCalorieGoal: number;
  dailyStepGoal: number;
  dailyActiveMinutesGoal: number;
  dailyWaterGoalLiters: number;
  dailyProteinGoalG: number;
  dailyCarbsGoalG: number;
  dailyFatGoalG: number;
  weeklySessionGoal: number;
  targetWeightKg: number;
  aiDataPermission: boolean;
  onboardingCompleted?: boolean;
  collegeName?: string;
  courseYear?: string;
  studyHours?: string;
  stressors?: string[];
}

export interface DailyMetrics {
  dateKey: string;
  caloriesKcal: number;
  caloriesDeltaPct: number;
  steps: number;
  stepsDeltaPct: number;
  activeMinutes: number;
  activeMinutesDeltaPct: number;
  waterLiters: number;
  waterDeltaPct: number;
  weeklySessionsDone: number;
  weeklyGoalPct: number;
}

export interface PlanItem {
  id: string;
  title: string;
  category: 'cardio' | 'mobility' | 'nutrition' | 'recovery' | 'strength';
  scheduledTime: string;
  durationOrTarget: string;
  completed: boolean;
  sortOrder: number;
}

export interface ActivityDayPoint {
  dayKey: string;
  label: string;
  minutes: number;
  calories: number;
  distanceKm: number;
}

export interface WeightEntry {
  id: string;
  label: string;
  dateKey: string;
  weightKg: number;
}

export interface ActivityRecord {
  id: string;
  type: ActivityType;
  title: string;
  dateKey: string;
  durationSec: number;
  distanceKm: number;
  avgPaceSecPerKm: number;
  caloriesKcal: number;
  steps: number;
  route: [number, number][];
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  category: ExerciseCategory;
  tags: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  targetMuscles: string;
  muscleGroup: 'quads-glutes' | 'core' | 'upper' | 'full-body' | 'hamstrings';
  sets: number;
  reps: string;
  durationSec: number;
  restSec: number;
  instructions: string[];
  animationKey:
    | 'lunge'
    | 'squat'
    | 'pushup'
    | 'high-knees'
    | 'warrior'
    | 'plank'
    | 'jumping-jack'
    | 'bridge'
    | 'press'
    | 'stretch';
}

export interface CustomWorkout {
  id: string;
  name: string;
  exerciseIds: string[];
  createdAt: string;
}

export interface MealEntry {
  id: string;
  mealType: MealType;
  name: string;
  serving: string;
  quantity: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  timeLabel: string;
  dateKey: string;
  aiEstimated?: boolean;
}

export interface FoodCatalogItem {
  id: string;
  name: string;
  serving: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export interface HabitItem {
  id: string;
  title: string;
  target: string;
  streakDays: number;
  completedToday: boolean;
  category: 'hydration' | 'sleep' | 'movement' | 'nutrition' | 'recovery' | 'custom';
}

export interface SleepLog {
  id: string;
  dateKey: string;
  label: string;
  hours: number;
  quality: 'Great' | 'Good' | 'Fair' | 'Restless';
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorAvatar: string;
  timeAgo: string;
  caption: string;
  metricSummary: string;
  likes: number;
  likedByMe: boolean;
  comments: { id: string; author: string; text: string }[];
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  unit: string;
  joined: boolean;
  badgeLabel: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timeAgo: string;
  read: boolean;
  category: 'goal' | 'coach' | 'streak' | 'hydration';
}

export interface ThriveAppState {
  profile: UserProfile;
  metrics: DailyMetrics;
  planItems: PlanItem[];
  activityDays: ActivityDayPoint[];
  weightEntries: WeightEntry[];
  activities: ActivityRecord[];
  customWorkouts: CustomWorkout[];
  meals: MealEntry[];
  habits: HabitItem[];
  sleepLogs: SleepLog[];
  aiMessages: AiChatMessage[];
  communityPosts: CommunityPost[];
  challenges: ChallengeItem[];
  notifications: NotificationItem[];
}
