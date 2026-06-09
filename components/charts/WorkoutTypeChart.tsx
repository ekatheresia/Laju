'use client';
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { WorkoutEntry } from '@/lib/types';
import { getWorkoutTypeColor, getWorkoutTypeLabel } from '@/lib/utils';

interface Props { workouts: WorkoutEntry[] }

export function WorkoutTypeChart({ workouts }: Props) {
  const counts: Record<string, number> = {};
  for (const w of workouts) {
    if (w.type !== 'rest') {
      counts[w.type] = (counts[w.type] || 0) + 1;
    }
  }
  const data = Object.entries(counts).map(([type, count]) => ({
    name: getWorkoutTypeLabel(type),
    value: count,
    color: getWorkoutTypeColor(type),
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 text-sm">
        No workout data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
          itemStyle={{ color: '#f1f5f9' }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
