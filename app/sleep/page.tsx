'use client';
import React, { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Plus, Trash2, Moon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SleepForm } from '@/components/forms/SleepForm';
import { SleepChart } from '@/components/charts/SleepChart';
import { getSleep, deleteSleep, getSettings } from '@/lib/storage';
import { SleepEntry } from '@/lib/types';
import { getSleepQualityColor } from '@/lib/utils';

export default function SleepPage() {
  const [entries, setEntries] = useState<SleepEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setEntries(getSleep());
  }, [refreshKey]);

  const settings = typeof window !== 'undefined' ? getSettings() : null;
  const sleepGoal = settings?.sleepGoal || 8;

  function handleDelete(id: string) {
    if (confirm('Delete this sleep entry?')) {
      deleteSleep(id);
      setRefreshKey((k) => k + 1);
    }
  }

  const last14 = entries.slice(0, 14);
  const avgDuration = last14.length > 0
    ? last14.reduce((s, e) => s + e.duration, 0) / last14.length
    : 0;
  const avgQuality = last14.length > 0
    ? last14.reduce((s, e) => s + e.quality, 0) / last14.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Sleep & Recovery</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Log Sleep
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-purple-400">{avgDuration.toFixed(1)}h</div>
          <div className="text-xs text-slate-400 mt-1">Avg Duration</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{sleepGoal}h</div>
          <div className="text-xs text-slate-400 mt-1">Sleep Goal</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-orange-400">{avgQuality.toFixed(1)}/10</div>
          <div className="text-xs text-slate-400 mt-1">Avg Quality</div>
        </div>
      </div>

      {/* Chart */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-4">Sleep Trend (14 days)</h3>
        <div style={{ height: 220 }}>
          <SleepChart entries={entries} sleepGoal={sleepGoal} />
        </div>
      </div>

      {/* List */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-300">Recent Entries</h3>
        {entries.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center">
            <Moon size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No sleep entries yet.</p>
          </div>
        ) : (
          entries.slice(0, 14).map((entry) => (
            <div key={entry.id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-sm font-medium text-slate-200">
                      {format(parseISO(entry.date), 'EEE, MMM d')}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{
                        color: getSleepQualityColor(entry.quality),
                        backgroundColor: `${getSleepQualityColor(entry.quality)}20`,
                      }}
                    >
                      Quality: {entry.quality}/10
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-slate-400">
                    <span>🌙 {entry.bedTime} → ☀️ {entry.wakeTime}</span>
                    <span className="font-semibold text-purple-400">{entry.duration.toFixed(1)}h</span>
                    {entry.hrv && <span>HRV: {entry.hrv}ms</span>}
                  </div>
                  {entry.notes && <p className="text-xs text-slate-500 mt-1">{entry.notes}</p>}
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(entry.id)}>
                  <Trash2 size={14} className="text-red-400" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Log Sleep" size="md">
        <SleepForm
          onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  );
}
