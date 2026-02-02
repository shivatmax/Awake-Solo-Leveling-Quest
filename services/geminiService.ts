import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, PlayerStats, Rank, EmailIntel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_MODEL = 'gemini-2.5-flash-preview-09-2025';

export const analyzeQuest = async (
  taskDescription: string,
  playerStats: PlayerStats
): Promise<AnalysisResponse> => {
  
  // Find weakest stat to encourage growth
  const entries = Object.entries(playerStats.attributes);
  entries.sort((a, b) => a[1] - b[1]);
  const weakestStat = entries[0][0];

  const prompt = `
    Role: You are "The System", a game-like interface managing a human player.
    Task: Analyze the user's input task and convert it into a Quest.
    User Task: "${taskDescription}"
    Current Weakest Stat: ${weakestStat}

    Rules:
    1. Assign a Rank (E, D, C, B, A, S) based on difficulty and impact.
       - E: Trivial (Taking out trash)
       - C: Moderate (Finish a work project)
       - S: Life-changing (Start a business, Run a marathon)
    2. Determine which Attributes (Creativity, Courage, Wealth, Connection, Health, Personality, Discipline) are buffed.
    3. You usually bias rewards slightly towards the user's weakest stat (${weakestStat}) if relevant.
    4. Provide short, cold, objective reasoning.
  `;

  try {
    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rank: { type: Type.STRING, enum: ['E', 'D', 'C', 'B', 'A', 'S'] },
            statImpact: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stat: { type: Type.STRING, enum: ['Creativity', 'Courage', 'Wealth', 'Connection', 'Health', 'Personality', 'Discipline'] },
                  value: { type: Type.INTEGER }
                }
              }
            },
            reasoning: { type: Type.STRING }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResponse;
    }
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback
    return {
      rank: 'E',
      statImpact: [{ stat: 'Discipline', value: 1 }],
      reasoning: "System connection unstable. Default rank assigned."
    };
  }
};

export const appraiseItem = async (itemName: string): Promise<{ cost: number; reasoning: string }> => {
  const prompt = `
    You are the Shopkeeper of The System. 
    The user wants to add a custom reward: "${itemName}".
    Evaluate its "Real-world luxury" or "Value" and assign a Gold Cost.
    Rough Scale:
    - 20 Gold: Small treat (Coffee)
    - 100 Gold: Medium reward (Movie, Game)
    - 1000 Gold: Large reward (Day trip, Fancy Dinner)
    
    Be strict. Inflation is not allowed.
  `;

  try {
     const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            cost: { type: Type.INTEGER },
            reasoning: { type: Type.STRING }
          }
        }
      }
    });
    
    if (response.text) {
        return JSON.parse(response.text);
    }
    return { cost: 50, reasoning: "Evaluation failed." };
  } catch (e) {
      return { cost: 50, reasoning: "System offline." };
  }
}

export const batchAnalyzeEmails = async (
    emails: { id: string; subject: string; sender: string; snippet: string }[]
): Promise<{ id: string; isImportant: boolean; summary: string }[]> => {
    if (emails.length === 0) return [];

    const prompt = `
      You are an Intelligence Officer. Analyze this batch of emails.
      Determine if each email is "Important" (Requires action, personal communication, or urgent info) vs "Noise" (Newsletters, Promotions, Automated Notifications, Spam).
      Provide a 1-sentence summary for each.
      
      Input Data:
      ${JSON.stringify(emails)}
    `;

    try {
        const response = await ai.models.generateContent({
            model: ANALYSIS_MODEL,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            id: { type: Type.STRING },
                            isImportant: { type: Type.BOOLEAN },
                            summary: { type: Type.STRING }
                        }
                    }
                }
            }
        });

        if (response.text) {
            return JSON.parse(response.text);
        }
        return [];
    } catch (e) {
        console.error("Email batch analysis failed", e);
        return [];
    }
};