'use client';
import React, { useEffect, useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Plus, Trash2, CheckCircle, Circle, Trophy, Flag, MapPin, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { GoalForm } from '@/components/forms/GoalForm';
import { RaceForm } from '@/components/forms/RaceForm';
import { getGoals, deleteGoal, saveGoal, getRaces, deleteRace } from '@/lib/storage';
import { Goal, Race } from '@/lib/types';
import { getDaysUntil } from '@/lib/utils';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [races, setRaces] = useState<Race[]>([]);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showRaceForm, setShowRaceForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    setGoals(getGoals());
    setRaces(getRaces());
  }, [refreshKey]);

  function handleDeleteGoal(id: string) {
    if (confirm('Delete this goal?')) {
      deleteGoal(id);
      setRefreshKey((k) => k + 1);
    }
  }

  function handleToggleGoal(goal: Goal) {
    saveGoal({ ...goal, completed: !goal.completed });
    setRefreshKey((k) => k + 1);
  }

  function handleDeleteRace(id: string) {
    if (confirm('Delete this race?')) {
      deleteRace(id);
      setRefreshKey((k) => k + 1);
    }
  }

  const raceTypeLabels: Record<string, string> = {
    '5k': '5K', '10k': '10K', 'half-marathon': 'Half Marathon',
    marathon: 'Marathon', triathlon: 'Triathlon', cycling: 'Cycling', other: 'Race',
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-100">Goals & Races</h1>

      {/* Goals Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Trophy size={18} className="text-yellow-400" /> Goals
          </h2>
          <Button size="sm" onClick={() => setShowGoalForm(true)}>
            <Plus size={16} /> Add Goal
          </Button>
        </div>

        {goals.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center">
            <Trophy size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No goals yet. Add one to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => {
              const progress = goal.targetValue && goal.currentValue
                ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                : null;
              return (
                <div key={goal.id} className={`rounded-xl border ${goal.completed ? 'border-green-500/30 bg-green-500/5' : 'border-slate-700 bg-slate-800'} p-4`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <button onClick={() => handleToggleGoal(goal)} className="mt-0.5 flex-shrink-0">
                        {goal.completed
                          ? <CheckCircle size={20} className="text-green-400" />
                          : <Circle size={20} className="text-slate-500" />
                        }
                      </button>
                      <div className="flex-1">
                        <h3 className={`font-medium ${goal.completed ? 'text-slate-400 line-through' : 'text-slate-100'}`}>
                          {goal.title}
                        </h3>
                        <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                          <span className="capitalize">{goal.type.replace('_', ' ')}</span>
                          {goal.targetDate && (
                            <span>Due: {format(parseISO(goal.targetDate), 'MMM d, yyyy')}</span>
                          )}
                          {goal.targetValue && (
                            <span>Target: {goal.currentValue || 0} / {goal.targetValue} {goal.unit}</span>
                          )}
                        </div>
                        {progress !== null && !goal.completed && (
                          <div className="mt-2">
                            <div className="h-1.5 bg-slate-700 rounded-full">
                              <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: `${progress}%` }} />
                            </div>
                            <span className="text-xs text-slate-500 mt-1">{progress}% complete</span>
                          </div>
                        )}
                        {goal.notes && <p className="text-xs text-slate-500 mt-1">{goal.notes}</p>}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteGoal(goal.id)}>
                      <Trash2 size={14} className="text-red-400" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Races Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            <Flag size={18} className="text-blue-400" /> Races
          </h2>
          <Button size="sm" onClick={() => setShowRaceForm(true)}>
            <Plus size={16} /> Add Race
          </Button>
        </div>

        {races.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-8 text-center">
            <Flag size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No races yet. Add an upcoming race!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {races.map((race) => {
              const daysLeft = getDaysUntil(race.date);
              const isPast = daysLeft < 0;
              return (
                <div key={race.id} className={`rounded-xl border ${isPast ? 'border-slate-700 bg-slate-800/50' : 'border-blue-500/30 bg-blue-500/5'} p-4`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                          {raceTypeLabels[race.type] || race.type}
                        </span>
                        {isPast && (
                          <span className="text-xs text-slate-500">Completed</span>
                        )}
                      </div>
                      <h3 className="font-medium text-slate-100">{race.name}</h3>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                        <span>📅 {format(parseISO(race.date), 'MMM d, yyyy')}</span>
                        {race.location && (
                          <span className="flex items-center gap-1"><MapPin size={11} /> {race.location}</span>
                        )}
                        {race.targetTime && (
                          <span className="flex items-center gap-1"><Clock size={11} /> Goal: {race.targetTime}</span>
                        )}
                      </div>
                      {!isPast && (
                        <div className="mt-2">
                          <span className={`text-sm font-bold ${daysLeft <= 7 ? 'text-red-400' : daysLeft <= 30 ? 'text-yellow-400' : 'text-green-400'}`}>
                            {daysLeft === 0 ? 'Race Day! 🎉' : `${daysLeft} days to go`}
                          </span>
                        </div>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteRace(race.id)}>
                      <Trash2 size={14} className="text-red-400" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal isOpen={showGoalForm} onClose={() => setShowGoalForm(false)} title="Add Goal" size="md">
        <GoalForm
          onSave={() => { setShowGoalForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowGoalForm(false)}
        />
      </Modal>
      <Modal isOpen={showRaceForm} onClose={() => setShowRaceForm(false)} title="Add Race" size="md">
        <RaceForm
          onSave={() => { setShowRaceForm(false); setRefreshKey((k) => k + 1); }}
          onCancel={() => setShowRaceForm(false)}
        />
      </Modal>
    </div>
  );
}
