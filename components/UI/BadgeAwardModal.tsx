import React, { useEffect, useState } from 'react';
import { GlassCard } from './GlassCard';
import { Sparkles, X, Award } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';

interface BadgeAwardModalProps {
    badge: {
        image: string;
        title: string;
        level: number;
    };
    onClose: () => void;
}

export const BadgeAwardModal: React.FC<BadgeAwardModalProps> = ({ badge, onClose }) => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        setTimeout(() => setShow(true), 100);
        playSystemSound('LEVEL_UP'); // Or a specific badge sound if available
    }, []);

    return (
        <div className="fixed inset-0 z-[600] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-in fade-in duration-500">
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] animate-pulse" />
            </div>

            <GlassCard className={`w-full max-w-sm p-8 flex flex-col items-center text-center transition-all duration-700 transform ${show ? 'scale-100 opacity-100' : 'scale-75 opacity-0'} border-yellow-500/30 shadow-[0_0_50px_rgba(234,179,8,0.2)]`}>
                <div className="relative mb-6">
                    <div className="absolute inset-0 bg-yellow-500/20 blur-2xl rounded-full scale-150 animate-pulse" />
                    <img
                        src={badge.image}
                        alt={badge.title}
                        className="w-32 h-32 md:w-40 md:h-40 rounded-2xl object-cover relative z-10 border-2 border-yellow-500/50 shadow-2xl animate-in zoom-in duration-1000 delay-300"
                    />
                    <div className="absolute -bottom-2 -right-2 bg-yellow-500 text-black p-2 rounded-lg z-20 shadow-xl rotate-12">
                        <Award size={20} />
                    </div>
                </div>

                <div className="space-y-4 mb-8">
                    <div className="flex items-center justify-center gap-2 text-yellow-500">
                        <Sparkles size={16} />
                        <span className="text-[10px] font-mono font-bold tracking-[0.3em] uppercase">Badge Attained</span>
                        <Sparkles size={16} />
                    </div>

                    <h2 className="text-3xl font-black text-white tracking-widest uppercase mb-1 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                        {badge.title}
                    </h2>

                    <p className="text-gray-400 text-xs font-medium leading-relaxed max-w-[250px] mx-auto">
                        Your growth as a hunter has been recognized by The System. Level {badge.level} milestone reached.
                    </p>
                </div>

                <button
                    onClick={onClose}
                    className="w-full py-3 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/40 text-yellow-200 font-bold tracking-widest rounded transition-all active:scale-95 flex items-center justify-center gap-2 group"
                >
                    CONTINUE ASCENSION
                    <Sparkles size={14} className="group-hover:rotate-12 transition-transform" />
                </button>
            </GlassCard>
        </div>
    );
};
