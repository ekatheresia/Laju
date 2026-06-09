'use client';
import React, { useState } from 'react';
import { Input, Select, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { NutritionEntry, FoodItem } from '@/lib/types';
import { saveNutrition } from '@/lib/storage';
import { generateId, getTodayStr } from '@/lib/utils';
import { Plus, Trash2 } from 'lucide-react';

interface Props { onSave: () => void; onCancel: () => void; entry?: NutritionEntry }

const mealOptions = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
];

function emptyFood(): FoodItem {
  return { id: generateId(), name: '', calories: 0, protein: 0, carbs: 0, fat: 0, serving: '1 serving', quantity: 1 };
}

export function NutritionForm({ onSave, onCancel, entry }: Props) {
  const [meal, setMeal] = useState(entry?.meal || 'breakfast');
  const [date, setDate] = useState(entry?.date?.split('T')[0] || getTodayStr());
  const [foods, setFoods] = useState<FoodItem[]>(entry?.foods || [emptyFood()]);
  const [water, setWater] = useState(String(entry?.water || ''));
  const [notes, setNotes] = useState(entry?.notes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function updateFood(id: string, field: keyof FoodItem, value: string) {
    setFoods(foods.map((f) => f.id === id ? { ...f, [field]: ['name', 'serving'].includes(field) ? value : Number(value) } : f));
  }

  function removeFood(id: string) {
    if (foods.length > 1) setFoods(foods.filter((f) => f.id !== id));
  }

  const totals = foods.reduce((acc, f) => ({
    calories: acc.calories + (f.calories * f.quantity),
    protein: acc.protein + (f.protein * f.quantity),
    carbs: acc.carbs + (f.carbs * f.quantity),
    fat: acc.fat + (f.fat * f.quantity),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (foods.some((f) => !f.name.trim())) errs.foods = 'All foods need a name';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const nutrition: NutritionEntry = {
      id: entry?.id || generateId(),
      date,
      meal: meal as NutritionEntry['meal'],
      foods,
      totalCalories: Math.round(totals.calories),
      totalProtein: Math.round(totals.protein),
      totalCarbs: Math.round(totals.carbs),
      totalFat: Math.round(totals.fat),
      water: water ? Number(water) : undefined,
      notes: notes.trim() || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveNutrition(nutrition);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Select label="Meal" value={meal} onChange={(e) => setMeal(e.target.value as NutritionEntry['meal'])} options={mealOptions} />
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">Foods</label>
        {errors.foods && <p className="text-xs text-red-400 mb-2">{errors.foods}</p>}
        <div className="space-y-3 border border-slate-700 rounded-lg p-3">
          {foods.map((food, fi) => (
            <div key={food.id} className="space-y-2">
              {fi > 0 && <div className="border-t border-slate-700" />}
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Food name"
                  value={food.name}
                  onChange={(e) => updateFood(food.id, 'name', e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="Qty"
                  type="number" min="0.1" step="0.1"
                  value={String(food.quantity)}
                  onChange={(e) => updateFood(food.id, 'quantity', e.target.value)}
                  className="w-16"
                />
                <Button type="button" variant="danger" size="sm" onClick={() => removeFood(food.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <Input type="number" min="0" placeholder="kcal" label="Cal"
                  value={String(food.calories)} onChange={(e) => updateFood(food.id, 'calories', e.target.value)} />
                <Input type="number" min="0" step="0.1" placeholder="g" label="Protein"
                  value={String(food.protein)} onChange={(e) => updateFood(food.id, 'protein', e.target.value)} />
                <Input type="number" min="0" step="0.1" placeholder="g" label="Carbs"
                  value={String(food.carbs)} onChange={(e) => updateFood(food.id, 'carbs', e.target.value)} />
                <Input type="number" min="0" step="0.1" placeholder="g" label="Fat"
                  value={String(food.fat)} onChange={(e) => updateFood(food.id, 'fat', e.target.value)} />
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => setFoods([...foods, emptyFood()])}>
            <Plus size={14} /> Add Food
          </Button>
        </div>
      </div>

      {/* Totals */}
      <div className="bg-slate-700/50 rounded-lg p-3 grid grid-cols-4 gap-3 text-center text-sm">
        <div><div className="font-bold text-slate-100">{Math.round(totals.calories)}</div><div className="text-xs text-slate-400">kcal</div></div>
        <div><div className="font-bold text-blue-400">{Math.round(totals.protein)}g</div><div className="text-xs text-slate-400">protein</div></div>
        <div><div className="font-bold text-green-400">{Math.round(totals.carbs)}g</div><div className="text-xs text-slate-400">carbs</div></div>
        <div><div className="font-bold text-orange-400">{Math.round(totals.fat)}g</div><div className="text-xs text-slate-400">fat</div></div>
      </div>

      <Input label="Water (ml)" type="number" min="0" placeholder="Optional" value={water} onChange={(e) => setWater(e.target.value)} />
      <TextArea label="Notes" placeholder="Optional" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Meal</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
