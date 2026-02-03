import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse, PlayerStats, Rank, EmailIntel } from "../types";

// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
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

  const details = playerStats.details;

  const prompt = `
    Role: You are "The System", a game-like interface managing a human player.
    
    PLAYER PROFILE:
    - Name: ${playerStats.username}
    - Age/Job: ${details?.age || 'Unknown'} / ${details?.occupation || 'Unknown'}
    - Main Goal: "${details?.mainGoal || 'Unknown'}"
    - Fatal Weakness: "${details?.weakness || 'Unknown'}"
    - Greatest Strength: "${details?.strength || 'Unknown'}"
    - Current Class: ${playerStats.class}
    - Current Level: ${playerStats.level}

    Task: Analyze the user's input task and convert it into a Quest.
    User Input: "${taskDescription}"
    Current Weakest Stat: ${weakestStat}

    Rules:
    1. Assign a Rank (E, D, C, B, A, S) based on difficulty AND relevance to the Player's Goal/Weakness.
       - IMPORTANT: Scale standards with Level. A 'B' rank task at Level 1 is only 'D' rank at Level 10.
       - If the task directly attacks their Weakness or advances their Main Goal significantly, bump the Rank UP.
       - E: Trivial (Taking out trash, drinking water)
       - D: Routine (Emails, 30 min chore)
       - C: Moderate (Gym session, 2 hours deep work)
       - B: Hard (Complex project, overcoming fear)
       - A: Severe (Marathon, Launching product)
       - S: Impossible (Life-changing event)
    2. Determine which Attributes are buffed.
    3. Provide short, cold, objective reasoning referencing their goals if applicable.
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
    return {
      rank: 'E',
      statImpact: [{ stat: 'Discipline', value: 1 }],
      reasoning: "System connection unstable. Default rank assigned."
    };
  }
};

export const appraiseItem = async (itemName: string, playerStats: PlayerStats): Promise<{ cost: number; reasoning: string }> => {
  const details = playerStats.details;

  const prompt = `
    Role: You are the MERCILESS Shopkeeper of The System. 
    The user wants to buy a reward: "${itemName}".
    
    PLAYER CONTEXT:
    - Level: ${playerStats.level}
    - Main Goal: "${details?.mainGoal}"
    - Weakness: "${details?.weakness}"
    - Current Gold: ${playerStats.gold} (Note: E-Rank quest = 20g, D-Rank = 50g).

    PRICING RULES (STRICT/HARD MODE):
    1. Rewards are distractions. Make them expensive.
    2. INFLATION: Multiply base cost by (1 + Level * 0.15). The higher the level, the more expensive "distractions" become.
    3. IF the item feeds their Weakness (e.g., they want "Cheat Meal" but goal is "Lose Weight", or "Video Games" but weakness is "Procrastination"): TRIPLE THE PRICE.
    4. A "10 minute scroll/reel" is a dopamine hit. Base cost 100g -> at Level 10 it should be ~250g.
    5. A "Cheat Meal" or significant break should be 500g+ Base.
    6. Be arrogant. Scold them if the reward counteracts their goals.
    
    Output JSON only.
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
    return { cost: 100, reasoning: "Evaluation failed. Default penalty applied." };
  } catch (e) {
    return { cost: 100, reasoning: "System offline. Standard tax applied." };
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


export const generateBonusQuest = async (player: PlayerStats, recentFailures: string[]): Promise<any> => {
  const details = player.details;

  const prompt = `
    Role: You are THE SYSTEM, the harsh architect of the player's growth.
    
    PLAYER PROFILE:
    - Name: ${player.username}
    - Class: ${player.class}
    - Level: ${player.level}
    - Goal: "${details?.mainGoal || 'Unknown'}"
    - Weakness: "${details?.weakness || 'Unknown'}"
    - Strength: "${details?.strength || 'Unknown'}"
    - Attributes: ${JSON.stringify(player.attributes)}

    CONTEXT:
    The player has recently failed these tasks: ${recentFailures.length > 0 ? recentFailures.join(', ') : 'None'}.
    
    GENERATE ONE "BONUS QUEST":
    1. Difficulty MUST be 'A' (Severe) or 'S' (Impossible). NO MERCY.
    2. Since player is Level ${player.level}, standards are high. This must be genuinely difficult for them.
    3. Logic: Attack their weakness directly OR force a massive step towards their goal.
    4. If they have recent failures, the quest should be a "Redemption Arc" related to those failures.
    5. Provide specific Attribute Buffs that are high value (e.g. +5 to +10).

    OUTPUT SCHEMA (JSON Only):
    {
      "title": "Short, Epic Title",
      "description": "Ruthless description of what must be done.",
      "rank": "A" | "S",
      "rewards": {
        "xp": number (High amount, e.g. 500-2000),
        "gold": number (High amount, e.g. 500-2000),
        "attributes": [{"stat": string, "value": number}]
      }
    }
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
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            rank: { type: Type.STRING, enum: ['A', 'S'] },
            rewards: {
              type: Type.OBJECT,
              properties: {
                xp: { type: Type.INTEGER },
                gold: { type: Type.INTEGER },
                attributes: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      stat: { type: Type.STRING },
                      value: { type: Type.INTEGER }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (e) {
    console.error("Bonus Quest Generation Failed:", e);
    return null;
  }
};