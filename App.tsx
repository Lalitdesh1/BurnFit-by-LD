
import React, { useState, useEffect, useCallback } from 'react';
import { 
  AppScreen, 
  UserProfile, 
  DailyLog, 
  FoodEntry, 
  ActivityEntry 
} from './types';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import AICoach from './components/AICoach';
import FoodScanner from './components/FoodScanner';
import { 
  LayoutDashboard, 
  MessageSquare, 
  Settings, 
  Zap, 
  Camera 
} from 'lucide-react';

const STORAGE_KEY_PROFILE = 'burnfit_profile';
const STORAGE_KEY_LOGS = 'burnfit_logs';

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>(AppScreen.DASHBOARD);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyLog, setDailyLog] = useState<DailyLog>({
    date: new Date().toLocaleDateString(),
    eaten: [],
    burned: []
  });

  // Load state from local storage
  useEffect(() => {
    const savedProfile = localStorage.getItem(STORAGE_KEY_PROFILE);
    const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
    
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    } else {
      setScreen(AppScreen.ONBOARDING);
    }

    if (savedLogs) {
      const logsMap: Record<string, DailyLog> = JSON.parse(savedLogs);
      const today = new Date().toLocaleDateString();
      if (logsMap[today]) {
        setDailyLog(logsMap[today]);
      }
    }
  }, []);

  // Save changes to local storage
  const saveLogs = useCallback((newLog: DailyLog) => {
    const savedLogs = localStorage.getItem(STORAGE_KEY_LOGS);
    const logsMap: Record<string, DailyLog> = savedLogs ? JSON.parse(savedLogs) : {};
    logsMap[newLog.date] = newLog;
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logsMap));
    setDailyLog(newLog);
  }, []);

  const handleProfileComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(newProfile));
    setScreen(AppScreen.DASHBOARD);
  };

  const addFood = (food: Omit<FoodEntry, 'id' | 'timestamp'>) => {
    const newEntry: FoodEntry = {
      ...food,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    const updatedLog = { ...dailyLog, eaten: [...dailyLog.eaten, newEntry] };
    saveLogs(updatedLog);
  };

  const addActivity = (activity: Omit<ActivityEntry, 'id' | 'timestamp'>) => {
    const newEntry: ActivityEntry = {
      ...activity,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now()
    };
    const updatedLog = { ...dailyLog, burned: [...dailyLog.burned, newEntry] };
    saveLogs(updatedLog);
  };

  const removeFood = (id: string) => {
    const updatedLog = { ...dailyLog, eaten: dailyLog.eaten.filter(f => f.id !== id) };
    saveLogs(updatedLog);
  };

  const removeActivity = (id: string) => {
    const updatedLog = { ...dailyLog, burned: dailyLog.burned.filter(a => a.id !== id) };
    saveLogs(updatedLog);
  };

  if (!profile && screen !== AppScreen.ONBOARDING) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const renderScreen = () => {
    switch (screen) {
      case AppScreen.ONBOARDING:
        return <Onboarding onComplete={handleProfileComplete} initialData={profile || undefined} />;
      case AppScreen.DASHBOARD:
        return (
          <Dashboard 
            profile={profile!} 
            log={dailyLog} 
            onAddFood={addFood} 
            onAddActivity={addActivity}
            onRemoveFood={removeFood}
            onRemoveActivity={removeActivity}
            onOpenScanner={() => setScreen(AppScreen.SCANNER)}
          />
        );
      case AppScreen.COACH:
        return <AICoach profile={profile!} log={dailyLog} />;
      case AppScreen.SCANNER:
        return <FoodScanner onScan={(food) => { addFood(food); setScreen(AppScreen.DASHBOARD); }} onCancel={() => setScreen(AppScreen.DASHBOARD)} />;
      case AppScreen.SETTINGS:
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold mb-6">Profile Settings</h2>
            <Onboarding onComplete={handleProfileComplete} initialData={profile || undefined} isEditing={true} />
            <button 
              onClick={() => setScreen(AppScreen.DASHBOARD)}
              className="mt-4 w-full py-3 bg-gray-200 text-gray-800 rounded-xl font-medium"
            >
              Go Back
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto shadow-xl relative">
      <main className="flex-1 overflow-y-auto pb-24">
        {renderScreen()}
      </main>

      {/* Navigation Bar */}
      {screen !== AppScreen.ONBOARDING && screen !== AppScreen.SCANNER && (
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-between items-center z-40 max-w-md mx-auto shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
          <button 
            onClick={() => setScreen(AppScreen.DASHBOARD)}
            className={`flex flex-col items-center gap-1 ${screen === AppScreen.DASHBOARD ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <LayoutDashboard size={24} />
            <span className="text-xs">Home</span>
          </button>
          <button 
            onClick={() => setScreen(AppScreen.SCANNER)}
            className="flex flex-col items-center gap-1 p-3 -mt-10 bg-blue-600 text-white rounded-full shadow-lg transition-transform active:scale-90"
          >
            <Camera size={28} />
          </button>
          <button 
            onClick={() => setScreen(AppScreen.COACH)}
            className={`flex flex-col items-center gap-1 ${screen === AppScreen.COACH ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <MessageSquare size={24} />
            <span className="text-xs">Coach</span>
          </button>
          <button 
            onClick={() => setScreen(AppScreen.SETTINGS)}
            className={`flex flex-col items-center gap-1 ${screen === AppScreen.SETTINGS ? 'text-blue-600' : 'text-gray-400'}`}
          >
            <Settings size={24} />
            <span className="text-xs">Settings</span>
          </button>
        </nav>
      )}
    </div>
  );
};

export default App;
