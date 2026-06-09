'use client';
import React, { useState } from 'react';
import { Input, Select, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Goal } from '@/lib/types';
import { saveGoal } from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface Props { onSave: () => void; onCancel: () => void; entry?: Goal }

const goalTypes = [
  { value: 'weight', label: 'Weight' },
  { value: 'run_distance', label: 'Run Distance' },
  { value: 'workout_frequency', label: 'Workout Frequency' },
  { value: 'nutrition', label: 'Nutrition' },
  { value: 'custom', label: 'Custom' },
];

export function GoalForm({ onSave, onCancel, entry }: Props) {
  const [title, setTitle] = useState(entry?.title || '');
  const [type, setType] = useState(entry?.type || 'custom');
  const [targetValue, setTargetValue] = useState(String(entry?.targetValue ?? ''));
  const [currentValue, setCurrentValue] = useState(String(entry?.currentValue ?? ''));
  const [unit, setUnit] = useState(entry?.unit || '');
  const [targetDate, setTargetDate] = useState(entry?.targetDate || '');
  const [notes, setNotes] = useState(entry?.notes || '');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError('Title is required'); return; }
    const goal: Goal = {
      id: entry?.id || generateId(),
      title: title.trim(),
      type: type as Goal['type'],
      targetValue: targetValue ? Number(targetValue) : undefined,
      currentValue: currentValue ? Number(currentValue) : undefined,
      unit: unit || undefined,
      targetDate: targetDate || undefined,
      completed: entry?.completed || false,
      notes: notes || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveGoal(goal);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Goal Title" value={title} onChange={(e) => { setTitle(e.target.value); setError(''); }} error={error} placeholder="e.g., Run a 5K under 25 minutes" />
      <Select label="Type" value={type} onChange={(e) => setType(e.target.value as Goal['type'])} options={goalTypes} />
      <div className="grid grid-cols-3 gap-3">
        <Input label="Target Value" type="number" step="any" value={targetValue} onChange={(e) => setTargetValue(e.target.value)} placeholder="e.g., 70" />
        <Input label="Current Value" type="number" step="any" value={currentValue} onChange={(e) => setCurrentValue(e.target.value)} placeholder="e.g., 75" />
        <Input label="Unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="kg, km, days..." />
      </div>
      <Input label="Target Date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
      <TextArea label="Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional details..." />
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Goal</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
