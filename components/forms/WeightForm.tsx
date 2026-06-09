'use client';
import React, { useState } from 'react';
import { Input, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { WeightEntry } from '@/lib/types';
import { saveWeightEntry } from '@/lib/storage';
import { generateId, getTodayStr } from '@/lib/utils';

interface Props { onSave: () => void; onCancel: () => void; entry?: WeightEntry }

export function WeightForm({ onSave, onCancel, entry }: Props) {
  const [date, setDate] = useState(entry?.date?.split('T')[0] || getTodayStr());
  const [weight, setWeight] = useState(String(entry?.weight || ''));
  const [bodyFat, setBodyFat] = useState(String(entry?.bodyFat || ''));
  const [muscleMass, setMuscleMass] = useState(String(entry?.muscleMass || ''));
  const [visceralFat, setVisceralFat] = useState(String(entry?.visceralFat || ''));
  const [metabolicAge, setMetabolicAge] = useState(String(entry?.metabolicAge || ''));
  const [notes, setNotes] = useState(entry?.notes || '');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!weight || Number(weight) <= 0) { setError('Weight is required'); return; }
    const we: WeightEntry = {
      id: entry?.id || generateId(),
      date,
      weight: Number(weight),
      bodyFat: bodyFat ? Number(bodyFat) : undefined,
      muscleMass: muscleMass ? Number(muscleMass) : undefined,
      visceralFat: visceralFat ? Number(visceralFat) : undefined,
      metabolicAge: metabolicAge ? Number(metabolicAge) : undefined,
      notes: notes.trim() || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveWeightEntry(we);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <Input
        label="Weight (kg)"
        type="number" step="0.1" min="0"
        value={weight}
        onChange={(e) => { setWeight(e.target.value); setError(''); }}
        error={error}
      />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Body Fat (%)" type="number" step="0.1" min="0" max="100" placeholder="Optional"
          value={bodyFat} onChange={(e) => setBodyFat(e.target.value)} />
        <Input label="Muscle Mass (kg)" type="number" step="0.1" min="0" placeholder="Optional"
          value={muscleMass} onChange={(e) => setMuscleMass(e.target.value)} />
        <Input label="Visceral Fat" type="number" min="0" placeholder="Optional"
          value={visceralFat} onChange={(e) => setVisceralFat(e.target.value)} />
        <Input label="Metabolic Age" type="number" min="0" placeholder="Optional"
          value={metabolicAge} onChange={(e) => setMetabolicAge(e.target.value)} />
      </div>
      <TextArea label="Notes" placeholder="Optional notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Weight</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
