'use client';
import React, { useState } from 'react';
import { Input, Select, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Race } from '@/lib/types';
import { saveRace } from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface Props { onSave: () => void; onCancel: () => void; entry?: Race }

const raceTypes = [
  { value: '5k', label: '5K' },
  { value: '10k', label: '10K' },
  { value: 'half-marathon', label: 'Half Marathon' },
  { value: 'marathon', label: 'Marathon' },
  { value: 'triathlon', label: 'Triathlon' },
  { value: 'cycling', label: 'Cycling' },
  { value: 'other', label: 'Other' },
];

export function RaceForm({ onSave, onCancel, entry }: Props) {
  const [name, setName] = useState(entry?.name || '');
  const [type, setType] = useState(entry?.type || '5k');
  const [date, setDate] = useState(entry?.date || '');
  const [location, setLocation] = useState(entry?.location || '');
  const [targetTime, setTargetTime] = useState(entry?.targetTime || '');
  const [notes, setNotes] = useState(entry?.notes || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Race name is required';
    if (!date) errs.date = 'Date is required';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    const race: Race = {
      id: entry?.id || generateId(),
      name: name.trim(),
      type: type as Race['type'],
      date,
      location: location || undefined,
      targetTime: targetTime || undefined,
      completed: entry?.completed || false,
      notes: notes || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveRace(race);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Race Name" value={name} onChange={(e) => { setName(e.target.value); setErrors({}); }} error={errors.name} placeholder="e.g., Berlin Marathon 2025" />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Race Type" value={type} onChange={(e) => setType(e.target.value as Race['type'])} options={raceTypes} />
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
      </div>
      <Input label="Location" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, Country (optional)" />
      <Input label="Target Time (HH:mm:ss)" value={targetTime} onChange={(e) => setTargetTime(e.target.value)} placeholder="e.g., 3:30:00 (optional)" />
      <TextArea label="Notes" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Race</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
