
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { UserProfile, DailyLog, ChatMessage } from "../types";

// Note: process.env.API_KEY is automatically injected by the environment.
// You do not need to manually paste your key here.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCoachFeedback = async (
  profile: UserProfile,
  log: DailyLog,
  history: ChatMessage[]
): Promise<string> => {
  const totalEaten = log.eaten.reduce((sum, f) => sum + f.calories, 0);
  const totalBurned = log.burned.reduce((sum, b) => sum + b.caloriesBurned, 0);
  const net = totalEaten - totalBurned;

  const systemInstruction = `You are LD, the friendly and motivational AI coach for the BurnFit app. 
  Your tone is supportive, simple, and never judgmental. 
  The user profile: ${profile.age} years old, ${profile.height}cm, ${profile.weight}kg, Goal: ${profile.goal}.
  Today's Stats: Eaten: ${totalEaten}kcal, Burned: ${totalBurned}kcal, Net: ${net}kcal. Target: ${profile.targetCalories}kcal.
  
  Guidelines:
  - Keep responses short and punchy.
  - Use simple language.
  - Give actionable advice.
  - If they are over their budget, suggest a light walk or stretch.
  - If they are doing well, celebrate small wins.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: history.map(h => ({ role: h.role === 'user' ? 'user' : 'model', parts: [{ text: h.text }] })),
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text || "I'm here for you! Let's keep moving forward.";
  } catch (error) {
    console.error("Coach error:", error);
    return "I'm having a little trouble thinking right now, but you're doing great! Keep it up!";
  }
};

export const fixMyDaySuggestion = async (
  profile: UserProfile,
  log: DailyLog
): Promise<string> => {
  const totalEaten = log.eaten.reduce((sum, f) => sum + f.calories, 0);
  const totalBurned = log.burned.reduce((sum, b) => sum + b.caloriesBurned, 0);
  const net = totalEaten - totalBurned;

  const prompt = `Analyze my day and suggest ONE simple next action. 
  Stats: Eaten ${totalEaten}, Burned ${totalBurned}, Target ${profile.targetCalories}. 
  Current net is ${net}. 
  Provide a single, motivational sentence with an action like 'Try a 10-minute walk' or 'Perfect balance, maybe a quick stretch?'.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: "You are a brief fitness coach. One sentence max.",
        temperature: 0.8,
      },
    });
    return response.text || "Try a 5-minute brisk walk!";
  } catch {
    return "Let's take a 10-minute walk to refresh!";
  }
};

export const analyzeFoodImage = async (base64Image: string): Promise<{ name: string; calories: number; details: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: "Identify the food in this image. Estimate its calorie content and provide a brief breakdown of what it's likely made of (estimated ingredients and portions). Respond in JSON format." }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Name of the dish or food item" },
            calories: { type: Type.NUMBER, description: "Estimated calorie count" },
            details: { type: Type.STRING, description: "Brief breakdown of ingredients and portion sizes" }
          },
          required: ["name", "calories", "details"]
        }
      }
    });

    const json = JSON.parse(response.text || '{}');
    return {
      name: json.name || "Unknown Dish",
      calories: json.calories || 0,
      details: json.details || "No ingredients breakdown available."
    };
  } catch (error) {
    console.error("Vision error:", error);
    throw new Error("Could not analyze the image. Please try entering it manually.");
  }
};
