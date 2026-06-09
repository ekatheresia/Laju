'use client';
import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { SleepEntry } from '@/lib/types';
import { format, parseISO, subDays } from 'date-fns';

interface Props { entries: SleepEntry[]; sleepGoal?: number; days?: number }

export function SleepChart({ entries, sleepGoal = 8, days = 14 }: Props) {
  const data = Array.from({ length: days }, (_, i) => {
    const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd');
    const entry = entries.find((e) => e.date.split('T')[0] === date);
    return {
      date: format(parseISO(date), 'MMM d'),
      duration: entry ? Math.round(entry.duration * 10) / 10 : null,
      quality: entry ? entry.quality : null,
    };
  });

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
        <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} interval={1} />
        <YAxis yAxisId="left" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 12]} />
        <YAxis yAxisId="right" orientation="right" tick={{ fill: '#94a3b8', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 10]} />
        {sleepGoal && (
          <ReferenceLine yAxisId="left" y={sleepGoal} stroke="#a855f7" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#a855f7', fontSize: 11 }} />
        )}
        <Tooltip
          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
          labelStyle={{ color: '#94a3b8' }}
          cursor={{ fill: 'rgba(168,85,247,0.1)' }}
        />
        <Bar yAxisId="left" dataKey="duration" fill="#a855f7" radius={[4, 4, 0, 0]} name="Hours" />
        <Line yAxisId="right" type="monotone" dataKey="quality" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 3 }} name="Quality (1-10)" />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
