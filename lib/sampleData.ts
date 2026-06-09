import { format, subDays } from 'date-fns';
import {
  saveWorkout, saveNutrition, saveSleep, saveWeightEntry,
  saveGoal, saveRace, isSeeded, markSeeded
} from './storage';
import { WorkoutEntry, NutritionEntry, SleepEntry, WeightEntry, Goal, Race } from './types';
import { generateId, getTodayStr } from './utils';

export function seedSampleData() {
  if (typeof window === 'undefined') return;
  if (isSeeded()) return;

  const today = new Date();

  // Workouts
  const workouts: WorkoutEntry[] = [
    {
      id: generateId(), date: format(subDays(today, 1), 'yyyy-MM-dd'),
      type: 'strength', name: 'Upper Body Push',
      exercises: [
        { id: generateId(), name: 'Bench Press', sets: [{ id: generateId(), reps: 8, weight: 80 }, { id: generateId(), reps: 8, weight: 80 }, { id: generateId(), reps: 6, weight: 85 }] },
        { id: generateId(), name: 'Overhead Press', sets: [{ id: generateId(), reps: 10, weight: 50 }, { id: generateId(), reps: 10, weight: 50 }] },
      ],
      duration: 60, calories: 350, notes: 'Felt strong today', createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 2), 'yyyy-MM-dd'),
      type: 'running', name: 'Morning Run', exercises: [],
      duration: 45, calories: 420, distance: 8, pace: '5:37', createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 3), 'yyyy-MM-dd'),
      type: 'strength', name: 'Lower Body',
      exercises: [
        { id: generateId(), name: 'Squat', sets: [{ id: generateId(), reps: 5, weight: 100 }, { id: generateId(), reps: 5, weight: 100 }, { id: generateId(), reps: 5, weight: 105 }] },
        { id: generateId(), name: 'Romanian Deadlift', sets: [{ id: generateId(), reps: 8, weight: 90 }, { id: generateId(), reps: 8, weight: 90 }] },
      ],
      duration: 55, calories: 380, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 5), 'yyyy-MM-dd'),
      type: 'cycling', name: 'Bike Ride', exercises: [],
      duration: 90, calories: 650, distance: 35, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 7), 'yyyy-MM-dd'),
      type: 'hiit', name: 'HIIT Intervals', exercises: [],
      duration: 30, calories: 400, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 9), 'yyyy-MM-dd'),
      type: 'yoga', name: 'Morning Yoga', exercises: [],
      duration: 45, calories: 150, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 11), 'yyyy-MM-dd'),
      type: 'swimming', name: 'Pool Session', exercises: [],
      duration: 45, calories: 380, distance: 1.5, createdAt: new Date().toISOString(),
    },
  ];
  workouts.forEach(saveWorkout);

  // Weight entries
  const weights: WeightEntry[] = Array.from({ length: 14 }, (_, i) => ({
    id: generateId(),
    date: format(subDays(today, 13 - i), 'yyyy-MM-dd'),
    weight: Math.round((78.5 - i * 0.12 + (Math.random() - 0.5) * 0.3) * 10) / 10,
    bodyFat: Math.round((18.5 - i * 0.05 + (Math.random() - 0.5) * 0.2) * 10) / 10,
    muscleMass: Math.round((62 + i * 0.02) * 10) / 10,
    createdAt: new Date().toISOString(),
  }));
  weights.forEach(saveWeightEntry);

  // Sleep entries
  const sleepQualities = [7, 8, 6, 9, 7, 5, 8, 7, 8, 9, 6, 7, 8, 7];
  const sleepDurations = [7.5, 8.0, 6.5, 8.5, 7.0, 6.0, 8.0, 7.5, 8.0, 7.5, 7.0, 8.0, 7.5, 7.0];
  const sleepEntries: SleepEntry[] = Array.from({ length: 14 }, (_, i) => ({
    id: generateId(),
    date: format(subDays(today, 13 - i), 'yyyy-MM-dd'),
    bedTime: '22:30',
    wakeTime: '06:30',
    duration: sleepDurations[i],
    quality: sleepQualities[i],
    createdAt: new Date().toISOString(),
  }));
  sleepEntries.forEach(saveSleep);

  // Nutrition entries
  const nutritionEntries: NutritionEntry[] = [
    {
      id: generateId(), date: getTodayStr(), meal: 'breakfast',
      foods: [
        { id: generateId(), name: 'Oatmeal', calories: 300, protein: 10, carbs: 55, fat: 5, serving: '100g', quantity: 1 },
        { id: generateId(), name: 'Banana', calories: 105, protein: 1, carbs: 27, fat: 0, serving: '1 medium', quantity: 1 },
        { id: generateId(), name: 'Whey Protein', calories: 130, protein: 25, carbs: 3, fat: 2, serving: '1 scoop', quantity: 1 },
      ],
      totalCalories: 535, totalProtein: 36, totalCarbs: 85, totalFat: 7,
      water: 500, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: getTodayStr(), meal: 'lunch',
      foods: [
        { id: generateId(), name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6, serving: '100g', quantity: 2 },
        { id: generateId(), name: 'Brown Rice', calories: 216, protein: 5, carbs: 45, fat: 1.8, serving: '100g cooked', quantity: 1 },
        { id: generateId(), name: 'Mixed Vegetables', calories: 50, protein: 3, carbs: 10, fat: 0.5, serving: '150g', quantity: 1 },
      ],
      totalCalories: 596, totalProtein: 70, totalCarbs: 55, totalFat: 9,
      water: 400, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), date: format(subDays(today, 1), 'yyyy-MM-dd'), meal: 'breakfast',
      foods: [{ id: generateId(), name: 'Greek Yogurt with Berries', calories: 280, protein: 20, carbs: 35, fat: 6, serving: '200g', quantity: 1 }],
      totalCalories: 280, totalProtein: 20, totalCarbs: 35, totalFat: 6,
      water: 300, createdAt: new Date().toISOString(),
    },
  ];
  nutritionEntries.forEach(saveNutrition);

  // Goals
  const goals: Goal[] = [
    {
      id: generateId(), title: 'Run Half Marathon', type: 'run_distance',
      targetValue: 21.1, currentValue: 8, unit: 'km',
      targetDate: format(subDays(today, -90), 'yyyy-MM-dd'),
      completed: false, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), title: 'Reach 75kg bodyweight', type: 'weight',
      targetValue: 75, currentValue: 78.5, unit: 'kg',
      targetDate: format(subDays(today, -60), 'yyyy-MM-dd'),
      completed: false, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), title: 'Workout 5x per week', type: 'workout_frequency',
      targetValue: 5, currentValue: 3, unit: 'sessions/week',
      completed: false, createdAt: new Date().toISOString(),
    },
  ];
  goals.forEach(saveGoal);

  // Races
  const races: Race[] = [
    {
      id: generateId(), name: 'City Half Marathon',
      type: 'half-marathon', date: format(subDays(today, -45), 'yyyy-MM-dd'),
      location: 'New York, NY', targetTime: '1:50:00',
      completed: false, createdAt: new Date().toISOString(),
    },
    {
      id: generateId(), name: 'Spring 10K',
      type: '10k', date: format(subDays(today, -15), 'yyyy-MM-dd'),
      location: 'Central Park', targetTime: '48:00',
      completed: false, createdAt: new Date().toISOString(),
    },
  ];
  races.forEach(saveRace);

  markSeeded();
}
