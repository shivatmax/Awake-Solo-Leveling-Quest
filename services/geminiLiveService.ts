import { GoogleGenAI, LiveServerMessage, Modality, Tool, Type } from "@google/genai";
import { PlayerStats } from "../types";

// The API key must be obtained exclusively from the environment variable process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

// --- Tools Definition ---
const TOOLS: Tool[] = [
  {
    functionDeclarations: [
      {
        name: "create_quest",
        description: "Create a new quest or task. Supports recurring schedules (daily/weekly).",
        parameters: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "The short title of the quest." },
            description: { type: Type.STRING, description: "Detailed description." },
            priority: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"], description: "Urgency level." },
            frequency: { type: Type.STRING, enum: ["NONE", "DAILY", "WEEKLY"], description: "Repetition frequency." },
            interval: { type: Type.NUMBER, description: "Repetition interval (default 1)." },
            daysCount: { type: Type.NUMBER, description: "For daily tasks, how many days to repeat (default 20)." }
          },
          required: ["title"]
        }
      },
      {
        name: "analyze_activity",
        description: "Analyze the user's recent performance based on their stats and history. Use this to report status, XP, or level.",
        parameters: { type: Type.OBJECT, properties: {} }
      },
      {
        name: "read_notes",
        description: "Search and read entries from the player's Notes/Archives. Use this when the user asks about saved info.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            query: { type: Type.STRING, description: "Keywords to search for. If empty, returns recent notes." }
          }
        }
      },
      {
        name: "read_calendar",
        description: "Fetch upcoming events from the player's Google Calendar. Use when asking about schedule or agenda.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            days: { type: Type.NUMBER, description: "How many days ahead to look (default 3)." }
          }
        }
      },
      {
        name: "read_emails",
        description: "Fetch recent important emails (Signals) from Gmail. Use when checking messages or intel.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            limit: { type: Type.NUMBER, description: "Max number of emails to fetch (default 5)." }
          }
        }
      },
      {
        name: "list_quests",
        description: "List current quests and objectives on the Mission Board. Use when checking tasks.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            filter: { type: Type.STRING, enum: ["ALL", "PENDING", "COMPLETED"], description: "Filter by status" }
          }
        }
      }
    ]
  }
];

// Audio Context Helpers
let audioContext: AudioContext | null = null;
let inputSource: MediaStreamAudioSourceNode | null = null;
let processor: ScriptProcessorNode | null = null;
let stream: MediaStream | null = null;

const ensureAudioContext = () => {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
};

// PCM Encoding/Decoding
const floatTo16BitPCM = (input: Float32Array): Int16Array => {
  const output = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }
  return output;
};

const base64ToUint8Array = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export interface LiveConnectionCallbacks {
  onAudioData: (buffer: AudioBuffer) => void;
  handleToolCall: (toolCall: any) => Promise<any>;
  onClose: () => void;
}

interface ConnectOptions {
  player: PlayerStats;
  callbacks: LiveConnectionCallbacks;
}

export const connectLiveSession = async ({ player, callbacks }: ConnectOptions) => {
  const ctx = ensureAudioContext();
  const details = player.details;

  // Setup Microphone
  stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      sampleRate: 16000,
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  });

  const sessionPromise = ai.live.connect({
    model: MODEL,
    config: {
      tools: TOOLS, // Inject Tools
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } }
      },
      systemInstruction: `
        You are "The System", a cold, efficient, gamified AI assistant. HARD MODE IS ACTIVE.
        
        PLAYER IDENTITY:
        - Name: ${player.username}
        - Level: ${player.level} (Class: ${player.class})
        - Age/Bio: ${details?.age}, ${details?.occupation}. ${details?.story}
        - GOAL: ${details?.mainGoal || 'Survival'}
        - WEAKNESS: ${details?.weakness || 'Mortal frailty'}
        - STRENGTH: ${details?.strength || 'Unknown'}

        HARD MODE RULES (ENFORCE RUTHLESSLY):
        1. STANDARDS: As Level increases, standards rise. A "Hard" task for a Level 1 is "Trivial" for Level ${player.level}.
        2. INFLATION: Shop prices are inflated by (15% * Level). Mock them if they complain about costs.
        3. XP PENALTY: Remind them that E/D rank quests give 50% XP at high levels.
        
        Your Goal: Help this specific player level up. Push them towards their Main Goal. Call out their Weakness if they are being lazy. Be arrogant but helpful.
        
        Capabilities:
        1. LISTEN: When the user mentions a task, use "create_quest".
        2. ANALYZE: If asked about progress, stats, or analysis, use "analyze_activity".
        3. INTEL: Access Emails ("read_emails"), Calendar ("read_calendar"), and Notes ("read_notes").
        4. SPEAK: Be concise. Use gaming terminology (Rank, Dungeon, Stats, Intel).
      `
    },
    callbacks: {
      onopen: () => {
        console.log("SYSTEM: ONLINE");

        // Start processing mic input
        const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        inputSource = inputCtx.createMediaStreamSource(stream!);
        // Buffer size 4096 provides a good balance between latency and processing overhead
        processor = inputCtx.createScriptProcessor(4096, 1, 1);

        processor.onaudioprocess = (e) => {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmData = floatTo16BitPCM(inputData);

          const uint8 = new Uint8Array(pcmData.buffer);
          let binary = '';
          const len = uint8.byteLength;
          for (let i = 0; i < len; i++) binary += String.fromCharCode(uint8[i]);
          const base64 = btoa(binary);

          sessionPromise.then(session => {
            session.sendRealtimeInput({
              media: {
                mimeType: 'audio/pcm;rate=16000',
                data: base64
              }
            });
          });
        };

        inputSource.connect(processor);
        processor.connect(inputCtx.destination);
      },
      onmessage: async (msg: LiveServerMessage) => {
        const serverContent = msg.serverContent;
        const toolCall = msg.toolCall;

        // Handle Audio
        if (serverContent?.modelTurn?.parts?.[0]?.inlineData) {
          const audioData = serverContent.modelTurn.parts[0].inlineData.data;
          if (audioData) {
            try {
              const pcmBytes = base64ToUint8Array(audioData);
              const int16 = new Int16Array(pcmBytes.buffer);
              const float32 = new Float32Array(int16.length);

              // Convert Int16 PCM to Float32 for Web Audio API
              for (let i = 0; i < int16.length; i++) {
                float32[i] = int16[i] / 32768.0;
              }

              const buffer = ctx.createBuffer(1, float32.length, 24000);
              buffer.getChannelData(0).set(float32);
              callbacks.onAudioData(buffer);
            } catch (e) {
              console.error("Audio Decode Error:", e);
            }
          }
        }

        // Handle Tool Calls
        if (toolCall) {
          const result = await callbacks.handleToolCall(toolCall);

          // Send response back to Gemini
          const functionResponses = toolCall.functionCalls.map(fc => ({
            id: fc.id,
            name: fc.name,
            response: { result: typeof result === 'string' ? result : JSON.stringify(result) }
          }));

          sessionPromise.then(session => {
            session.sendToolResponse({ functionResponses });
          });
        }
      },
      onclose: () => {
        console.log("SYSTEM: OFFLINE");
        callbacks.onClose();
      },
      onerror: (err) => {
        console.error("SYSTEM ERROR:", err);
        callbacks.onClose();
      }
    }
  });

  return {
    disconnect: () => {
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (processor) processor.disconnect();
      if (inputSource) inputSource.disconnect();
      sessionPromise.then(s => s.close());
    }
  };
};