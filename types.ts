
export interface UserProfile {
  age: number;
  height: number;
  weight: number;
  goal: 'lose' | 'maintain';
  targetCalories: number;
}

export interface ActivityEntry {
  id: string;
  type: string;
  minutes: number;
  caloriesBurned: number;
  timestamp: number;
}

export interface FoodEntry {
  id: string;
  name: string;
  calories: number;
  description?: string;
  timestamp: number;
}

export interface DailyLog {
  date: string;
  eaten: FoodEntry[];
  burned: ActivityEntry[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export enum AppScreen {
  ONBOARDING = 'ONBOARDING',
  DASHBOARD = 'DASHBOARD',
  COACH = 'COACH',
  SCANNER = 'SCANNER',
  SETTINGS = 'SETTINGS'
}
