'use client';
import React from 'react';
import { WorkoutEntry } from '@/lib/types';
import { formatDate, formatDuration, getWorkoutTypeColor, getWorkoutTypeLabel } from '@/lib/utils';
import { Dumbbell, Clock, Flame } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

interface Props { workouts: WorkoutEntry[] }

export function RecentActivity({ workouts }: Props) {
  const recent = workouts.slice(0, 5);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
      <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
        <Dumbbell size={16} className="text-blue-400" />
        Recent Activity
      </h3>
      {recent.length === 0 ? (
        <p className="text-sm text-slate-500">No workouts logged yet. Start tracking!</p>
      ) : (
        <ul className="space-y-2">
          {recent.map((w) => (
            <li key={w.id} className="flex items-center justify-between py-2 border-b border-slate-700/50 last:border-0">
              <div className="flex items-center gap-3">
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getWorkoutTypeColor(w.type) }}
                />
                <div>
                  <p className="text-sm font-medium text-slate-200">{w.name}</p>
                  <p className="text-xs text-slate-500">{formatDate(w.date, 'EEE, MMM d')}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock size={11} /> {formatDuration(w.duration)}</span>
                {w.calories && <span className="flex items-center gap-1"><Flame size={11} className="text-orange-400" /> {w.calories}</span>}
                <Badge color={getWorkoutTypeColor(w.type)}>{getWorkoutTypeLabel(w.type)}</Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
