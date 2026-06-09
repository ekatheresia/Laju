'use client';
import React, { useEffect, useState } from 'react';
import { format, startOfWeek, endOfWeek, addWeeks, subWeeks, parseISO, isWithinInterval } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, Trash2, Dumbbell } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { WorkoutForm } from '@/components/forms/WorkoutForm';
import { getWorkouts, deleteWorkout, saveWorkout } from '@/lib/storage';
import { WorkoutEntry } from '@/lib/types';
import { formatDuration, getWorkoutTypeColor, getWorkoutTypeLabel, generateId, getTodayStr } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

export default function ExercisePage() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editEntry, setEditEntry] = useState<WorkoutEntry | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setWorkouts(getWorkouts());
  }, [refreshKey]);

  const baseWeek = addWeeks(new Date(), weekOffset);
  const weekStart = startOfWeek(baseWeek, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(baseWeek, { weekStartsOn: 1 });

  const weekWorkouts = workouts.filter((w) => {
    try {
      const d = parseISO(w.date);
      return isWithinInterval(d, { start: weekStart, end: weekEnd });
    } catch { return false; }
  });

  const activeWorkouts = weekWorkouts.filter((w) => w.type !== 'rest');
  const totalDuration = activeWorkouts.reduce((s, w) => s + w.duration, 0);

  function handleDelete(id: string) {
    if (confirm('Delete this workout?')) {
      deleteWorkout(id);
      setRefreshKey((k) => k + 1);
    }
  }

  function handleRestDay() {
    const today = getTodayStr();
    const existing = workouts.find((w) => w.date === today && w.type === 'rest');
    if (existing) {
      deleteWorkout(existing.id);
    } else {
      saveWorkout({
        id: generateId(),
        date: today,
        type: 'rest',
        name: 'Rest Day',
        exercises: [],
        duration: 0,
        createdAt: new Date().toISOString(),
      });
    }
    setRefreshKey((k) => k + 1);
  }

  const todayStr = getTodayStr();
  const isRestDay = workouts.some((w) => w.date === todayStr && w.type === 'rest');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Exercise</h1>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleRestDay}>
            {isRestDay ? '✓ Rest Day' : 'Log Rest Day'}
          </Button>
          <Button size="sm" onClick={() => { setEditEntry(undefined); setShowForm(true); }}>
            <Plus size={16} /> Log Workout
          </Button>
        </div>
      </div>

      {/* Week navigator */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => setWeekOffset((o) => o - 1)}>
          <ChevronLeft size={16} />
        </Button>
        <span className="text-sm font-medium text-slate-300 min-w-[200px] text-center">
          {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d, yyyy')}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setWeekOffset((o) => o + 1)} disabled={weekOffset >= 0}>
          <ChevronRight size={16} />
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-3xl font-bold text-blue-400">{activeWorkouts.length}</div>
          <div className="text-xs text-slate-400 mt-1">Sessions This Week</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-3xl font-bold text-green-400">{formatDuration(totalDuration)}</div>
          <div className="text-xs text-slate-400 mt-1">Total Duration</div>
        </div>
      </div>

      {/* Workout List */}
      <div className="space-y-3">
        {weekWorkouts.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center">
            <Dumbbell size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No workouts this week. Start logging!</p>
          </div>
        ) : (
          weekWorkouts.map((w) => (
            <div key={w.id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge color={getWorkoutTypeColor(w.type)}>{getWorkoutTypeLabel(w.type)}</Badge>
                    <span className="text-sm text-slate-400">{format(parseISO(w.date), 'EEE, MMM d')}</span>
                  </div>
                  <h3 className="font-semibold text-slate-100">{w.name}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-400">
                    {w.type !== 'rest' && (
                      <>
                        <span>{formatDuration(w.duration)}</span>
                        {w.exercises.length > 0 && <span>{w.exercises.length} exercises</span>}
                        {w.calories && <span>🔥 {w.calories} kcal</span>}
                        {w.distance && <span>📍 {w.distance} km</span>}
                      </>
                    )}
                  </div>
                  {w.notes && <p className="text-xs text-slate-500 mt-2">{w.notes}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(w.id)}>
                  <Trash2 size={14} className="text-red-400" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editEntry ? 'Edit Workout' : 'Log Workout'} size="lg">
        <WorkoutForm
          onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowForm(false)}
          entry={editEntry}
        />
      </Modal>
    </div>
  );
}
