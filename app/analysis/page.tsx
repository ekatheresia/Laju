'use client';
import React, { useEffect, useState } from 'react';
import { subDays, format } from 'date-fns';
import { WeightChart } from '@/components/charts/WeightChart';
import { WorkoutVolumeChart } from '@/components/charts/WorkoutVolumeChart';
import { WorkoutTypeChart } from '@/components/charts/WorkoutTypeChart';
import { SleepChart } from '@/components/charts/SleepChart';
import { NutritionChart } from '@/components/charts/NutritionChart';
import { getWorkouts, getNutrition, getSleep, getWeightEntries, getSettings } from '@/lib/storage';
import { WorkoutEntry, NutritionEntry, SleepEntry, WeightEntry } from '@/lib/types';
import { calculateStreak } from '@/lib/utils';

type Range = '7d' | '30d' | '90d' | 'all';

export default function AnalysisPage() {
  const [range, setRange] = useState<Range>('30d');
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [nutrition, setNutrition] = useState<NutritionEntry[]>([]);
  const [sleep, setSleep] = useState<SleepEntry[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);

  useEffect(() => {
    setWorkouts(getWorkouts());
    setNutrition(getNutrition());
    setSleep(getSleep());
    setWeights(getWeightEntries());
  }, []);

  const settings = typeof window !== 'undefined' ? getSettings() : null;

  function filterByRange<T extends { date: string }>(items: T[]): T[] {
    if (range === 'all') return items;
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const cutoff = subDays(new Date(), days);
    return items.filter((i) => new Date(i.date) >= cutoff);
  }

  const filteredWorkouts = filterByRange(workouts);
  const filteredNutrition = filterByRange(nutrition);
  const filteredSleep = filterByRange(sleep);
  const filteredWeights = filterByRange(weights);

  const activeWorkouts = filteredWorkouts.filter((w) => w.type !== 'rest');
  const dayCount = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : Math.max(1, filteredWorkouts.length);
  const weekCount = Math.max(1, dayCount / 7);
  const avgWorkoutsPerWeek = (activeWorkouts.length / weekCount).toFixed(1);

  const avgSleep = filteredSleep.length > 0
    ? (filteredSleep.reduce((s, e) => s + e.duration, 0) / filteredSleep.length).toFixed(1)
    : null;

  const avgCalories = filteredNutrition.length > 0
    ? Math.round(filteredNutrition.reduce((s, e) => s + e.totalCalories, 0) / Math.max(1, dayCount))
    : null;
  const avgProtein = filteredNutrition.length > 0
    ? Math.round(filteredNutrition.reduce((s, e) => s + e.totalProtein, 0) / Math.max(1, dayCount))
    : null;
  const avgCarbs = filteredNutrition.length > 0
    ? Math.round(filteredNutrition.reduce((s, e) => s + e.totalCarbs, 0) / Math.max(1, dayCount))
    : null;
  const avgFat = filteredNutrition.length > 0
    ? Math.round(filteredNutrition.reduce((s, e) => s + e.totalFat, 0) / Math.max(1, dayCount))
    : null;

  const streak = calculateStreak(workouts);
  const sleepDays = range === '7d' ? 7 : 14;
  const nutritionDays = range === '7d' ? 7 : 14;

  const rangeLabels: Record<Range, string> = {
    '7d': 'Last 7 Days', '30d': 'Last 30 Days', '90d': 'Last 90 Days', 'all': 'All Time',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Analysis</h1>
        <div className="flex gap-2">
          {(['7d', '30d', '90d', 'all'] as Range[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                range === r
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              {r === 'all' ? 'All' : r.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Insights */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-3">Insights — {rangeLabels[range]}</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-400">{avgWorkoutsPerWeek}</div>
            <div className="text-xs text-slate-400">avg workouts/week</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">{avgSleep ? `${avgSleep}h` : '--'}</div>
            <div className="text-xs text-slate-400">avg sleep/night</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-400">{avgCalories ? `${avgCalories}` : '--'}</div>
            <div className="text-xs text-slate-400">avg calories/day</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-400">{streak}</div>
            <div className="text-xs text-slate-400">day workout streak</div>
          </div>
        </div>
        {avgCalories && (
          <div className="mt-4 p-3 rounded-lg bg-slate-700/50 text-sm text-slate-300 space-y-1">
            <p>📊 You averaged <strong className="text-blue-400">{avgWorkoutsPerWeek} workouts/week</strong> over this period.</p>
            {avgSleep && <p>😴 Your average sleep was <strong className="text-purple-400">{avgSleep} hours</strong> per night.</p>}
            {avgProtein && <p>🥩 Daily macros avg: <strong className="text-blue-400">{avgProtein}g protein</strong>, <strong className="text-green-400">{avgCarbs}g carbs</strong>, <strong className="text-orange-400">{avgFat}g fat</strong>.</p>}
          </div>
        )}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Weight Trend</h3>
          <div style={{ height: 220 }}>
            <WeightChart entries={filteredWeights} goalWeight={settings?.weightGoal} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Weekly Volume</h3>
          <div style={{ height: 220 }}>
            <WorkoutVolumeChart workouts={filteredWorkouts} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Workout Distribution</h3>
          <div style={{ height: 220 }}>
            <WorkoutTypeChart workouts={filteredWorkouts} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Sleep Quality</h3>
          <div style={{ height: 220 }}>
            <SleepChart entries={filteredSleep} sleepGoal={settings?.sleepGoal} days={sleepDays} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Nutrition Trend</h3>
          <div style={{ height: 220 }}>
            <NutritionChart entries={filteredNutrition} calorieGoal={settings?.calorieGoal} days={nutritionDays} />
          </div>
        </div>
      </div>
    </div>
  );
}
