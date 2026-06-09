'use client';
import React, { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Plus, Trash2, Scale } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { WeightForm } from '@/components/forms/WeightForm';
import { WeightChart } from '@/components/charts/WeightChart';
import { getWeightEntries, deleteWeightEntry, getSettings } from '@/lib/storage';
import { WeightEntry } from '@/lib/types';

export default function WeightPage() {
  const [entries, setEntries] = useState<WeightEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setEntries(getWeightEntries());
  }, [refreshKey]);

  const settings = typeof window !== 'undefined' ? getSettings() : null;
  const goalWeight = settings?.weightGoal;

  function handleDelete(id: string) {
    if (confirm('Delete this entry?')) {
      deleteWeightEntry(id);
      setRefreshKey((k) => k + 1);
    }
  }

  const current = entries[0];
  const oldest = entries[entries.length - 1];
  const change = current && oldest && current.id !== oldest.id
    ? Math.round((current.weight - oldest.weight) * 10) / 10
    : null;
  const goalProgress = current && goalWeight
    ? Math.min(100, Math.max(0, Math.round(((oldest?.weight || current.weight) - current.weight) / ((oldest?.weight || current.weight) - goalWeight) * 100)))
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">Weight & Body</h1>
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Log Weight
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-blue-400">{current ? `${current.weight}kg` : '--'}</div>
          <div className="text-xs text-slate-400 mt-1">Current Weight</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-slate-300">{oldest ? `${oldest.weight}kg` : '--'}</div>
          <div className="text-xs text-slate-400 mt-1">Starting Weight</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className={`text-2xl font-bold ${change === null ? 'text-slate-400' : change < 0 ? 'text-green-400' : 'text-red-400'}`}>
            {change !== null ? `${change > 0 ? '+' : ''}${change}kg` : '--'}
          </div>
          <div className="text-xs text-slate-400 mt-1">Total Change</div>
        </div>
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 text-center">
          <div className="text-2xl font-bold text-orange-400">{goalWeight ? `${goalWeight}kg` : '--'}</div>
          <div className="text-xs text-slate-400 mt-1">Goal Weight</div>
        </div>
      </div>

      {goalProgress !== null && (
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex justify-between text-sm text-slate-400 mb-2">
            <span>Goal Progress</span>
            <span>{goalProgress}%</span>
          </div>
          <div className="h-3 bg-slate-700 rounded-full">
            <div className="h-3 bg-green-500 rounded-full transition-all" style={{ width: `${goalProgress}%` }} />
          </div>
        </div>
      )}

      {/* Chart */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-4">Weight Trend</h3>
        <div style={{ height: 250 }}>
          <WeightChart entries={entries} goalWeight={goalWeight} />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-slate-700 bg-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700">
          <h3 className="text-sm font-semibold text-slate-100">All Entries</h3>
        </div>
        {entries.length === 0 ? (
          <div className="p-8 text-center">
            <Scale size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No weight entries yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700 text-xs text-slate-400 uppercase tracking-wide">
                  <th className="text-left px-4 py-2">Date</th>
                  <th className="text-right px-4 py-2">Weight</th>
                  <th className="text-right px-4 py-2">Body Fat</th>
                  <th className="text-right px-4 py-2">Muscle</th>
                  <th className="text-right px-4 py-2">BMI</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id} className="border-b border-slate-700/50 hover:bg-slate-700/20">
                    <td className="px-4 py-2 text-slate-300">{format(parseISO(e.date), 'MMM d, yyyy')}</td>
                    <td className="px-4 py-2 text-right font-medium text-slate-100">{e.weight}kg</td>
                    <td className="px-4 py-2 text-right text-slate-400">{e.bodyFat ? `${e.bodyFat}%` : '--'}</td>
                    <td className="px-4 py-2 text-right text-slate-400">{e.muscleMass ? `${e.muscleMass}kg` : '--'}</td>
                    <td className="px-4 py-2 text-right text-slate-400">{e.bmi || '--'}</td>
                    <td className="px-4 py-2 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(e.id)}>
                        <Trash2 size={13} className="text-red-400" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Log Weight" size="sm">
        <WeightForm
          onSave={() => { setShowForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowForm(false)}
        />
      </Modal>
    </div>
  );
}
