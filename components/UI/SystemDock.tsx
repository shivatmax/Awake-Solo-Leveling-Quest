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
        <div className="fixed z-40 lg:right-6 lg:top-1/2 lg:-translate-y-1/2 left-0 right-0 bottom-0 lg:bottom-auto lg:left-auto lg:w-auto flex lg:flex-col items-center justify-around lg:justify-center gap-2 lg:gap-4 p-4 lg:p-3 bg-black/60 backdrop-blur-xl lg:bg-black/40 border-t lg:border-t-0 lg:border-y lg:border-l border-blue-500/30 rounded-t-2xl lg:rounded-t-none lg:rounded-l-2xl shadow-[0_-10px_30px_rgba(0,168,255,0.1)] lg:shadow-[0_0_30px_rgba(0,168,255,0.1)] transition-all">

            {/* Header/Label (Vertical Text) - Hidden on mobile */}
            <div className="hidden lg:flex absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 origin-center whitespace-nowrap text-[10px] font-mono tracking-[0.3em] text-blue-500/50 pointer-events-none uppercase">
                Integrations
            </div>

            {/* Instant Dungeon (Meet) */}
            <button
                onClick={() => { playSystemSound('CLICK'); createGoogleMeeting(); }}
                className="relative group p-2 md:p-2.5 lg:p-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/10 transition-all flex flex-col items-center"
                title="Instant Dungeon"
            >
                <Video size={18} className="lg:w-6 lg:h-6" />
                <span className="text-[6px] font-bold mt-1 lg:hidden uppercase tracking-tighter">Dungeon</span>
            </button>

            {/* Timeline */}
            <button
                onClick={() => { playSystemSound('CLICK'); onOpenApp('CALENDAR'); }}
                className="relative group p-2 md:p-2.5 lg:p-3 rounded-xl bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/10 transition-all flex flex-col items-center"
                title="Timeline"
            >
                <CalendarDays size={18} className="lg:w-6 lg:h-6" />
                <span className="text-[6px] font-bold mt-1 lg:hidden uppercase tracking-tighter">Timeline</span>
            </button>

            {/* Notes */}
            <button
                onClick={() => { playSystemSound('CLICK'); onOpenApp('NOTES'); }}
                className="relative group p-2 md:p-2.5 lg:p-3 rounded-xl bg-green-600/10 hover:bg-green-600/20 text-green-400 border border-green-500/10 transition-all flex flex-col items-center"
                title="Notes"
            >
                <List size={18} className="lg:w-6 lg:h-6" />
                <span className="text-[6px] font-bold mt-1 lg:hidden uppercase tracking-tighter">Archive</span>
            </button>

            {/* Intel (Mail) */}
            <div className="relative">
                <button
                    onClick={() => { playSystemSound('CLICK'); onOpenApp('MAIL'); }}
                    className={`relative group p-2 md:p-2.5 lg:p-3 rounded-xl border border-blue-500/10 transition-all flex flex-col items-center ${totalSignals > 0 ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-yellow-600/10 text-yellow-500/70'}`}
                    title="Intel Log"
                >
                    <Mail size={18} className="lg:w-6 lg:h-6" />
                    {totalSignals > 0 && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] flex items-center justify-center text-white font-bold">
                            {totalSignals}
                        </div>
                    )}
                    <span className="text-[6px] font-bold mt-1 lg:hidden uppercase tracking-tighter">Intel</span>
                </button>
            </div>
        </div>
    );
};
