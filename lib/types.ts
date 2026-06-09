export interface ExerciseSet {
  id: string;
  reps?: number;
  weight?: number; // kg
  duration?: number; // seconds
  distance?: number; // km
  notes?: string;
}

export interface WorkoutEntry {
  id: string;
  date: string; // ISO date string
  type: 'strength' | 'cardio' | 'hiit' | 'yoga' | 'pilates' | 'running' | 'cycling' | 'swimming' | 'rest' | 'other';
  name: string;
  exercises: {
    id: string;
    name: string;
    sets: ExerciseSet[];
    muscleGroup?: string;
  }[];
  duration: number; // minutes
  distance?: number; // km
  pace?: string; // min/km
  calories?: number;
  heartRateAvg?: number;
  notes?: string;
  createdAt: string;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  fiber?: number;
  serving: string;
  quantity: number;
}

export interface NutritionEntry {
  id: string;
  date: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: FoodItem[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  water?: number; // ml
  notes?: string;
  createdAt: string;
}

export interface SleepEntry {
  id: string;
  date: string;
  bedTime: string; // HH:mm
  wakeTime: string; // HH:mm
  duration: number; // hours
  quality: number; // 1-10
  hrv?: number;
  recoveryScore?: number;
  notes?: string;
  createdAt: string;
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number; // kg
  bodyFat?: number; // percentage
  muscleMass?: number; // kg
  bmi?: number;
  visceralFat?: number;
  metabolicAge?: number;
  skeletalMuscleMass?: number;
  totalBodyWater?: number;
  notes?: string;
  createdAt: string;
}

export interface Goal {
  id: string;
  title: string;
  type: 'weight' | 'run_distance' | 'workout_frequency' | 'nutrition' | 'custom';
  targetValue?: number;
  currentValue?: number;
  unit?: string;
  targetDate?: string;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface Race {
  id: string;
  name: string;
  type: '5k' | '10k' | 'half-marathon' | 'marathon' | 'triathlon' | 'cycling' | 'other';
  date: string;
  location?: string;
  targetTime?: string; // HH:mm:ss
  actualTime?: string;
  distance?: number;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface UserSettings {
  name: string;
  email?: string;
  anthropicApiKey?: string;
  weightUnit: 'kg' | 'lbs';
  distanceUnit: 'km' | 'miles';
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
  waterTarget?: number; // ml
  sleepGoal: number; // hours
  weeklyWorkoutTarget?: number;
  weightGoal?: number;
  theme: 'dark';
}

export interface DashboardStats {
  weeklyWorkouts: number;
  weeklyCaloriesBurned: number;
  avgSleepDuration: number;
  currentWeight?: number;
  weightChange?: number;
  avgDailyCalories: number;
  streakDays: number;
}
