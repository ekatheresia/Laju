import { format, parseISO, differenceInDays, startOfWeek, endOfWeek, eachDayOfInterval, subDays } from 'date-fns';
import { WorkoutEntry, NutritionEntry, SleepEntry, WeightEntry } from './types';

export function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export function formatDate(dateStr: string, fmt = 'MMM d, yyyy'): string {
  try {
    return format(parseISO(dateStr), fmt);
  } catch {
    return dateStr;
  }
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function formatPace(pace: string | undefined): string {
  return pace || '--';
}

export function getDaysUntil(dateStr: string): number {
  return differenceInDays(parseISO(dateStr), new Date());
}

export function getTodayStr(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function getWeekDays(): string[] {
  const start = startOfWeek(new Date(), { weekStartsOn: 1 });
  const end = endOfWeek(new Date(), { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map((d) => format(d, 'yyyy-MM-dd'));
}

export function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) =>
    format(subDays(new Date(), 6 - i), 'yyyy-MM-dd')
  );
}

export function getLast30Days(): string[] {
  return Array.from({ length: 30 }, (_, i) =>
    format(subDays(new Date(), 29 - i), 'yyyy-MM-dd')
  );
}

export function calculateStreak(workouts: WorkoutEntry[]): number {
  if (!workouts.length) return 0;
  const today = getTodayStr();
  const sorted = [...workouts].sort((a, b) => b.date.localeCompare(a.date));
  const uniqueDays = [...new Set(sorted.map((w) => w.date.split('T')[0]))];

  let streak = 0;
  let current = today;

  for (const day of uniqueDays) {
    if (day === current || day === format(subDays(parseISO(current), 1), 'yyyy-MM-dd')) {
      streak++;
      current = day;
    } else if (streak === 0 && differenceInDays(parseISO(today), parseISO(day)) <= 1) {
      streak++;
      current = day;
    } else {
      break;
    }
  }
  return streak;
}

export function getWorkoutTypeColor(type: string): string {
  const colors: Record<string, string> = {
    strength: '#3b82f6',
    cardio: '#22c55e',
    hiit: '#f97316',
    yoga: '#a855f7',
    pilates: '#ec4899',
    running: '#22c55e',
    cycling: '#06b6d4',
    swimming: '#0ea5e9',
    rest: '#64748b',
    other: '#94a3b8',
  };
  return colors[type] || '#94a3b8';
}

export function getWorkoutTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    strength: 'Strength',
    cardio: 'Cardio',
    hiit: 'HIIT',
    yoga: 'Yoga',
    pilates: 'Pilates',
    running: 'Running',
    cycling: 'Cycling',
    swimming: 'Swimming',
    rest: 'Rest Day',
    other: 'Other',
  };
  return labels[type] || type;
}

export function calcBMI(weight: number, heightCm: number): number {
  const h = heightCm / 100;
  return Math.round((weight / (h * h)) * 10) / 10;
}

export function getSleepQualityLabel(quality: number): string {
  if (quality >= 9) return 'Excellent';
  if (quality >= 7) return 'Good';
  if (quality >= 5) return 'Fair';
  if (quality >= 3) return 'Poor';
  return 'Very Poor';
}

export function getSleepQualityColor(quality: number): string {
  if (quality >= 8) return '#22c55e';
  if (quality >= 6) return '#84cc16';
  if (quality >= 4) return '#f97316';
  return '#ef4444';
}

export function aggregateNutritionForDay(entries: NutritionEntry[], date: string) {
  const dayEntries = entries.filter((e) => e.date.split('T')[0] === date);
  return {
    calories: dayEntries.reduce((s, e) => s + e.totalCalories, 0),
    protein: dayEntries.reduce((s, e) => s + e.totalProtein, 0),
    carbs: dayEntries.reduce((s, e) => s + e.totalCarbs, 0),
    fat: dayEntries.reduce((s, e) => s + e.totalFat, 0),
    water: dayEntries.reduce((s, e) => s + ((e as NutritionEntry & { water?: number }).water ?? 0), 0),
  };
}

export function getSampleWorkouts(): WorkoutEntry[] {
  const today = new Date();
  return [
    {
      id: 'sample-w1',
      date: format(subDays(today, 1), 'yyyy-MM-dd'),
      type: 'strength',
      name: 'Upper Body Push',
      exercises: [
        { id: 'e1', name: 'Bench Press', sets: [{ id: 's1', reps: 8, weight: 80 }, { id: 's2', reps: 8, weight: 80 }, { id: 's3', reps: 6, weight: 85 }], muscleGroup: 'chest' },
        { id: 'e2', name: 'Overhead Press', sets: [{ id: 's4', reps: 10, weight: 50 }, { id: 's5', reps: 10, weight: 50 }], muscleGroup: 'shoulders' },
      ],
      duration: 60,
      calories: 350,
      notes: 'Felt strong today',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-w2',
      date: format(subDays(today, 2), 'yyyy-MM-dd'),
      type: 'running',
      name: 'Morning Run',
      exercises: [],
      duration: 45,
      calories: 420,
      notes: '8km easy run',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-w3',
      date: format(subDays(today, 3), 'yyyy-MM-dd'),
      type: 'strength',
      name: 'Lower Body',
      exercises: [
        { id: 'e3', name: 'Squat', sets: [{ id: 's6', reps: 5, weight: 100 }, { id: 's7', reps: 5, weight: 100 }, { id: 's8', reps: 5, weight: 105 }], muscleGroup: 'legs' },
        { id: 'e4', name: 'Romanian Deadlift', sets: [{ id: 's9', reps: 8, weight: 90 }, { id: 's10', reps: 8, weight: 90 }], muscleGroup: 'hamstrings' },
      ],
      duration: 55,
      calories: 380,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-w4',
      date: format(subDays(today, 5), 'yyyy-MM-dd'),
      type: 'cycling',
      name: 'Bike Ride',
      exercises: [],
      duration: 90,
      calories: 650,
      notes: '35km ride',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'sample-w5',
      date: format(subDays(today, 7), 'yyyy-MM-dd'),
      type: 'hiit',
      name: 'HIIT Intervals',
      exercises: [],
      duration: 30,
      calories: 400,
      createdAt: new Date().toISOString(),
    },
  ];
}

export function getSampleWeightEntries(): WeightEntry[] {
  const today = new Date();
  return Array.from({ length: 14 }, (_, i) => ({
    id: `sample-wt${i}`,
    date: format(subDays(today, 13 - i), 'yyyy-MM-dd'),
    weight: 78 - i * 0.1 + (Math.random() - 0.5) * 0.4,
    bodyFat: 18 - i * 0.05 + (Math.random() - 0.5) * 0.3,
    muscleMass: 62 + i * 0.02 + (Math.random() - 0.5) * 0.2,
    createdAt: new Date().toISOString(),
  }));
}

export function getSampleSleepEntries(): SleepEntry[] {
  const today = new Date();
  const qualities = [7, 8, 6, 9, 7, 5, 8] as Array<1|2|3|4|5>;
  return Array.from({ length: 7 }, (_, i) => ({
    id: `sample-sl${i}`,
    date: format(subDays(today, 6 - i), 'yyyy-MM-dd'),
    bedTime: '22:30',
    wakeTime: '06:30',
    duration: 7 + Math.random() * 1.5,
    quality: Math.min(5, Math.ceil(qualities[i] / 2)) as 1|2|3|4|5,
    createdAt: new Date().toISOString(),
  }));
}
