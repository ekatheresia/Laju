'use client';
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { getSettings, saveSettings } from '@/lib/storage';
import { UserSettings } from '@/lib/types';
import { User, Target, KeyRound, Check } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  function set(key: keyof UserSettings, value: string | number) {
    setSettings((prev) => prev ? { ...prev, [key]: value } : prev);
  }

  function handleSave() {
    if (!settings) return;
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!settings) return null;

  return (
    <AppLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white">Settings</h1>
          <p className="text-slate-400 text-sm mt-1">Personalise your fitness tracker</p>
        </div>

        {/* Profile */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <User size={18} className="text-blue-400" />
            <h2 className="text-white font-semibold">Profile</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Name" value={settings.name} onChange={(e) => set('name', e.target.value)} placeholder="Your name" />
            <Input label="Email (optional)" value={settings.email || ''} onChange={(e) => set('email', e.target.value)} placeholder="your@email.com" />
          </div>
        </Card>

        {/* Units */}
        <Card className="p-5">
          <h2 className="text-white font-semibold mb-4">Units</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 text-sm mb-1">Weight Unit</label>
              <div className="flex gap-2">
                {(['kg', 'lbs'] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => set('weightUnit', u)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      settings.weightUnit === u
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-slate-400 text-sm mb-1">Distance Unit</label>
              <div className="flex gap-2">
                {(['km', 'miles'] as const).map((u) => (
                  <button
                    key={u}
                    onClick={() => set('distanceUnit', u)}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                      settings.distanceUnit === u
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Daily Targets */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Target size={18} className="text-green-400" />
            <h2 className="text-white font-semibold">Daily Targets</h2>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Calories (kcal)" type="number" value={settings.calorieGoal} onChange={(e) => set('calorieGoal', Number(e.target.value))} />
            <Input label="Protein (g)" type="number" value={settings.proteinGoal} onChange={(e) => set('proteinGoal', Number(e.target.value))} />
            <Input label="Carbs (g)" type="number" value={settings.carbsGoal} onChange={(e) => set('carbsGoal', Number(e.target.value))} />
            <Input label="Fat (g)" type="number" value={settings.fatGoal} onChange={(e) => set('fatGoal', Number(e.target.value))} />
            <Input label="Water (ml)" type="number" value={settings.waterTarget || 2500} onChange={(e) => set('waterTarget', Number(e.target.value))} />
            <Input label="Sleep (hours)" type="number" step="0.5" value={settings.sleepGoal} onChange={(e) => set('sleepGoal', Number(e.target.value))} />
            <Input label="Weekly Workouts" type="number" value={settings.weeklyWorkoutTarget || 5} onChange={(e) => set('weeklyWorkoutTarget', Number(e.target.value))} />
            <Input label="Weight Goal (kg)" type="number" step="0.1" value={settings.weightGoal || ''} onChange={(e) => set('weightGoal', Number(e.target.value))} placeholder="e.g. 70" />
          </div>
        </Card>

        {/* Anthropic API Key */}
        <Card className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <KeyRound size={18} className="text-yellow-400" />
            <h2 className="text-white font-semibold">Anthropic API Key</h2>
          </div>
          <p className="text-slate-400 text-sm mb-4">
            Required for the AI Image Scanner feature (InBody, Strava, food labels). Get your key at{' '}
            <span className="text-blue-400">console.anthropic.com</span>. Your key is stored only in your browser.
          </p>
          <Input
            label="API Key"
            type="password"
            value={settings.anthropicApiKey || ''}
            onChange={(e) => set('anthropicApiKey', e.target.value)}
            placeholder="sk-ant-..."
          />
        </Card>

        <Button onClick={handleSave} className="w-full">
          {saved ? (
            <span className="flex items-center gap-2"><Check size={16} /> Saved!</span>
          ) : 'Save Settings'}
        </Button>
      </div>
    </AppLayout>
  );
}
