import React, { useEffect } from 'react';
import { X } from 'lucide-react';

interface SystemAppModalProps {
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
    onClose: () => void;
}

export const SystemAppModal: React.FC<SystemAppModalProps> = ({ title, icon, children, onClose }) => {

    // Close on Escape key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="w-full max-w-4xl h-[95vh] md:h-auto md:max-h-[85vh] bg-[#0a0a12]/95 border border-blue-500/20 rounded-lg shadow-[0_0_50px_rgba(0,168,255,0.1)] flex flex-col relative overflow-hidden">

                {/* Header */}
                <div className="flex justify-between items-center p-3 border-b border-blue-900/30 bg-blue-900/10">
                    <div className="flex items-center gap-2">
                        {icon && <div className="text-blue-400">{icon}</div>}
                        <h2 className="text-sm md:text-lg font-bold font-mono tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-white uppercase">
                            {title}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                    {children}
                </div>

                {/* Mobile Footer Tip */}
                <div className="md:hidden p-1.5 text-center text-[8px] text-gray-700 font-mono border-t border-gray-900/30 bg-black/40">
                    PRESS X OR ESC TO DISMISS
                </div>
            </div>
        </div>
    );
};
