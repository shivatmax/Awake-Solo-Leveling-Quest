import React, { useEffect, useRef, useState } from 'react';
import { Mic, Power, Terminal, X, Cpu } from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { connectLiveSession } from '../../services/geminiLiveService';
import { useGame } from '../../context/GameContext';
import { playSystemSound } from '../../services/soundService';
import { nanoid } from 'nanoid';
import { Quest } from '../../types';
import { fetchCalendarEvents, fetchRecentEmails } from '../../services/googleService';

interface LogEntry {
    id: string;
    type: 'USER_AUDIO' | 'SYSTEM_AUDIO' | 'TOOL_CALL' | 'SYSTEM_INFO';
    content?: string;
    toolData?: any;
    timestamp: number;
}

export const SystemInterface: React.FC = () => {
    const { addQuest, player, quests, notes, session } = useGame();

    // UI State
    const [isOpen, setIsOpen] = useState(false);
    const [active, setActive] = useState(false); // Connection state
    const [isSpeaking, setIsSpeaking] = useState(false); // Visualizer state

    // Logic State
    const [logs, setLogs] = useState<LogEntry[]>([]);

    // Refs
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const disconnectRef = useRef<(() => void) | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);
    const nextStartTimeRef = useRef<number>(0);

    // Auto-scroll logs
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [logs, isOpen]);

    const addLog = (type: LogEntry['type'], content?: string, toolData?: any) => {
        setLogs(prev => [...prev, {
            id: Date.now().toString() + Math.random(),
            type,
            content,
            toolData,
            timestamp: Date.now()
        }]);
    };

    const handleToolExecution = async (toolCall: any): Promise<any> => {
        const calls = toolCall.functionCalls;
        if (!calls) return { result: "No function called" };

        let result = "Function executed.";

        for (const call of calls) {
            const args = call.args;

            if (call.name === 'create_quest') {
                // Handle Recurrence Logic
                const frequency = args.frequency || 'NONE';
                const interval = args.interval || 1;
                const weekDays = frequency === 'WEEKLY' ? [new Date().getDay()] : []; // Default to today if weekly

                // Calculate end date if daysCount provided
                let endDate = '';
                if (args.daysCount) {
                    const d = new Date();
                    d.setDate(d.getDate() + args.daysCount);
                    endDate = d.toLocaleDateString('en-CA');
                }

                const newQuest: Quest = {
                    id: nanoid(),
                    title: args.title,
                    description: args.description || 'System Generated',
                    rank: 'E',
                    status: 'PENDING',
                    type: 'DAILY',
                    rewards: { xp: 0, gold: 0, attributes: [] },
                    priority: (args.priority || 'MEDIUM') as any,
                    recurrenceConfig: {
                        frequency,
                        interval,
                        endDate,
                        weekDays: frequency === 'WEEKLY' ? weekDays : undefined
                    },
                    subtasks: [],
                    source: 'SYSTEM',
                    dueDate: new Date().toISOString()
                };
                await addQuest(newQuest, true);
                playSystemSound('SUCCESS');
                result = `Quest "${newQuest.title}" created successfully [${frequency}].`;
            }

            else if (call.name === 'analyze_activity') {
                // Construct a data payload for the AI to "read"
                const pendingQuests = quests.filter(q => q.status === 'PENDING').length;
                const completedQuests = quests.filter(q => q.status === 'COMPLETED').length;
                const attributes = Object.entries(player.attributes).map(([k, v]) => `${k}:${v}`).join(', ');

                result = `
                  PLAYER ANALYSIS:
                  Level: ${player.level}
                  Class: ${player.class}
                  XP: ${player.xp} / ${player.xpToNextLevel}
                  Current Quests Pending: ${pendingQuests}
                  Quests Completed: ${completedQuests}
                  Attributes: ${attributes}
                  Main Goal: ${player.details?.mainGoal || 'Unknown'}
                  Weakness: ${player.details?.weakness || 'None'}
              `;
            }

            else if (call.name === 'read_notes') {
                const query = (args.query || '').toLowerCase();
                const foundNotes = notes.filter(n =>
                    !query ||
                    n.title.toLowerCase().includes(query) ||
                    n.content.toLowerCase().includes(query)
                ).slice(0, 5); // Limit to 5 for brevity

                if (foundNotes.length === 0) {
                    result = "No matching archives found.";
                } else {
                    result = `FOUND ${foundNotes.length} ENTRIES:\n` + foundNotes.map(n =>
                        `[${n.updatedAt.split('T')[0]}] ${n.title}: ${n.content.substring(0, 100)}...`
                    ).join('\n');
                }
            }

            else if (call.name === 'read_calendar') {
                if (!session?.provider_token) {
                    result = "ERROR: Google Calendar link not active.";
                } else {
                    try {
                        const events = await fetchCalendarEvents(session.provider_token);
                        const now = new Date();
                        const limit = args.days || 3;
                        const cutoff = new Date();
                        cutoff.setDate(now.getDate() + limit);

                        const upcoming = events.filter(e => {
                            const start = new Date(e.start.dateTime || e.start.date || '');
                            return start >= now && start <= cutoff;
                        }).slice(0, 5);

                        if (upcoming.length === 0) {
                            result = "No upcoming events in timeline for the requested period.";
                        } else {
                            result = "UPCOMING SCHEDULE:\n" + upcoming.map(e =>
                                `- [${new Date(e.start.dateTime || e.start.date || '').toLocaleString()}] ${e.summary}`
                            ).join('\n');
                        }
                    } catch (e) {
                        result = "Error accessing calendar data.";
                    }
                }
            }

            else if (call.name === 'read_emails') {
                if (!session?.provider_token) {
                    result = "ERROR: Gmail link not active.";
                } else {
                    try {
                        // Fetch recent raw emails
                        const emails = await fetchRecentEmails(session.provider_token);
                        const limit = args.limit || 5;
                        const recent = emails.slice(0, limit);

                        if (recent.length === 0) {
                            result = "No recent signals (emails) found.";
                        } else {
                            // Note: We're sending snippets to save tokens/latency vs full body
                            result = "RECENT INTEL (EMAILS):\n" + recent.map(e => {
                                const subject = e.headers.find(h => h.name === 'Subject')?.value || 'Unknown Subject';
                                const from = e.headers.find(h => h.name === 'From')?.value || 'Unknown Sender';
                                return `- FROM: ${from} | SUBJ: ${subject} | SNIPPET: ${e.snippet}`;
                            }).join('\n');
                        }
                    } catch (e) {
                        result = "Error accessing Gmail datastream.";
                    }
                }
            }

            else if (call.name === 'list_quests') {
                const filter = args.filter || 'ALL';
                const filtered = quests.filter(q => filter === 'ALL' || q.status === filter).slice(0, 10);

                if (filtered.length === 0) {
                    result = "Mission Board empty for this category.";
                } else {
                    result = "MISSION BOARD:\n" + filtered.map(q =>
                        `[${q.rank}-RANK] ${q.title} (${q.status}) - ${q.description}`
                    ).join('\n');
                }
            }
        }
        return result;
    };

    const toggleConnection = async () => {
        if (active) {
            if (disconnectRef.current) disconnectRef.current();
            setActive(false);
            setIsSpeaking(false);
            addLog('SYSTEM_INFO', 'Connection Terminated.');
        } else {
            setActive(true);
            addLog('SYSTEM_INFO', 'Initializing Connection...');
            playSystemSound('CLICK');

            try {
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
                audioContextRef.current = audioCtx;
                nextStartTimeRef.current = audioCtx.currentTime;

                const { disconnect } = await connectLiveSession({
                    player, // PASS PLAYER HERE
                    callbacks: {
                        onAudioData: (buffer) => {
                            if (!audioContextRef.current) return;

                            // Audio Scheduling
                            const ctx = audioContextRef.current;
                            const source = ctx.createBufferSource();
                            source.buffer = buffer;
                            source.connect(ctx.destination);

                            const now = ctx.currentTime;
                            const startTime = Math.max(now, nextStartTimeRef.current);

                            source.start(startTime);
                            nextStartTimeRef.current = startTime + buffer.duration;

                            setIsSpeaking(true);
                            source.onended = () => {
                                if (ctx.currentTime >= nextStartTimeRef.current - 0.1) {
                                    setIsSpeaking(false);
                                }
                            };
                        },
                        handleToolCall: async (toolCall) => {
                            playSystemSound('EQUIP');
                            addLog('TOOL_CALL', undefined, toolCall);
                            return await handleToolExecution(toolCall);
                        },
                        onClose: () => {
                            setActive(false);
                            addLog('SYSTEM_INFO', 'System Offline.');
                        }
                    }
                });

                disconnectRef.current = disconnect;
                addLog('SYSTEM_INFO', 'Link Established. Listening...');
            } catch (e) {
                console.error("Failed to connect system:", e);
                setActive(false);
                addLog('SYSTEM_INFO', 'Connection Failed.');
            }
        }
    };

    // Visualizer Animation
    useEffect(() => {
        if (!isOpen) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationId: number;
        let t = 0;

        const draw = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Grid Background
            ctx.strokeStyle = 'rgba(88, 28, 135, 0.2)';
            ctx.lineWidth = 1;
            for (let i = 0; i < canvas.width; i += 20) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, canvas.height);
                ctx.stroke();
            }

            // Wave
            if (active) {
                ctx.lineWidth = 2;
                ctx.strokeStyle = isSpeaking ? '#a855f7' : '#581c87';
                ctx.shadowBlur = isSpeaking ? 10 : 0;
                ctx.shadowColor = '#a855f7';

                ctx.beginPath();
                const width = canvas.width;
                const height = canvas.height;
                const amplitude = isSpeaking ? 30 : 2;
                const frequency = isSpeaking ? 0.1 : 0.05;

                for (let x = 0; x < width; x++) {
                    const y = height / 2 + Math.sin((x + t) * frequency) * amplitude * Math.sin((x + t) * 0.01);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
                t += isSpeaking ? 5 : 1;
            } else {
                // Flatline
                ctx.beginPath();
                ctx.moveTo(0, canvas.height / 2);
                ctx.lineTo(canvas.width, canvas.height / 2);
                ctx.strokeStyle = '#333';
                ctx.stroke();
            }

            animationId = requestAnimationFrame(draw);
        };

        draw();
        return () => cancelAnimationFrame(animationId);
    }, [isOpen, active, isSpeaking]);

    const handleOpen = () => {
        setIsOpen(true);
        playSystemSound('OPEN_SHOP');
    };

    const handleClose = () => {
        setIsOpen(false);
        playSystemSound('CLICK');
    };

    if (!isOpen) {
        return (
            <button
                onClick={handleOpen}
                className={`
                fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-50 flex items-center gap-2 lg:gap-3 px-4 py-3 lg:px-6 lg:py-4 rounded-full font-bold font-mono tracking-widest transition-all duration-300 shadow-[0_0_20px_rgba(0,0,0,0.5)] border
                ${active
                        ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_20px_rgba(147,51,234,0.6)] animate-pulse'
                        : 'bg-black/80 text-purple-400 border-purple-500/30 hover:bg-purple-900/20 hover:border-purple-400'}
            `}
            >
                <Terminal size={18} className="lg:w-5 lg:h-5" />
                <span className="text-xs lg:text-sm">SYSTEM</span>
                {active && <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping" />}
            </button>
        );
    }

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-0 md:p-4 animate-in fade-in duration-200">
            <GlassCard className="w-full max-w-2xl h-full md:h-[80vh] flex flex-col border-purple-500/50 shadow-[0_0_60px_rgba(168,85,247,0.15)] relative overflow-hidden rounded-none md:rounded-2xl">

                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-purple-900/50 bg-purple-950/20">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded border ${active ? 'bg-purple-500/20 border-purple-400 text-purple-300' : 'bg-gray-900 border-gray-700 text-gray-500'}`}>
                            <Cpu size={20} className={active ? "animate-pulse" : ""} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white tracking-widest font-mono">SYSTEM INTERFACE</h2>
                            <div className="flex items-center gap-2 text-[10px] uppercase tracking-wider">
                                <span className={active ? "text-green-400" : "text-red-500"}>{active ? "CONNECTED" : "DISCONNECTED"}</span>
                                <span className="text-gray-600">|</span>
                                <span className="text-purple-400">AUDIO-LINK V2.5</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded transition-colors">
                        <X className="text-gray-400 hover:text-white" />
                    </button>
                </div>

                {/* Visualizer */}
                <div className="h-32 bg-black/50 border-b border-purple-900/30 relative">
                    <canvas ref={canvasRef} width={600} height={128} className="w-full h-full" />
                    {!active && (
                        <div className="absolute inset-0 flex items-center justify-center text-purple-500/20 font-mono tracking-[0.5em] text-sm pointer-events-none">
                            WAITING FOR INPUT...
                        </div>
                    )}
                </div>

                {/* Chat/Log Area */}
                <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/20 custom-scrollbar font-mono text-sm relative">
                    {logs.length === 0 && (
                        <div className="text-center text-gray-600 mt-20 italic">
                            Initialize connection to begin sequence...
                        </div>
                    )}

                    {logs.map((log) => (
                        <div key={log.id} className="animate-in slide-in-from-left-2 duration-300">
                            {log.type === 'SYSTEM_INFO' && (
                                <div className="text-purple-500/50 text-xs border-l-2 border-purple-900 pl-2">
                                    &gt; {log.content}
                                </div>
                            )}

                            {log.type === 'TOOL_CALL' && log.toolData && (
                                <div className="bg-purple-950/30 border border-purple-500/30 rounded p-3 my-2 max-w-md ml-auto mr-auto relative overflow-hidden group">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-yellow-500" />
                                    <div className="flex items-center gap-2 text-yellow-400 text-xs font-bold mb-2 uppercase tracking-wider">
                                        <Terminal size={12} /> Function Executed
                                    </div>
                                    <div className="text-white font-bold mb-1">
                                        {log.toolData.functionCalls?.[0]?.name || 'Unknown Function'}
                                    </div>
                                    <div className="text-gray-400 text-xs bg-black/40 p-2 rounded border border-gray-800 font-mono">
                                        {JSON.stringify(log.toolData.functionCalls?.[0]?.args, null, 2)}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Controls */}
                <div className="p-6 border-t border-purple-900/50 bg-purple-950/10 flex justify-center items-center gap-6">
                    <div className="flex flex-col items-center gap-2">
                        <button
                            onClick={toggleConnection}
                            className={`
                            w-16 h-16 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative group
                            ${active
                                    ? 'bg-purple-600 border-purple-400 shadow-[0_0_30px_rgba(147,51,234,0.5)]'
                                    : 'bg-transparent border-gray-600 text-gray-500 hover:border-purple-400 hover:text-purple-400'}
                        `}
                        >
                            {active ? <Mic size={32} className="text-white" /> : <Power size={32} />}
                            {active && (
                                <span className="absolute inset-0 rounded-full border border-purple-400 animate-ping opacity-50" />
                            )}
                        </button>
                        <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">
                            {active ? 'Terminate' : 'Initialize'}
                        </span>
                    </div>
                </div>

            </GlassCard>
        </div>
    );
};