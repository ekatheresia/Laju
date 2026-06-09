'use client';
import { useState, useRef } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { getSettings, saveWeightEntry, saveWorkout } from '@/lib/storage';
import { generateId } from '@/lib/utils';
import { WeightEntry, WorkoutEntry } from '@/lib/types';
import { Upload, Image as ImageIcon, Scan, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

type ScanType = 'inbody' | 'strava' | 'food' | 'workout' | 'other';

const scanTypes: { value: ScanType; label: string; desc: string }[] = [
  { value: 'inbody', label: 'InBody / Body Scan', desc: 'Body composition results' },
  { value: 'strava', label: 'Strava Activity', desc: 'Run, ride or swim screenshot' },
  { value: 'food', label: 'Food Label / Meal', desc: 'Nutrition info from food' },
  { value: 'workout', label: 'Workout Log', desc: 'Gym session screenshot' },
  { value: 'other', label: 'Other Fitness Image', desc: 'Any health/fitness data' },
];

export default function ScanPage() {
  const [scanType, setScanType] = useState<ScanType>('inbody');
  const [preview, setPreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState('');
  const [mediaType, setMediaType] = useState<string>('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setPreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      setImageBase64(base64);
      setMediaType(file.type || 'image/jpeg');
      setResult(null);
      setSaved(false);
      setError('');
    };
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  async function handleScan() {
    if (!imageBase64) { setError('Please upload an image first'); return; }
    const settings = getSettings();
    if (!settings.anthropicApiKey) {
      setError('Add your Anthropic API key in Settings to use the scanner.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, mediaType, scanType, apiKey: settings.anthropicApiKey }),
      });
      const json = await res.json();
      if (json.error) throw new Error(json.error);
      setResult(json.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scan failed');
    } finally {
      setLoading(false);
    }
  }

  function handleSave() {
    if (!result) return;
    const today = new Date().toISOString().split('T')[0];

    if (scanType === 'inbody') {
      const entry: WeightEntry = {
        id: generateId(),
        date: (result.date as string) || today,
        weight: Number(result.weight) || 0,
        bodyFat: result.bodyFat ? Number(result.bodyFat) : undefined,
        muscleMass: result.muscleMass ? Number(result.muscleMass) : undefined,
        bmi: result.bmi ? Number(result.bmi) : undefined,
        visceralFat: result.visceralFat ? Number(result.visceralFat) : undefined,
        skeletalMuscleMass: result.skeletalMuscleMass ? Number(result.skeletalMuscleMass) : undefined,
        totalBodyWater: result.totalBodyWater ? Number(result.totalBodyWater) : undefined,
        createdAt: new Date().toISOString(),
      };
      saveWeightEntry(entry);
    } else if (scanType === 'strava' || scanType === 'workout') {
      const entry: WorkoutEntry = {
        id: generateId(),
        date: (result.date as string) || today,
        type: ((result.activityType || result.workoutType || 'other') as WorkoutEntry['type']),
        name: (result.name as string) || 'Imported Activity',
        duration: Number(result.duration) || 0,
        distance: result.distance ? Number(result.distance) : undefined,
        pace: result.pace as string | undefined,
        calories: result.calories ? Number(result.calories) : undefined,
        heartRateAvg: result.avgHeartRate ? Number(result.avgHeartRate) : undefined,
        exercises: [],
        notes: result.notes as string | undefined,
        createdAt: new Date().toISOString(),
      };
      saveWorkout(entry);
    }
    setSaved(true);
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Image Scanner</h1>
          <p className="text-slate-400 text-sm mt-1">Upload any fitness image — InBody, Strava, food labels — and Claude AI will extract the data.</p>
        </div>

        {/* Scan type */}
        <Card className="p-5">
          <h2 className="text-white font-semibold mb-3">What type of image?</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {scanTypes.map((t) => (
              <button
                key={t.value}
                onClick={() => setScanType(t.value)}
                className={`p-3 rounded-xl text-left transition-all border ${
                  scanType === t.value
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-slate-700 bg-slate-800 hover:border-slate-500'
                }`}
              >
                <p className={`text-sm font-medium ${scanType === t.value ? 'text-blue-400' : 'text-white'}`}>{t.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{t.desc}</p>
              </button>
            ))}
          </div>
        </Card>

        {/* Upload */}
        <Card className="p-5">
          <h2 className="text-white font-semibold mb-3">Upload Image</h2>
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
            className="border-2 border-dashed border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-blue-500 transition-colors"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg object-contain" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <ImageIcon size={48} className="text-slate-600" />
                <p>Drop image here or click to upload</p>
                <p className="text-xs">Supports JPG, PNG, WebP, GIF</p>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          {preview && (
            <Button variant="ghost" size="sm" className="mt-2" onClick={() => { setPreview(null); setImageBase64(''); setResult(null); }}>
              Remove image
            </Button>
          )}
        </Card>

        {/* Scan button */}
        <Button onClick={handleScan} disabled={!imageBase64 || loading} className="w-full" size="lg">
          {loading ? (
            <span className="flex items-center gap-2"><Loader2 size={18} className="animate-spin" /> Analysing...</span>
          ) : (
            <span className="flex items-center gap-2"><Scan size={18} /> Scan with AI</span>
          )}
        </Button>

        {error && (
          <div className="flex items-start gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400">
            <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white font-semibold flex items-center gap-2">
                <CheckCircle size={18} className="text-green-400" /> Extracted Data
              </h2>
              {(scanType === 'inbody' || scanType === 'strava' || scanType === 'workout') && !saved && (
                <Button size="sm" onClick={handleSave}>
                  Save to {scanType === 'inbody' ? 'Weight Log' : 'Exercise Log'}
                </Button>
              )}
              {saved && <span className="text-green-400 text-sm flex items-center gap-1"><CheckCircle size={14} /> Saved!</span>}
            </div>
            <div className="space-y-2">
              {Object.entries(result).map(([key, value]) => (
                value !== null && value !== undefined ? (
                  <div key={key} className="flex justify-between py-1.5 border-b border-slate-700/50">
                    <span className="text-slate-400 text-sm capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="text-white text-sm font-medium">{String(value)}</span>
                  </div>
                ) : null
              ))}
            </div>
          </Card>
        )}

        {/* Info */}
        <Card className="p-4 bg-slate-800/50">
          <div className="flex items-start gap-3">
            <Upload size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-white text-sm font-medium">How it works</p>
              <p className="text-slate-400 text-xs mt-1">Your image is sent directly to the Anthropic Claude API using your personal API key. Nothing is stored on any server. Make sure to add your API key in Settings first.</p>
            </div>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
