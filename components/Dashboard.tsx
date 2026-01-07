
import React, { useState } from 'react';
import { UserProfile, DailyLog, FoodEntry, ActivityEntry } from '../types';
import { Plus, Flame, Utensils, Zap, X, ChevronRight, Activity, Camera } from 'lucide-react';
import { fixMyDaySuggestion } from '../services/geminiService';

interface DashboardProps {
  profile: UserProfile;
  log: DailyLog;
  onAddFood: (food: Omit<FoodEntry, 'id' | 'timestamp'>) => void;
  onAddActivity: (activity: Omit<ActivityEntry, 'id' | 'timestamp'>) => void;
  onRemoveFood: (id: string) => void;
  onRemoveActivity: (id: string) => void;
  onOpenScanner: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  profile, log, onAddFood, onAddActivity, onRemoveFood, onRemoveActivity, onOpenScanner 
}) => {
  const [showAddFood, setShowAddFood] = useState(false);
  const [showAddActivity, setShowAddActivity] = useState(false);
  const [fixSuggestion, setFixSuggestion] = useState<string | null>(null);
  const [isFixing, setIsFixing] = useState(false);

  const totalEaten = log.eaten.reduce((sum, f) => sum + f.calories, 0);
  const totalBurned = log.burned.reduce((sum, b) => sum + b.caloriesBurned, 0);
  const net = totalEaten - totalBurned;
  const target = profile.targetCalories;
  
  const burnScore = Math.min(100, Math.round((totalBurned / 300) * 100));

  const handleFixMyDay = async () => {
    setIsFixing(true);
    const suggestion = await fixMyDaySuggestion(profile, log);
    setFixSuggestion(suggestion);
    setIsFixing(false);
  };

  const microWorkouts = [
    { name: "5-minute walk", burn: 25 },
    { name: "10-minute stretch", burn: 15 },
    { name: "7-minute home exercise", burn: 50 },
    { name: "15-minute cleaning", burn: 40 }
  ];

  return (
    <div className="p-6">
      <header className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900">Today</h1>
          <p className="text-gray-500 font-medium">{new Date().toDateString()}</p>
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-gray-400 uppercase tracking-widest">Burn Score</div>
          <div className="text-4xl font-black text-orange-500">{burnScore}</div>
        </div>
      </header>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-8">
        <div className="flex justify-between items-center mb-6">
          <div className="text-center flex-1 border-r border-gray-100">
            <div className="text-xs font-bold text-gray-400 uppercase">Eaten</div>
            <div className="text-2xl font-black text-blue-600">{totalEaten}</div>
          </div>
          <div className="text-center flex-1 border-r border-gray-100">
            <div className="text-xs font-bold text-gray-400 uppercase">Burned</div>
            <div className="text-2xl font-black text-orange-500">{totalBurned}</div>
          </div>
          <div className="text-center flex-1">
            <div className="text-xs font-bold text-gray-400 uppercase">Net</div>
            <div className="text-2xl font-black text-gray-900">{net}</div>
          </div>
        </div>

        <div className="relative h-4 w-full bg-gray-100 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full transition-all duration-500 ${net > target ? 'bg-red-500' : 'bg-blue-500'}`}
            style={{ width: `${Math.min(100, (net / target) * 100)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-bold text-gray-400">
          <span>0 kcal</span>
          <span>Target: {target} kcal</span>
        </div>
      </div>

      <div className="mb-8">
        <button 
          onClick={handleFixMyDay}
          disabled={isFixing}
          className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black text-lg shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50"
        >
          <Zap size={24} fill="currentColor" />
          {isFixing ? 'Consulting Coach...' : 'Fix My Day'}
        </button>
        {fixSuggestion && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-100 rounded-2xl animate-fadeIn">
            <p className="text-blue-800 font-bold">Coach says:</p>
            <p className="text-blue-900 font-medium">{fixSuggestion}</p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900">
              <Utensils size={20} className="text-blue-600" />
              Meals
            </h3>
            <button 
              onClick={() => setShowAddFood(true)}
              className="p-2 bg-blue-50 text-blue-600 rounded-full active:scale-90 transition-all"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="space-y-3">
            {log.eaten.length === 0 ? (
              <p className="text-gray-400 text-sm italic">No meals logged yet.</p>
            ) : (
              log.eaten.map(food => (
                <div key={food.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <div className="font-bold text-gray-900">{food.name}</div>
                      <div className="text-xs font-black text-blue-600 uppercase tracking-tight">{food.calories} kcal</div>
                    </div>
                    <button onClick={() => onRemoveFood(food.id)} className="text-gray-300 hover:text-red-500 transition-colors p-1">
                      <X size={18} />
                    </button>
                  </div>
                  {food.description && (
                    <p className="text-sm text-gray-700 mt-1 leading-snug border-t border-gray-50 pt-2 font-medium">
                      {food.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold flex items-center gap-2 text-gray-900">
              <Activity size={20} className="text-orange-500" />
              Activities
            </h3>
            <button 
              onClick={() => setShowAddActivity(true)}
              className="p-2 bg-orange-50 text-orange-500 rounded-full active:scale-90 transition-all"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="space-y-3">
            {log.burned.length === 0 ? (
              <p className="text-gray-400 text-sm italic">No activities logged yet.</p>
            ) : (
              log.burned.map(act => (
                <div key={act.id} className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                  <div>
                    <div className="font-bold text-gray-900">{act.type}</div>
                    <div className="text-xs font-bold text-orange-600">{act.minutes}m • -{act.caloriesBurned} kcal</div>
                  </div>
                  <button onClick={() => onRemoveActivity(act.id)} className="text-gray-300 hover:text-red-500 transition-colors">
                    <X size={18} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
            <Zap size={20} className="text-yellow-500" />
            Quick Burns
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {microWorkouts.map((workout, idx) => (
              <button 
                key={idx}
                onClick={() => onAddActivity({ type: workout.name, minutes: parseInt(workout.name), caloriesBurned: workout.burn })}
                className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-50 active:bg-gray-50 transition-colors text-gray-900"
              >
                <div className="font-bold text-gray-800">{workout.name}</div>
                <div className="flex items-center gap-2 font-black text-orange-500">
                  -{workout.burn} kcal
                  <ChevronRight size={16} />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {showAddFood && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end animate-fadeIn">
          <div className="bg-white w-full rounded-t-[2.5rem] p-8 animate-slideUp max-w-md mx-auto overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-gray-900">Add Meal</h3>
              <button onClick={() => setShowAddFood(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const name = (e.currentTarget.elements.namedItem('name') as HTMLInputElement).value;
              const cal = parseInt((e.currentTarget.elements.namedItem('calories') as HTMLInputElement).value);
              const desc = (e.currentTarget.elements.namedItem('description') as HTMLTextAreaElement).value;
              if (name && cal) {
                onAddFood({ name, calories: cal, description: desc });
                setShowAddFood(false);
              }
            }}>
              <div className="space-y-4 text-gray-900">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Meal Name</label>
                  <input 
                    name="name" 
                    placeholder="e.g. Chicken Salad" 
                    className="w-full px-4 py-4 bg-gray-100 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 font-bold" 
                    required 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Calories</label>
                  <input 
                    name="calories" 
                    type="number" 
                    placeholder="kcal" 
                    className="w-full px-4 py-4 bg-gray-100 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 font-bold" 
                    required 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Details</label>
                  <textarea 
                    name="description" 
                    placeholder="Describe the food..." 
                    rows={3}
                    className="w-full px-4 py-4 bg-gray-100 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 font-bold resize-none" 
                  />
                </div>
                
                <div className="pt-2 space-y-3">
                  <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold shadow-lg active:scale-[0.98] transition-all">
                    Save Meal
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { setShowAddFood(false); onOpenScanner(); }}
                    className="w-full py-4 bg-blue-50 text-blue-600 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                  >
                    <Camera size={20} /> AI Photo Scanner
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddActivity && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end animate-fadeIn">
          <div className="bg-white w-full rounded-t-[2.5rem] p-8 animate-slideUp max-w-md mx-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-gray-900">Add Activity</h3>
              <button onClick={() => setShowAddActivity(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              const type = (e.currentTarget.elements.namedItem('type') as HTMLInputElement).value;
              const mins = parseInt((e.currentTarget.elements.namedItem('minutes') as HTMLInputElement).value);
              if (type && mins) {
                onAddActivity({ type, minutes: mins, caloriesBurned: mins * 5 });
                setShowAddActivity(false);
              }
            }}>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Activity Type</label>
                  <input 
                    name="type" 
                    placeholder="e.g. Walking" 
                    className="w-full px-4 py-4 bg-gray-100 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 font-bold" 
                    required 
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1">Duration (min)</label>
                  <input 
                    name="minutes" 
                    type="number" 
                    placeholder="Minutes" 
                    className="w-full px-4 py-4 bg-gray-100 rounded-2xl outline-none text-gray-900 placeholder:text-gray-400 font-bold" 
                    required 
                  />
                </div>
                <button type="submit" className="w-full py-4 bg-orange-500 text-white rounded-2xl font-bold shadow-lg active:scale-[0.98] transition-all mt-4">
                  Save Activity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
