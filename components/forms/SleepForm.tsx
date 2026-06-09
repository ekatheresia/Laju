'use client';
import React, { useState } from 'react';
import { Input, TextArea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { SleepEntry } from '@/lib/types';
import { saveSleep } from '@/lib/storage';
import { generateId, getTodayStr } from '@/lib/utils';
import { format, parse, differenceInMinutes } from 'date-fns';

interface Props { onSave: () => void; onCancel: () => void; entry?: SleepEntry }

export function SleepForm({ onSave, onCancel, entry }: Props) {
  const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd');
  const [date, setDate] = useState(entry?.date?.split('T')[0] || getTodayStr());
  const [bedTime, setBedTime] = useState(entry?.bedTime || '22:30');
  const [wakeTime, setWakeTime] = useState(entry?.wakeTime || '06:30');
  const [quality, setQuality] = useState(String(entry?.quality || '7'));
  const [hrv, setHrv] = useState(String(entry?.hrv || ''));
  const [notes, setNotes] = useState(entry?.notes || '');

  function calcDuration(): number {
    try {
      const bed = parse(bedTime, 'HH:mm', new Date(date));
      const wake = parse(wakeTime, 'HH:mm', new Date(date));
      let diff = differenceInMinutes(wake, bed);
      if (diff < 0) diff += 24 * 60;
      return Math.round(diff / 6) / 10;
    } catch { return 0; }
  }

  const duration = calcDuration();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const sleepEntry: SleepEntry = {
      id: entry?.id || generateId(),
      date,
      bedTime,
      wakeTime,
      duration,
      quality: Number(quality),
      hrv: hrv ? Number(hrv) : undefined,
      notes: notes.trim() || undefined,
      createdAt: entry?.createdAt || new Date().toISOString(),
    };
    saveSleep(sleepEntry);
    onSave();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <Input label="Bedtime" type="time" value={bedTime} onChange={(e) => setBedTime(e.target.value)} />
        <Input label="Wake Time" type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
      </div>

      {duration > 0 && (
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <span className="text-2xl font-bold text-purple-400">{duration}h</span>
          <span className="text-sm text-slate-400 ml-2">total sleep</span>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-sm font-medium text-slate-300">
          Sleep Quality: <span className="text-blue-400 font-bold">{quality}/10</span>
        </label>
        <input
          type="range" min="1" max="10" value={quality}
          onChange={(e) => setQuality(e.target.value)}
          className="w-full accent-blue-500"
        />
        <div className="flex justify-between text-xs text-slate-500">
          <span>Poor</span><span>Fair</span><span>Good</span><span>Excellent</span>
        </div>
      </div>

      <Input label="HRV (ms)" type="number" min="0" placeholder="Optional" value={hrv} onChange={(e) => setHrv(e.target.value)} />
      <TextArea label="Notes" placeholder="How did you sleep?" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Save Sleep</Button>
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
