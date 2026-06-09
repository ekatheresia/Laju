'use client';
import React, { useEffect, useState } from 'react';
import { Dumbbell, Utensils, Moon, Scale, Flame, Zap, Target, TrendingUp, Droplets } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { RaceCountdown } from '@/components/dashboard/RaceCountdown';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { QuickLog } from '@/components/dashboard/QuickLog';
import { WeightChart } from '@/components/charts/WeightChart';
import { WorkoutTypeChart } from '@/components/charts/WorkoutTypeChart';
import {
  getWorkouts, getNutrition, getSleep, getWeightEntries, getRaces, getGoals, getSettings,
} from '@/lib/storage';
import { getTodayStr, getWeekDays, calculateStreak, getLast7Days } from '@/lib/utils';
import { WorkoutEntry, NutritionEntry, SleepEntry, WeightEntry, Race, Goal } from '@/lib/types';
import { format } from 'date-fns';
import { seedSampleData } from '@/lib/sampleData';

export default function DashboardPage() {
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [nutrition, setNutrition] = useState<NutritionEntry[]>([]);
  const [sleep, setSleep] = useState<SleepEntry[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [races, setRaces] = useState<Race[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  function loadData() {
    setWorkouts(getWorkouts());
    setNutrition(getNutrition());
    setSleep(getSleep());
    setWeights(getWeightEntries());
    setRaces(getRaces());
    setGoals(getGoals());
  }

  useEffect(() => {
    seedSampleData();
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const settings = getSettings();
  const today = getTodayStr();
  const weekDays = getWeekDays();
  const last7Days = getLast7Days();
  const weekWorkouts = workouts.filter((w) => weekDays.includes(w.date.split('T')[0]) && w.type !== 'rest');
  const streak = calculateStreak(workouts);

  const todayNutrition = nutrition.filter((n) => n.date.split('T')[0] === today);
  const todayCalories = todayNutrition.reduce((s, n) => s + n.totalCalories, 0);
  const todayProtein = todayNutrition.reduce((s, n) => s + n.totalProtein, 0);
  const todayCarbs = todayNutrition.reduce((s, n) => s + n.totalCarbs, 0);
  const todayFat = todayNutrition.reduce((s, n) => s + n.totalFat, 0);
  const todayWater = todayNutrition.reduce((s, n) => s + (n.water || 0), 0);

  const lastSleep = sleep[0];
  const currentWeight = weights[0];
  const prevWeight = weights[1];
  const weightChange = currentWeight && prevWeight
    ? Math.round((currentWeight.weight - prevWeight.weight) * 10) / 10
    : undefined;

  const last30Days = workouts.filter((w) => {
    const d = new Date(w.date);
    return d >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  });

  const greetingHour = typeof window !== 'undefined' ? new Date().getHours() : 12;
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">
            {greeting}, {settings.name}!
          </h1>
          <p className="text-slate-400 mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
        <div className="flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 rounded-xl px-4 py-2.5">
          <Zap size={18} className="text-orange-400" />
          <span className="text-orange-400 font-black text-xl">{streak}</span>
          <span className="text-slate-400 text-sm">day streak</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="This Week"
          value={weekWorkouts.length}
          unit={`/ ${settings.weeklyWorkoutTarget || 5}`}
          icon={Dumbbell}
          iconColor="#3b82f6"
          subtitle="workouts completed"
        />
        <StatCard
          title="Today's Calories"
          value={todayCalories}
          unit={`/ ${settings.calorieGoal}`}
          icon={Flame}
          iconColor="#f97316"
          subtitle="kcal consumed"
          trend={todayCalories > 0 ? Math.round(((todayCalories / settings.calorieGoal) - 1) * 100) : undefined}
          trendLabel="%"
        />
        <StatCard
          title="Last Night's Sleep"
          value={lastSleep ? lastSleep.duration.toFixed(1) : '--'}
          unit="hrs"
          icon={Moon}
          iconColor="#a855f7"
          subtitle={lastSleep ? `Quality: ${lastSleep.quality}/10` : 'No data yet'}
        />
        <StatCard
          title="Current Weight"
          value={currentWeight ? currentWeight.weight.toFixed(1) : '--'}
          unit="kg"
          icon={Scale}
          iconColor="#22c55e"
          trend={weightChange}
          trendLabel="kg"
          subtitle={currentWeight?.bodyFat ? `${currentWeight.bodyFat}% body fat` : 'No data yet'}
        />
      </div>

      {/* Race Countdown + Nutrition */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-1">
          <RaceCountdown races={races} />
        </div>
        <div className="lg:col-span-2 rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Utensils size={16} className="text-green-400" />
            <h3 className="text-sm font-semibold text-slate-100">Today&apos;s Nutrition</h3>
          </div>
          {todayNutrition.length === 0 ? (
            <p className="text-sm text-slate-500">No meals logged yet today. Use Quick Log to add one.</p>
          ) : (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-400">Calories</span>
                  <span className="text-slate-100 font-semibold">{todayCalories} / {settings.calorieGoal} kcal</span>
                </div>
                <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                  <div className="h-full rounded-full bg-orange-400 transition-all" style={{ width: `${Math.min(100, (todayCalories / settings.calorieGoal) * 100)}%` }} />
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Protein', val: todayProtein, goal: settings.proteinGoal, color: '#3b82f6' },
                  { label: 'Carbs', val: todayCarbs, goal: settings.carbsGoal, color: '#22c55e' },
                  { label: 'Fat', val: todayFat, goal: settings.fatGoal, color: '#f97316' },
                  { label: 'Water', val: todayWater, goal: settings.waterTarget || 2500, color: '#06b6d4', unit: 'ml' },
                ].map((m) => (
                  <div key={m.label} className="text-center">
                    <div className="text-sm font-bold" style={{ color: m.color }}>
                      {Math.round(m.val)}{m.unit || 'g'}
                    </div>
                    <div className="text-xs text-slate-500">{m.label}</div>
                    <div className="h-1.5 rounded-full bg-slate-700 mt-1 overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (m.val / (m.goal || 1)) * 100)}%`, backgroundColor: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp size={16} className="text-blue-400" />
            <h3 className="text-sm font-semibold text-slate-100">Weight Trend (30 days)</h3>
          </div>
          <div style={{ height: 200 }}>
            <WeightChart entries={weights} goalWeight={settings.weightGoal} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Dumbbell size={16} className="text-purple-400" />
            <h3 className="text-sm font-semibold text-slate-100">Workout Types (30 days)</h3>
          </div>
          <div style={{ height: 200 }}>
            <WorkoutTypeChart workouts={last30Days} />
          </div>
        </div>
      </div>

      {/* Goals Progress */}
      {goals.filter((g) => !g.completed).length > 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target size={16} className="text-green-400" />
            <h3 className="text-sm font-semibold text-slate-100">Active Goals</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.filter((g) => !g.completed).slice(0, 6).map((g) => {
              const pct = g.targetValue && g.currentValue !== undefined
                ? Math.min(100, Math.round((g.currentValue / g.targetValue) * 100))
                : 0;
              return (
                <div key={g.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-300 font-medium truncate mr-2">{g.title}</span>
                    <span className="text-blue-400 font-bold flex-shrink-0">{pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  {g.targetValue !== undefined && g.currentValue !== undefined && (
                    <div className="text-xs text-slate-500 mt-1">
                      {g.currentValue} / {g.targetValue} {g.unit}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RecentActivity workouts={workouts} />
        </div>
        <div>
          <QuickLog onUpdate={() => setRefreshKey((k) => k + 1)} />
        </div>
      </div>
    </div>
  );
}
