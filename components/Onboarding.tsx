
import React, { useState } from 'react';
import { UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
  initialData?: UserProfile;
  isEditing?: boolean;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete, initialData, isEditing }) => {
  const [age, setAge] = useState(initialData?.age.toString() || '');
  const [height, setHeight] = useState(initialData?.height.toString() || '');
  const [weight, setWeight] = useState(initialData?.weight.toString() || '');
  const [goal, setGoal] = useState<'lose' | 'maintain'>(initialData?.goal || 'maintain');

  const calculateTarget = (a: number, h: number, w: number, g: string) => {
    // Basic BMR calculation (Mifflin-St Jeor simplified)
    const bmr = 10 * w + 6.25 * h - 5 * a + 5;
    const maintenance = Math.round(bmr * 1.3); // Lightly active default
    return g === 'lose' ? maintenance - 500 : maintenance;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const a = parseInt(age);
    const h = parseInt(height);
    const w = parseInt(weight);
    
    if (isNaN(a) || isNaN(h) || isNaN(w)) return;

    const targetCalories = calculateTarget(a, h, w, goal);
    onComplete({ age: a, height: h, weight: w, goal, targetCalories });
  };

  return (
    <div className="p-8 animate-fadeIn">
      {!isEditing && (
        <div className="mb-8">
          <h1 className="text-4xl font-black text-blue-600 mb-2">BurnFit</h1>
          <p className="text-gray-500 font-medium">By LD • Simple. Actionable. Friendly.</p>
        </div>
      )}

      <h2 className="text-2xl font-bold mb-6">{isEditing ? 'Update Your Stats' : "Let's get started!"}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Your Age</label>
          <input 
            type="number" 
            required
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="e.g. 25"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 outline-none transition-all text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Height (cm)</label>
          <input 
            type="number" 
            required
            value={height}
            onChange={(e) => setHeight(e.target.value)}
            placeholder="e.g. 175"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 outline-none transition-all text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">Weight (kg)</label>
          <input 
            type="number" 
            required
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            placeholder="e.g. 70"
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-400 outline-none transition-all text-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-2">What's your goal?</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setGoal('lose')}
              className={`py-3 px-4 rounded-xl border-2 transition-all font-bold ${
                goal === 'lose' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-400'
              }`}
            >
              Lose Weight
            </button>
            <button
              type="button"
              onClick={() => setGoal('maintain')}
              className={`py-3 px-4 rounded-xl border-2 transition-all font-bold ${
                goal === 'maintain' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-400'
              }`}
            >
              Maintain
            </button>
          </div>
        </div>

        <button 
          type="submit"
          className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:bg-blue-700 active:scale-95 transition-all mt-8"
        >
          {isEditing ? 'Save Changes' : 'Start My Journey'}
        </button>
      </form>
    </div>
  );
};

export default Onboarding;
