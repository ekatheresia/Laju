'use client';
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { WorkoutEntry } from '@/lib/types';
import { format, parseISO, startOfWeek, endOfWeek, eachWeekOfInterval, subWeeks } from 'date-fns';

interface Props { workouts: WorkoutEntry[] }

export function WorkoutVolumeChart({ workouts }: Props) {
  const end = new Date();
  const start = subWeeks(end, 7);
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 });

  const data = weeks.map((weekStart) => {
    const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
    const weekWorkouts = workouts.filter((w) => {
      const d = parseISO(w.date);
      return d >= weekStart && d <= weekEnd;
    });
    return {
      week: format(weekStart, 'MMM d'),
      sessions: weekWorkouts.filter((w) => w.type !== 'rest').length,
      minutes: weekWorkouts.reduce((s, w) => s + w.duration, 0),
      calories: weekWorkouts.reduce((s, w) => s + (w.calories || 0), 0),
    };
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="week" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
          labelStyle={{ color: '#94a3b8' }}
          cursor={{ fill: 'rgba(59,130,246,0.1)' }}
        />
        <Bar dataKey="sessions" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Sessions" />
        <Bar dataKey="minutes" fill="#22c55e" radius={[4, 4, 0, 0]} name="Minutes" />
      </BarChart>
    </ResponsiveContainer>
  );
}
