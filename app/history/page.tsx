'use client';
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
// Badge import removed — using inline spans below
import { getWorkouts, getNutrition, getSleep, getWeightEntries, deleteWorkout, deleteNutrition, deleteSleep, deleteWeightEntry } from '@/lib/storage';
import { WorkoutEntry, NutritionEntry, SleepEntry, WeightEntry } from '@/lib/types';
import { formatDate } from '@/lib/utils';
import { Dumbbell, Apple, Moon, Scale, Trash2, Filter } from 'lucide-react';

type EntryType = 'all' | 'workout' | 'nutrition' | 'sleep' | 'weight';

interface UnifiedEntry {
  id: string;
  date: string;
  type: 'workout' | 'nutrition' | 'sleep' | 'weight';
  title: string;
  subtitle: string;
  badge?: string;
  raw: WorkoutEntry | NutritionEntry | SleepEntry | WeightEntry;
}

const typeColors: Record<string, string> = {
  workout: 'blue',
  nutrition: 'green',
  sleep: 'purple',
  weight: 'yellow',
};

const typeIcons: Record<string, React.ReactNode> = {
  workout: <Dumbbell size={16} />,
  nutrition: <Apple size={16} />,
  sleep: <Moon size={16} />,
  weight: <Scale size={16} />,
};

export default function HistoryPage() {
  const [entries, setEntries] = useState<UnifiedEntry[]>([]);
  const [filter, setFilter] = useState<EntryType>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  function load() {
    const workouts = getWorkouts().map((w): UnifiedEntry => ({
      id: w.id, date: w.date, type: 'workout',
      title: w.name || w.type,
      subtitle: `${w.duration} min${w.distance ? ` · ${w.distance} km` : ''}${w.calories ? ` · ${w.calories} kcal` : ''}`,
      badge: w.type,
      raw: w,
    }));
    const nutrition = getNutrition().map((n): UnifiedEntry => ({
      id: n.id, date: n.date, type: 'nutrition',
      title: `${n.meal.charAt(0).toUpperCase() + n.meal.slice(1)}`,
      subtitle: `${n.totalCalories} kcal · P:${n.totalProtein}g C:${n.totalCarbs}g F:${n.totalFat}g`,
      badge: n.meal,
      raw: n,
    }));
    const sleep = getSleep().map((s): UnifiedEntry => ({
      id: s.id, date: s.date, type: 'sleep',
      title: `Sleep — ${s.duration.toFixed(1)}h`,
      subtitle: `${s.bedTime} → ${s.wakeTime} · Quality: ${s.quality}/10`,
      raw: s,
    }));
    const weight = getWeightEntries().map((w): UnifiedEntry => ({
      id: w.id, date: w.date, type: 'weight',
      title: `${w.weight} kg`,
      subtitle: [w.bodyFat ? `Body fat: ${w.bodyFat}%` : '', w.muscleMass ? `Muscle: ${w.muscleMass} kg` : ''].filter(Boolean).join(' · ') || 'Weight entry',
      raw: w,
    }));

    const all = [...workouts, ...nutrition, ...sleep, ...weight]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setEntries(all);
  }

  useEffect(() => { load(); }, []);

  function handleDelete(entry: UnifiedEntry) {
    if (!confirm('Delete this entry?')) return;
    if (entry.type === 'workout') deleteWorkout(entry.id);
    else if (entry.type === 'nutrition') deleteNutrition(entry.id);
    else if (entry.type === 'sleep') deleteSleep(entry.id);
    else if (entry.type === 'weight') deleteWeightEntry(entry.id);
    load();
  }

  const filtered = entries.filter((e) => {
    if (filter !== 'all' && e.type !== filter) return false;
    if (dateFrom && e.date < dateFrom) return false;
    if (dateTo && e.date > dateTo) return false;
    return true;
  });

  const grouped: Record<string, UnifiedEntry[]> = {};
  filtered.forEach((e) => {
    const day = e.date.split('T')[0];
    if (!grouped[day]) grouped[day] = [];
    grouped[day].push(e);
  });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">History</h1>
          <p className="text-slate-400 text-sm mt-1">All your logged entries in one place</p>
        </div>

        {/* Filters */}
        <Card className="p-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex items-center gap-1">
              <Filter size={16} className="text-slate-400" />
              <span className="text-slate-400 text-sm">Filter:</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'workout', 'nutrition', 'sleep', 'weight'] as EntryType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filter === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  }`}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>
            <div className="flex gap-2 ml-auto items-center">
              <label className="text-slate-400 text-sm">From</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-white text-sm"
              />
              <label className="text-slate-400 text-sm">To</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-white text-sm"
              />
              {(dateFrom || dateTo) && (
                <Button variant="ghost" size="sm" onClick={() => { setDateFrom(''); setDateTo(''); }}>
                  Clear
                </Button>
              )}
            </div>
          </div>
        </Card>

        {/* Results count */}
        <p className="text-slate-400 text-sm">{filtered.length} entries</p>

        {/* Grouped entries */}
        {Object.keys(grouped).length === 0 ? (
          <Card className="p-12 text-center">
            <p className="text-slate-400">No entries found. Start logging your activities!</p>
          </Card>
        ) : (
          Object.entries(grouped).map(([day, dayEntries]) => (
            <div key={day}>
              <h2 className="text-slate-400 text-sm font-medium mb-2">{formatDate(day)}</h2>
              <div className="space-y-2">
                {dayEntries.map((entry) => (
                  <Card key={entry.id} className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        entry.type === 'workout' ? 'bg-blue-500/20 text-blue-400' :
                        entry.type === 'nutrition' ? 'bg-green-500/20 text-green-400' :
                        entry.type === 'sleep' ? 'bg-purple-500/20 text-purple-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {typeIcons[entry.type]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{entry.title}</span>
                          {entry.badge && (
                            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                              entry.type === 'workout' ? 'bg-blue-500/20 text-blue-400' :
                              entry.type === 'nutrition' ? 'bg-green-500/20 text-green-400' :
                              entry.type === 'sleep' ? 'bg-purple-500/20 text-purple-400' :
                              'bg-yellow-500/20 text-yellow-400'
                            }`}>
                              {entry.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 text-sm truncate">{entry.subtitle}</p>
                      </div>
                      <button
                        onClick={() => handleDelete(entry)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </AppLayout>
  );
}
