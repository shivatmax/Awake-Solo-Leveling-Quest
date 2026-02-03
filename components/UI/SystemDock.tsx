import React from 'react';
import { Video, CalendarDays, List, Mail, Activity } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { playSystemSound } from '../../services/soundService';
import { createGoogleMeeting } from '../../services/googleService';

interface SystemDockProps {
    onOpenApp: (app: 'MAIL' | 'CALENDAR' | 'NOTES') => void;
}

export const SystemDock: React.FC<SystemDockProps> = ({ onOpenApp }) => {
    const { signals } = useGame();
    const totalSignals = signals.reduce((acc, s) => acc + s.count, 0);

    return (
        <div className="fixed z-40 lg:right-6 lg:top-1/2 lg:-translate-y-1/2 right-0 top-1/2 -translate-y-1/2 flex flex-col gap-4 p-3 bg-black/40 backdrop-blur-md border-y border-l border-blue-500/30 rounded-l-2xl shadow-[0_0_30px_rgba(0,168,255,0.1)] transition-all hover:bg-black/60 hover:shadow-[0_0_30px_rgba(0,168,255,0.3)] bg-gradient-to-l from-blue-900/10 to-transparent">

            {/* Header/Label (Vertical Text) */}
            <div className="hidden lg:flex absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 origin-center whitespace-nowrap text-[10px] font-mono tracking-[0.3em] text-blue-500/50 pointer-events-none">
                SYSTEM INTEGRATIONS
            </div>

            {/* Instant Dungeon (Meet) */}
            <button
                onClick={() => { playSystemSound('CLICK'); createGoogleMeeting(); }}
                className="relative group p-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/30 text-blue-400 border border-transparent hover:border-blue-500/50 transition-all"
                title="Instant Dungeon (Google Meet)"
            >
                <Video size={24} />
                <span className="hidden lg:block absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/80 text-blue-300 text-xs py-1 px-3 rounded border border-blue-900 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-md">
                    Instant Dungeon
                </span>
            </button>

            {/* Timeline */}
            <button
                onClick={() => { playSystemSound('CLICK'); onOpenApp('CALENDAR'); }}
                className="relative group p-3 rounded-xl bg-purple-600/10 hover:bg-purple-600/30 text-purple-400 border border-transparent hover:border-purple-500/50 transition-all"
                title="Timeline"
            >
                <CalendarDays size={24} />
                <span className="hidden lg:block absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/80 text-purple-300 text-xs py-1 px-3 rounded border border-purple-900 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-md">
                    Timeline
                </span>
            </button>

            {/* Notes */}
            <button
                onClick={() => { playSystemSound('CLICK'); onOpenApp('NOTES'); }}
                className="relative group p-3 rounded-xl bg-green-600/10 hover:bg-green-600/30 text-green-400 border border-transparent hover:border-green-500/50 transition-all"
                title="Notes"
            >
                <List size={24} />
                <span className="hidden lg:block absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/80 text-green-300 text-xs py-1 px-3 rounded border border-green-900 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-md">
                    Notes Database
                </span>
            </button>

            {/* Intel (Mail) */}
            <div className="relative">
                <button
                    onClick={() => { playSystemSound('CLICK'); onOpenApp('MAIL'); }}
                    className={`relative w-full group p-3 rounded-xl border border-transparent transition-all ${totalSignals > 0 ? 'bg-red-500/20 text-red-400 animate-pulse hover:bg-red-500/30 hover:border-red-500/50' : 'bg-yellow-600/10 text-yellow-500/70 hover:bg-yellow-600/30 hover:border-yellow-500/50'}`}
                    title="Intel Log"
                >
                    <Mail size={24} />
                    {totalSignals > 0 && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold animate-bounce">
                            {totalSignals}
                        </div>
                    )}
                </button>
                <span className="hidden lg:block absolute right-full mr-4 top-1/2 -translate-y-1/2 bg-black/80 text-gray-300 text-xs py-1 px-3 rounded border border-gray-900 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap backdrop-blur-md">
                    {totalSignals > 0 ? `${totalSignals} Signals Detected` : 'Intel Log (Clear)'}
                </span>
            </div>

        </div>
    );
};
