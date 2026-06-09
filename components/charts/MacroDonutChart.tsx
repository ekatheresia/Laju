'use client';
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface Props {
  protein: number;
  carbs: number;
  fat: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}

export function MacroDonutChart({ protein, carbs, fat, proteinGoal, carbsGoal, fatGoal }: Props) {
  const data = [
    { name: 'Protein', value: protein, color: '#3b82f6', goal: proteinGoal },
    { name: 'Carbs', value: carbs, color: '#22c55e', goal: carbsGoal },
    { name: 'Fat', value: fat, color: '#f97316', goal: fatGoal },
  ];

  const totalCalories = protein * 4 + carbs * 4 + fat * 9;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full" style={{ height: 200 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={85}
              paddingAngle={3}
              dataKey="value"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
              formatter={(value: number, name: string) => [`${value}g`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <p className="text-xl font-bold text-slate-100">{totalCalories}</p>
          <p className="text-xs text-slate-400">kcal</p>
        </div>
      </div>
      <div className="flex gap-4 mt-2">
        {data.map((d) => (
          <div key={d.name} className="flex flex-col items-center">
            <div className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="text-xs text-slate-400">{d.name}</span>
            </div>
            <span className="text-sm font-semibold text-slate-200">{d.value}g</span>
            <span className="text-xs text-slate-500">/{d.goal}g</span>
          </div>
        ))}
      </div>
    </div>
  );
}
