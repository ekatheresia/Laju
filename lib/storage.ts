import {
  WorkoutEntry,
  NutritionEntry,
  SleepEntry,
  WeightEntry,
  Goal,
  Race,
  UserSettings,
} from './types';

const KEYS = {
  WORKOUTS: 'fitness_workouts',
  NUTRITION: 'fitness_nutrition',
  SLEEP: 'fitness_sleep',
  WEIGHT: 'fitness_weight',
  GOALS: 'fitness_goals',
  RACES: 'fitness_races',
  SETTINGS: 'fitness_settings',
  SEEDED: 'fitness_seeded',
};

function getItem<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setItem<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

function getObject<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setObject<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Workouts
export const getWorkouts = (): WorkoutEntry[] =>
  getItem<WorkoutEntry>(KEYS.WORKOUTS).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

export const saveWorkout = (workout: WorkoutEntry): void => {
  const workouts = getItem<WorkoutEntry>(KEYS.WORKOUTS);
  const idx = workouts.findIndex((w) => w.id === workout.id);
  if (idx >= 0) {
    workouts[idx] = workout;
  } else {
    workouts.push(workout);
  }
  setItem(KEYS.WORKOUTS, workouts);
};

export const deleteWorkout = (id: string): void => {
  const workouts = getItem<WorkoutEntry>(KEYS.WORKOUTS).filter((w) => w.id !== id);
  setItem(KEYS.WORKOUTS, workouts);
};

// Nutrition
export const getNutrition = (): NutritionEntry[] =>
  getItem<NutritionEntry>(KEYS.NUTRITION).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

export const saveNutrition = (entry: NutritionEntry): void => {
  const entries = getItem<NutritionEntry>(KEYS.NUTRITION);
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  setItem(KEYS.NUTRITION, entries);
};

export const deleteNutrition = (id: string): void => {
  const entries = getItem<NutritionEntry>(KEYS.NUTRITION).filter((e) => e.id !== id);
  setItem(KEYS.NUTRITION, entries);
};

// Sleep
export const getSleep = (): SleepEntry[] =>
  getItem<SleepEntry>(KEYS.SLEEP).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

export const saveSleep = (entry: SleepEntry): void => {
  const entries = getItem<SleepEntry>(KEYS.SLEEP);
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  setItem(KEYS.SLEEP, entries);
};

export const deleteSleep = (id: string): void => {
  const entries = getItem<SleepEntry>(KEYS.SLEEP).filter((e) => e.id !== id);
  setItem(KEYS.SLEEP, entries);
};

// Weight
export const getWeightEntries = (): WeightEntry[] =>
  getItem<WeightEntry>(KEYS.WEIGHT).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

export const saveWeightEntry = (entry: WeightEntry): void => {
  const entries = getItem<WeightEntry>(KEYS.WEIGHT);
  const idx = entries.findIndex((e) => e.id === entry.id);
  if (idx >= 0) {
    entries[idx] = entry;
  } else {
    entries.push(entry);
  }
  setItem(KEYS.WEIGHT, entries);
};

export const deleteWeightEntry = (id: string): void => {
  const entries = getItem<WeightEntry>(KEYS.WEIGHT).filter((e) => e.id !== id);
  setItem(KEYS.WEIGHT, entries);
};

// Goals
export const getGoals = (): Goal[] => getItem<Goal>(KEYS.GOALS);

export const saveGoal = (goal: Goal): void => {
  const goals = getItem<Goal>(KEYS.GOALS);
  const idx = goals.findIndex((g) => g.id === goal.id);
  if (idx >= 0) {
    goals[idx] = goal;
  } else {
    goals.push(goal);
  }
  setItem(KEYS.GOALS, goals);
};

export const deleteGoal = (id: string): void => {
  const goals = getItem<Goal>(KEYS.GOALS).filter((g) => g.id !== id);
  setItem(KEYS.GOALS, goals);
};

// Races
export const getRaces = (): Race[] =>
  getItem<Race>(KEYS.RACES).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

export const saveRace = (race: Race): void => {
  const races = getItem<Race>(KEYS.RACES);
  const idx = races.findIndex((r) => r.id === race.id);
  if (idx >= 0) {
    races[idx] = race;
  } else {
    races.push(race);
  }
  setItem(KEYS.RACES, races);
};

export const deleteRace = (id: string): void => {
  const races = getItem<Race>(KEYS.RACES).filter((r) => r.id !== id);
  setItem(KEYS.RACES, races);
};

// Settings
const defaultSettings: UserSettings = {
  name: 'Athlete',
  weightUnit: 'kg',
  distanceUnit: 'km',
  calorieGoal: 2000,
  proteinGoal: 150,
  carbsGoal: 250,
  fatGoal: 65,
  waterTarget: 2500,
  sleepGoal: 8,
  weeklyWorkoutTarget: 5,
  theme: 'dark',
};

export const getSettings = (): UserSettings =>
  getObject<UserSettings>(KEYS.SETTINGS, defaultSettings);

export const saveSettings = (settings: UserSettings): void =>
  setObject(KEYS.SETTINGS, settings);

// Seeding
export const isSeeded = (): boolean =>
  getObject<boolean>(KEYS.SEEDED, false);

export const markSeeded = (): void =>
  setObject(KEYS.SEEDED, true);
