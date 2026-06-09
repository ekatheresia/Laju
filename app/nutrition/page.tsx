'use client';
import React, { useEffect, useState } from 'react';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Trash2, Droplets } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { NutritionForm } from '@/components/forms/NutritionForm';
import { MacroDonutChart } from '@/components/charts/MacroDonutChart';
import { NutritionChart } from '@/components/charts/NutritionChart';
import { getNutrition, deleteNutrition, saveNutrition, getSettings } from '@/lib/storage';
import { NutritionEntry } from '@/lib/types';
import { getTodayStr, generateId } from '@/lib/utils';

const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const MEAL_LABELS: Record<string, string> = { breakfast: '🌅 Breakfast', lunch: '☀️ Lunch', dinner: '🌙 Dinner', snack: '🍎 Snack' };

export default function NutritionPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [allEntries, setAllEntries] = useState<NutritionEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [defaultMeal, setDefaultMeal] = useState<NutritionEntry['meal']>('breakfast');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setAllEntries(getNutrition());
  }, [refreshKey]);

  const settings = typeof window !== 'undefined' ? getSettings() : null;
  const dayEntries = allEntries.filter((e) => e.date.split('T')[0] === selectedDate);

  const totals = dayEntries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.totalCalories,
      protein: acc.protein + e.totalProtein,
      carbs: acc.carbs + e.totalCarbs,
      fat: acc.fat + e.totalFat,
      water: acc.water + (e.water || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0, water: 0 }
  );

  const goals = {
    calories: settings?.calorieGoal || 2000,
    protein: settings?.proteinGoal || 150,
    carbs: settings?.carbsGoal || 250,
    fat: settings?.fatGoal || 65,
    water: settings?.waterTarget || 2500,
  };

  function pct(val: number, goal: number) {
    return Math.min(100, Math.round((val / goal) * 100));
  }

  function handleDelete(id: string) {
    deleteNutrition(id);
    setRefreshKey((k) => k + 1);
  }

  function addWater(ml: number) {
    const existing = dayEntries.find((e) => e.meal === 'snack' && e.foods.length === 0);
    if (existing) {
      saveNutrition({ ...existing, water: (existing.water || 0) + ml });
    } else {
      saveNutrition({
        id: generateId(),
        date: selectedDate,
        meal: 'snack',
        foods: [],
        totalCalories: 0,
        totalProtein: 0,
        totalCarbs: 0,
        totalFat: 0,
        water: ml,
        createdAt: new Date().toISOString(),
      });
    }
    setRefreshKey((k) => k + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Nutrition</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Log Meal
        </Button>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => setSelectedDate(format(subDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))}>
          <ChevronLeft size={16} />
        </Button>
        <span className="text-sm font-medium text-slate-300 min-w-[160px] text-center">
          {selectedDate === getTodayStr() ? 'Today' : format(parseISO(selectedDate), 'EEE, MMM d, yyyy')}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setSelectedDate(format(addDays(parseISO(selectedDate), 1), 'yyyy-MM-dd'))} disabled={selectedDate >= getTodayStr()}>
          <ChevronRight size={16} />
        </Button>
      </div>

      {/* Macro Summary */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-4">Daily Summary</h3>
        <div className="space-y-3">
          {[
            { label: 'Calories', val: totals.calories, goal: goals.calories, unit: 'kcal', color: 'bg-blue-500' },
            { label: 'Protein', val: totals.protein, goal: goals.protein, unit: 'g', color: 'bg-blue-400' },
            { label: 'Carbs', val: totals.carbs, goal: goals.carbs, unit: 'g', color: 'bg-green-400' },
            { label: 'Fat', val: totals.fat, goal: goals.fat, unit: 'g', color: 'bg-orange-400' },
          ].map((m) => (
            <div key={m.label}>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>{m.label}</span>
                <span>{Math.round(m.val)}{m.unit} / {m.goal}{m.unit}</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full">
                <div className={`h-2 ${m.color} rounded-full transition-all`} style={{ width: `${pct(m.val, m.goal)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Water Tracker */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Droplets size={16} className="text-cyan-400" /> Water Intake
          </h3>
          <span className="text-sm text-cyan-400 font-medium">{totals.water} / {goals.water} ml</span>
        </div>
        <div className="h-2 bg-slate-700 rounded-full mb-3">
          <div className="h-2 bg-cyan-400 rounded-full transition-all" style={{ width: `${pct(totals.water, goals.water)}%` }} />
        </div>
        <div className="flex gap-2">
          {[200, 300, 500].map((ml) => (
            <Button key={ml} variant="secondary" size="sm" onClick={() => addWater(ml)}>+ {ml}ml</Button>
          ))}
        </div>
      </div>

      {/* Meals */}
      <div className="space-y-4">
        {MEAL_ORDER.map((meal) => {
          const mealEntries = dayEntries.filter((e) => e.meal === meal);
          const mealTotal = mealEntries.reduce((s, e) => s + e.totalCalories, 0);
          return (
            <div key={meal} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-slate-100">{MEAL_LABELS[meal]}</h3>
                <div className="flex items-center gap-3">
                  {mealTotal > 0 && <span className="text-xs text-slate-400">{mealTotal} kcal</span>}
                  <Button variant="ghost" size="sm" onClick={() => { setDefaultMeal(meal); setShowForm(true); }}>
                    <Plus size={14} />
                  </Button>
                </div>
              </div>
              {mealEntries.length === 0 ? (
                <p className="text-xs text-slate-500">Nothing logged yet.</p>
              ) : (
                <div className="space-y-2">
                  {mealEntries.map((entry) =>
                    entry.foods.map((food) => (
                      <div key={food.id} className="flex items-center justify-between text-sm py-1 border-b border-slate-700/50 last:border-0">
                        <div>
                          <span className="text-slate-200">{food.name}</span>
                          <span className="text-slate-500 ml-2 text-xs">{food.serving} × {food.quantity}</span>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400">
                          <span>{Math.round(food.calories * food.quantity)} kcal</span>
                          <span className="text-blue-400">{Math.round(food.protein * food.quantity)}g P</span>
                          <span className="text-green-400">{Math.round(food.carbs * food.quantity)}g C</span>
                          <span className="text-orange-400">{Math.round(food.fat * food.quantity)}g F</span>
                          <button onClick={() => handleDelete(entry.id)} className="text-red-400 hover:text-red-300">
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Macro Donut + Nutrition Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Today&apos;s Macros</h3>
          <MacroDonutChart
            protein={totals.protein}
            carbs={totals.carbs}
            fat={totals.fat}
            proteinGoal={goals.protein}
            carbsGoal={goals.carbs}
            fatGoal={goals.fat}
          />
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="text-sm font-semibold text-slate-100 mb-4">Calories (14 days)</h3>
          <div style={{ height: 200 }}>
            <NutritionChart entries={allEntries} calorieGoal={goals.calories} />
          </div>
        </div>
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Log Meal" size="lg">
        <NutritionForm
          onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  );
}
