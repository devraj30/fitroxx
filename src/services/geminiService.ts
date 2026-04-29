import { GoogleGenAI, Type } from "@google/genai";
import { NutritionAnalysis, UserProfile, AIWorkoutPlan, AIDietPlan, ChatMessage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const FLASH_MODEL = "gemini-3-flash-preview";
const PRO_MODEL = "gemini-3.1-pro-preview";

export async function getSimplifiedExplanation(topic: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: FLASH_MODEL,
      contents: `Explain the following fitness/coach topic in "Simple English" (very easy to understand for beginners, no jargon unless explained, structured with clear points): ${topic}`,
      config: {
        systemInstruction: "You are the FITROX AI Tutor. Your goal is to make complex sports science as easy as possible. Use a clear, encouraging tone. Keep it under 200 words."
      }
    });

    return response.text || "I'm having trouble simplifying this topic right now. Please try again later.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to FITROX Knowledge Base. Ensure your connection is stable.";
  }
}

export async function generateAIWorkout(user: UserProfile): Promise<AIWorkoutPlan | null> {
  try {
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: `Generate a personalized 7-day weekly workout plan for:
Name: ${user.fullName}, Age: ${user.age}, Sex: ${user.sex}
Weight: ${user.weightKg}kg, Height: ${user.heightCm}cm, BMI: ${user.bmi}
Level: ${user.fitnessLevel}, Goals: ${user.goals?.join(', ')}
Training Days: ${user.trainingDays}, Injuries: ${user.injuries?.join(', ') || 'None'}
Diet: ${user.dietType}`,
      config: {
        systemInstruction: "You are an elite fitness coach AI. Return ONLY valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planName: { type: Type.STRING },
            weeklyGoal: { type: Type.STRING },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.STRING },
                  type: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  exercises: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        sets: { type: Type.NUMBER },
                        reps: { type: Type.STRING },
                        notes: { type: Type.STRING }
                      },
                      required: ["name", "sets", "reps", "notes"]
                    }
                  },
                  coachNote: { type: Type.STRING }
                },
                required: ["day", "type", "focus", "duration", "exercises", "coachNote"]
              }
            }
          },
          required: ["planName", "weeklyGoal", "days"]
        }
      }
    });

    if (response.text) return JSON.parse(response.text) as AIWorkoutPlan;
    return null;
  } catch (error) {
    console.error("AI Workout Error:", error);
    return null;
  }
}

export async function generateAIDiet(user: UserProfile): Promise<AIDietPlan | null> {
  try {
    const response = await ai.models.generateContent({
      model: PRO_MODEL,
      contents: `Generate a personalized daily diet plan for:
Age: ${user.age}, Weight: ${user.weightKg}kg, Height: ${user.heightCm}cm
Goals: ${user.goals?.join(', ')}, Diet: ${user.dietType}
Level: ${user.fitnessLevel}`,
      config: {
        systemInstruction: "You are an elite nutrition coach AI. Return ONLY valid JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            dailyCalories: { type: Type.NUMBER },
            proteinTarget: { type: Type.NUMBER },
            carbTarget: { type: Type.NUMBER },
            fatTarget: { type: Type.NUMBER },
            meals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.STRING },
                  name: { type: Type.STRING },
                  foods: { type: Type.ARRAY, items: { type: Type.STRING } },
                  protein: { type: Type.NUMBER },
                  carbs: { type: Type.NUMBER },
                  fats: { type: Type.NUMBER },
                  calories: { type: Type.NUMBER },
                  tip: { type: Type.STRING }
                },
                required: ["time", "name", "foods", "protein", "carbs", "fats", "calories", "tip"]
              }
            },
            hydrationGoal: { type: Type.NUMBER },
            supplements: { type: Type.ARRAY, items: { type: Type.STRING } },
            coachNotes: { type: Type.STRING }
          },
          required: ["dailyCalories", "proteinTarget", "carbTarget", "fatTarget", "meals", "hydrationGoal", "supplements", "coachNotes"]
        }
      }
    });

    if (response.text) return JSON.parse(response.text) as AIDietPlan;
    return null;
  } catch (error) {
    console.error("AI Diet Error:", error);
    return null;
  }
}

export async function chatWithMentor(messages: ChatMessage[], user: UserProfile): Promise<string> {
  try {
    const chat = ai.chats.create({
      model: PRO_MODEL,
      config: {
        systemInstruction: `You are FITROX Coach AI — an elite fitness coach and business mentor.
The user is: ${user.fullName}, ${user.age} years old, ${user.fitnessLevel} level.
Goals: ${user.goals?.join(', ')}.
You are direct, knowledgeable, and motivating. Never vague. Max 3 short paragraphs.
You know about: Hyrox training, fitness science, nutrition, building a coaching business.`
      }
    });

    const lastMessage = messages[messages.length - 1].content;
    const response = await chat.sendMessage({ message: lastMessage });
    return response.text || "I apologize, but I am unable to respond at the moment. Please try again.";
  } catch (error) {
    console.error("Coach Chat Error:", error);
    return "Neural link interference. Message could not be processed.";
  }
}

export async function analyzeNutrition(input: string | { mimeType: string, data: string }): Promise<NutritionAnalysis | null> {
  try {
    const isImage = typeof input !== 'string';
    const contents = isImage 
      ? { parts: [{ inlineData: input }, { text: "Identify the food in this image and provide estimated nutrition info. Focus on the main dish." }] }
      : `Provide estimated nutrition info for: ${input}`;

    const response = await ai.models.generateContent({
      model: FLASH_MODEL,
      contents: contents,
      config: {
        systemInstruction: "You are a professional nutrition scanner. Provide the most accurate estimates possible based on the food and quantity. If quantity is not provided, assume a standard single serving.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            foodName: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fats: { type: Type.NUMBER },
            servingSize: { type: Type.STRING }
          },
          required: ["foodName", "calories", "protein", "carbs", "fats", "servingSize"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as NutritionAnalysis;
    }
    return null;
  } catch (error) {
    console.error("Nutrition Scan Error:", error);
    return null;
  }
}
