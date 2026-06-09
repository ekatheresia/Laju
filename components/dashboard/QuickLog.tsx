'use client';
import React, { useState } from 'react';
import { Plus, Dumbbell, Utensils, Moon, Scale } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { WorkoutForm } from '@/components/forms/WorkoutForm';
import { NutritionForm } from '@/components/forms/NutritionForm';
import { SleepForm } from '@/components/forms/SleepForm';
import { WeightForm } from '@/components/forms/WeightForm';

interface Props { onUpdate: () => void }

export function QuickLog({ onUpdate }: Props) {
  const [modal, setModal] = useState<null | 'workout' | 'nutrition' | 'sleep' | 'weight'>(null);

  const close = () => { setModal(null); onUpdate(); };

  return (
    <>
      <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-slate-100 mb-3 flex items-center gap-2">
          <Plus size={16} className="text-green-400" />
          Quick Log
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" size="sm" onClick={() => setModal('workout')} className="justify-start">
            <Dumbbell size={15} className="text-blue-400" /> Workout
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setModal('nutrition')} className="justify-start">
            <Utensils size={15} className="text-green-400" /> Meal
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setModal('sleep')} className="justify-start">
            <Moon size={15} className="text-purple-400" /> Sleep
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setModal('weight')} className="justify-start">
            <Scale size={15} className="text-orange-400" /> Weight
          </Button>
        </div>
      </div>

      <Modal isOpen={modal === 'workout'} onClose={close} title="Log Workout" size="lg">
        <WorkoutForm onSave={close} onCancel={close} />
      </Modal>
      <Modal isOpen={modal === 'nutrition'} onClose={close} title="Log Meal" size="lg">
        <NutritionForm onSave={close} onCancel={close} />
      </Modal>
      <Modal isOpen={modal === 'sleep'} onClose={close} title="Log Sleep" size="md">
        <SleepForm onSave={close} onCancel={close} />
      </Modal>
      <Modal isOpen={modal === 'weight'} onClose={close} title="Log Weight" size="sm">
        <WeightForm onSave={close} onCancel={close} />
      </Modal>
    </>
  );
}
