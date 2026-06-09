'use client';
import React, { useState } from 'react';
import { Input, Select, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { WorkoutEntry, ExerciseSet } from '@/lib/types';
import { saveWorkout } from '@/lib/storage';
import { generateId, getTodayStr } from '@/lib/utils';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  onSave: () => void;
  onCancel: () => void;
  entry?: WorkoutEntry;
}

const workoutTypes = [
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'hiit', label: 'HIIT' },
  { value: 'running', label: 'Running' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'swimming', label: 'Swimming' },
  { value: 'yoga', label: 'Yoga' },
  { value: 'pilates', label: 'Pilates' },
  { value: 'rest', label: 'Rest Day' },
  { value: 'other', label: 'Other' },
];

export function WorkoutForm({ onSave, onCancel, entry }: Props) {
  const [type, setType] = useState(entry?.type || 'strength');
  const [name, setName] = useState(entry?.name || '');
  const [date, setDate] = useState(entry?.date?.split('T')[0] || getTodayStr());
  const [duration, setDuration] = useState(String(entry?.duration || ''));
  const [distance, setDistance] = useState(String(entry?.distance || ''));
  const [pace, setPace] = useState(entry?.pace || '');
  const [calories, setCalories] = useState(String(entry?.calories || ''));
  const [heartRate, setHeartRate] = useState(String(entry?.heartRateAvg || ''));
  const [notes, setNotes] = useState(entry?.notes || '');
  const [exercises, setExercises] = useState(entry?.exercises || []);
  const [showExercises, setShowExercises] = useState(type === 'strength');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isStrength = type === 'strength';
  const isCardio = ['running', 'cycling', 'swimming', 'cardio'].includes(type);

  function addExercise() {
    setExercises([...exercises, {
      id: generateId(),
      name: '',
      sets: [{ id: generateId(), reps: 8, weight: 0 }],
      muscleGroup: '',
    }]);
  }

  function removeExercise(id: string) {
    setExercises(exercises.filter((e) => e.id !== id));
  }

  function updateExercise(id: string, field: string, value: string) {
    setExercises(exercises.map((e) => e.id === id ? { ...e, [field]: value } : e));
  }

  function addSet(exerciseId: string) {
    setExercises(exercises.map((e) => e.id === exerciseId
      ? { ...e, sets: [...e.sets, { id: generateId(), reps: 8, weight: 0 }] }
      : e));
  }

  function removeSet(exerciseId: string, setId: string) {
    setExercises(exercises.map((e) => e.id === exerciseId
      ? { ...e, sets: e.sets.filter((s) => s.id !== setId) }
      : e));
  }

  function updateSet(exerciseId: string, setId: string, field: keyof ExerciseSet, value: string) {
    setExercises(exercises.map((e) => e.id === exerciseId
      ? { ...e, sets: e.sets.map((s) => s.id === setId ? { ...s, [field]: Number(value) } : s) }
      : e));
  }

  function validate() {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Name is required';
    if (!duration || Number(duration) <= 0) errs.duration = 'Duration must be > 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    const workout: WorkoutEntry = {
      id: entry?.id || generateId(),
      date,
      type: type as WorkoutEntry['type'],
      name: name.trim(),
      exercises: isStrength ? exercises : [],
      duration: Number(duration),
      distance: distance ? Number(distance) : undefined,
      pace: pace || undefined,
      calories: calories ? Number(calories) : undefined,
      heartRateAvg: heartRate ? Number(heartRate) : undefined,
      notes: notes.trim() || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveWorkout(workout);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Type"
          value={type}
          onChange={(e) => {
            setType(e.target.value as WorkoutEntry['type']);
            setShowExercises(e.target.value === 'strength');
          }}
          options={workoutTypes}
        />
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <Input
        label="Workout Name"
        placeholder="e.g., Upper Body Push"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Duration (min)"
          type="number"
          min="1"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          error={errors.duration}
        />
        <Input
          label="Calories Burned"
          type="number"
          min="0"
          placeholder="Optional"
          value={calories}
          onChange={(e) => setCalories(e.target.value)}
        />
      </div>
      {isCardio && (
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Distance (km)"
            type="number"
            step="0.01"
            min="0"
            placeholder="Optional"
            value={distance}
            onChange={(e) => setDistance(e.target.value)}
          />
          <Input
            label="Pace (min/km)"
            placeholder="e.g., 5:30"
            value={pace}
            onChange={(e) => setPace(e.target.value)}
          />
        </div>
      )}
      <Input
        label="Avg Heart Rate (bpm)"
        type="number"
        min="0"
        placeholder="Optional"
        value={heartRate}
        onChange={(e) => setHeartRate(e.target.value)}
      />

      {isStrength && (
        <div>
          <button
            type="button"
            onClick={() => setShowExercises(!showExercises)}
            className="flex items-center gap-2 text-sm font-medium text-blue-400 mb-3"
          >
            {showExercises ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            Exercises ({exercises.length})
          </button>
          {showExercises && (
            <div className="space-y-4 border border-slate-700 rounded-lg p-3">
              {exercises.map((ex, ei) => (
                <div key={ex.id} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Exercise name"
                      value={ex.name}
                      onChange={(e) => updateExercise(ex.id, 'name', e.target.value)}
                      className="flex-1"
                    />
                    <Button type="button" variant="danger" size="sm" onClick={() => removeExercise(ex.id)}>
                      <Trash2 size={14} />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {ex.sets.map((set, si) => (
                      <div key={set.id} className="flex items-center gap-2">
                        <span className="text-xs text-slate-500 w-8">#{si + 1}</span>
                        <Input
                          type="number" min="0" placeholder="Reps"
                          value={String(set.reps || '')}
                          onChange={(e) => updateSet(ex.id, set.id, 'reps', e.target.value)}
                          className="w-20"
                        />
                        <Input
                          type="number" min="0" step="0.5" placeholder="kg"
                          value={String(set.weight || '')}
                          onChange={(e) => updateSet(ex.id, set.id, 'weight', e.target.value)}
                          className="w-20"
                        />
                        <Button type="button" variant="ghost" size="sm" onClick={() => removeSet(ex.id, set.id)}>
                          <Trash2 size={12} />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="ghost" size="sm" onClick={() => addSet(ex.id)}>
                      <Plus size={12} /> Add Set
                    </Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={addExercise}>
                <Plus size={14} /> Add Exercise
              </Button>
            </div>
          )}
        </div>
      )}

      <TextArea
        label="Notes"
        placeholder="How did it go?"
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Workout</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
