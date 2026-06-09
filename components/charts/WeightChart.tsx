'use client';
import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { WeightEntry } from '@/lib/types';
import { format, parseISO } from 'date-fns';

interface Props {
  entries: WeightEntry[];
  mini?: boolean;
  goalWeight?: number;
}

export function WeightChart({ entries, mini = false, goalWeight }: Props) {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const data = sorted.map((e) => ({
    date: format(parseISO(e.date), mini ? 'MM/dd' : 'MMM d'),
    weight: Math.round(e.weight * 10) / 10,
    bodyFat: e.bodyFat ? Math.round(e.bodyFat * 10) / 10 : undefined,
  }));

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-slate-500 text-sm">
        No weight data yet
      </div>
    );
  }

  if (mini) {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 0 }}>
          <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} dot={false} />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
            labelStyle={{ color: '#94a3b8' }}
            itemStyle={{ color: '#3b82f6' }}
          />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={false}
          tickLine={false}
          domain={['auto', 'auto']}
          tickFormatter={(v) => `${v}`}
        />
        {goalWeight && (
          <ReferenceLine y={goalWeight} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#22c55e', fontSize: 11 }} />
        )}
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
          labelStyle={{ color: '#94a3b8' }}
          itemStyle={{ color: '#3b82f6' }}
          formatter={(value: number) => [`${value} kg`, 'Weight']}
        />
        <Line type="monotone" dataKey="weight" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} activeDot={{ r: 5 }} />
        <Line type="monotone" dataKey="bodyFat" stroke="#a855f7" strokeWidth={2} dot={{ fill: '#a855f7', r: 3 }} activeDot={{ r: 5 }} name="Body Fat %" />
      </LineChart>
    </ResponsiveContainer>
  );
}
