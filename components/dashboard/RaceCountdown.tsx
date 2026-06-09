'use client';
import React, { useEffect, useState } from 'react';
import { Flag, MapPin, Clock } from 'lucide-react';
import { Race } from '@/lib/types';
import { differenceInDays, parseISO } from 'date-fns';

interface Props { races: Race[] }

export function RaceCountdown({ races }: Props) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const upcoming = races
    .filter((r) => !r.completed && new Date(r.date) > now)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const next = upcoming[0];

  if (!next) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <div className="flex items-center gap-2 mb-2">
          <Flag size={16} className="text-blue-400" />
          <h3 className="text-sm font-semibold text-slate-100">Next Race</h3>
        </div>
        <p className="text-sm text-slate-500">No upcoming races. Add one in Goals!</p>
      </div>
    );
  }

  const daysLeft = differenceInDays(parseISO(next.date), now);
  const raceTypeLabels: Record<string, string> = {
    '5k': '5K', '10k': '10K', 'half-marathon': 'Half Marathon',
    'marathon': 'Marathon', 'triathlon': 'Triathlon', 'cycling': 'Cycling', 'other': 'Race'
  };

  return (
    <div className="rounded-xl border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-slate-800 p-4">
      <div className="flex items-center gap-2 mb-3">
        <Flag size={16} className="text-blue-400" />
        <h3 className="text-sm font-semibold text-slate-100">Next Race</h3>
      </div>
      <div className="mb-3">
        <p className="text-base font-bold text-slate-100">{next.name}</p>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-full border border-blue-500/30">
            {raceTypeLabels[next.type] || next.type}
          </span>
          {next.location && (
            <span className="flex items-center gap-1 text-xs text-slate-400">
              <MapPin size={11} /> {next.location}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-center">
          <div className="text-3xl font-black text-blue-400">{daysLeft}</div>
          <div className="text-xs text-slate-400 mt-0.5">days to go</div>
        </div>
        {next.targetTime && (
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Clock size={14} className="text-green-400" />
            <span>Goal: <strong className="text-green-400">{next.targetTime}</strong></span>
          </div>
        )}
      </div>
    </div>
  );
}
