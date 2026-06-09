'use client';
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { NutritionEntry } from '@/lib/types';
import { format, parseISO, subDays } from 'date-fns';

interface Props {
  entries: NutritionEntry[];
  calorieGoal?: number;
  days?: number;
}

export function NutritionChart({ entries, calorieGoal = 2000, days = 14 }: Props) {
  const data = Array.from({ length: days }, (_, i) => {
    const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd');
    const dayEntries = entries.filter((e) => e.date.split('T')[0] === date);
    return {
      date: format(parseISO(date), 'MMM d'),
      calories: dayEntries.reduce((s, e) => s + e.totalCalories, 0),
      protein: dayEntries.reduce((s, e) => s + e.totalProtein, 0),
      carbs: dayEntries.reduce((s, e) => s + e.totalCarbs, 0),
      fat: dayEntries.reduce((s, e) => s + e.totalFat, 0),
    };
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} interval={1} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        {calorieGoal && (
          <ReferenceLine y={calorieGoal} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#22c55e', fontSize: 11, position: 'right' }} />
        )}
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
          labelStyle={{ color: '#94a3b8' }}
          cursor={{ fill: 'rgba(34,197,94,0.1)' }}
        />
        <Bar dataKey="calories" fill="#22c55e" radius={[4, 4, 0, 0]} name="Calories" />
      </BarChart>
    </ResponsiveContainer>
  );
}
