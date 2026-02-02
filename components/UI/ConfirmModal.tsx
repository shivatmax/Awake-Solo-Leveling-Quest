import React from 'react';
import { GlassCard } from './GlassCard';

interface ConfirmModalProps {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    onConfirm: () => void;
    onCancel: () => void;
    icon?: React.ReactNode;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ 
    title, message, confirmText = 'CONFIRM', cancelText = 'CANCEL', onConfirm, onCancel, icon 
}) => {
    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 animate-in fade-in zoom-in-95 duration-200">
            <GlassCard className="w-full max-w-sm border-blue-500/50 shadow-[0_0_30px_rgba(0,168,255,0.2)] text-center">
                {icon && <div className="flex justify-center mb-4">{icon}</div>}
                
                <h3 className="text-xl font-bold text-white tracking-widest uppercase mb-2">
                    {title}
                </h3>
                <p className="text-gray-400 text-sm mb-6 px-4">
                    {message}
                </p>

                <div className="flex gap-3 justify-center">
                    <button 
                        onClick={onCancel}
                        className="px-4 py-2 text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 rounded text-xs tracking-wider"
                    >
                        {cancelText}
                    </button>
                    <button 
                        onClick={onConfirm}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow-[0_0_15px_rgba(37,99,235,0.4)] text-xs tracking-wider"
                    >
                        {confirmText}
                    </button>
                </div>
            </GlassCard>
        </div>
    );
};