'use client';
import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  iconColor?: string;
  trend?: number; // positive = up, negative = down
  trendLabel?: string;
  subtitle?: string;
}

export function StatCard({
  title, value, unit, icon: Icon, iconColor = '#3b82f6',
  trend, trendLabel, subtitle
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-4 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-3">
        <div
          className="flex items-center justify-center w-10 h-10 rounded-lg"
          style={{ backgroundColor: `${iconColor}20` }}
        >
          <Icon size={20} style={{ color: iconColor }} />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${
            trend > 0 ? 'text-green-400' : trend < 0 ? 'text-red-400' : 'text-slate-400'
          }`}>
            {trend > 0 ? <TrendingUp size={14} /> : trend < 0 ? <TrendingDown size={14} /> : <Minus size={14} />}
            {Math.abs(trend)}{trendLabel || '%'}
          </div>
        )}
      </div>
      <div className="space-y-1">
        <p className="text-xs text-slate-400 uppercase tracking-wide">{title}</p>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold text-slate-100">{value}</span>
          {unit && <span className="text-sm text-slate-400">{unit}</span>}
        </div>
        {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      </div>
    </div>
  );
}
