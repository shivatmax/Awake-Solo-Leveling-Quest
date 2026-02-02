import React, { useEffect } from 'react';
import { playSystemSound } from '../../services/soundService';

interface LevelUpModalProps {
    level: number;
    onClose: () => void;
}

export const LevelUpModal: React.FC<LevelUpModalProps> = ({ level, onClose }) => {
    
    useEffect(() => {
        playSystemSound('LEVEL_UP');
        // Auto close after animation
        const timer = setTimeout(() => {
            onClose();
        }, 4000);
        return () => clearTimeout(timer);
    }, [level, onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
            <div className="relative flex flex-col items-center animate-in zoom-in duration-500">
                {/* Background Glow */}
                <div className="absolute inset-0 bg-blue-500/20 blur-[100px] rounded-full" />
                
                <h1 className="text-6xl md:text-9xl font-bold italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-t from-blue-600 to-white glitch-text mb-4" data-text="LEVEL UP">
                    LEVEL UP
                </h1>
                
                <div className="flex flex-col items-center gap-2">
                    <span className="text-blue-200 font-mono tracking-[0.5em] text-xl animate-pulse">
                        SYSTEM ACKNOWLEDGMENT
                    </span>
                    <div className="h-px w-64 bg-gradient-to-r from-transparent via-blue-500 to-transparent my-4" />
                    <span className="text-8xl font-black text-white drop-shadow-[0_0_20px_rgba(0,168,255,0.8)]">
                        {level}
                    </span>
                </div>

                <button 
                    onClick={onClose}
                    className="mt-12 px-8 py-3 border border-blue-500/50 hover:bg-blue-500/20 text-blue-300 rounded font-mono uppercase tracking-widest text-sm transition-all"
                >
                    [ Acknowledge ]
                </button>
            </div>
        </div>
    );
};
