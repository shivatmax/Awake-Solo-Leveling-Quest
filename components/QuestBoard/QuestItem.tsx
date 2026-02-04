import React, { useState } from 'react';
import { Quest } from '../../types';
import { RANK_COLORS, RANK_REWARDS } from '../../constants';
import { GlassCard } from '../UI/GlassCard';
import { CheckCircle, Clock, XCircle, ArrowRight, Trash2, Lock, AlertTriangle, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { playSystemSound } from '../../services/soundService';
import { ConfirmModal } from '../UI/ConfirmModal';

interface QuestItemProps {
    quest: Quest;
    isReadOnly?: boolean;
    onDuplicate?: (quest: Quest) => void;
}


export const QuestItem: React.FC<QuestItemProps> = ({ quest, isReadOnly = false, onDuplicate }) => {
    const { completeQuest, failQuest, deleteQuest } = useGame();

    const [isExiting, setIsExiting] = useState(false);
    const [isFailing, setIsFailing] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);

    // Confirmation State
    const [confirmAction, setConfirmAction] = useState<'COMPLETE' | 'FAIL' | 'DELETE' | null>(null);

    const rankStyle = RANK_COLORS[quest.rank];
    const rewards = RANK_REWARDS[quest.rank];

    const handleConfirm = () => {
        if (confirmAction === 'COMPLETE') {
            playSystemSound('SUCCESS');
            setIsExiting(true);
            setTimeout(() => {
                completeQuest(quest.id);
            }, 500);
        } else if (confirmAction === 'FAIL') {
            playSystemSound('ERROR');
            setIsFailing(true);
            setTimeout(() => {
                failQuest(quest.id);
            }, 500);
        } else if (confirmAction === 'DELETE') {
            playSystemSound('CONSUME');
            setIsFailing(true);
            setTimeout(() => {
                deleteQuest(quest.id);
            }, 500);
        }
        setConfirmAction(null);
    };

    const handleHover = () => {
        if (quest.status === 'PENDING' && !isExiting && !isFailing && !isReadOnly) {
            playSystemSound('HOVER');
        }
    };

    if (isExiting) {
        return (
            <div className="quest-complete-exit mb-4 p-4 border border-green-500/50 bg-green-500/10 rounded-lg flex items-center justify-between">
                <span className="font-bold text-green-400 font-mono tracking-widest">QUEST COMPLETE</span>
                <span className="font-mono text-green-300">REWARDS ACQUIRED</span>
            </div>
        );
    }

    return (
        <>
            {/* Confirmation Modal */}
            {confirmAction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
                    <GlassCard className="max-w-md w-full p-6 border-red-500/30 bg-[#0a0a12]/90">
                        <div className="flex items-center gap-4 mb-4 text-red-400">
                            <AlertTriangle size={32} />
                            <h3 className="text-xl font-bold font-mono tracking-widest">
                                CONFIRM {confirmAction}
                            </h3>
                        </div>
                        <p className="text-gray-300 mb-6 font-mono">
                            Are you sure you want to {confirmAction.toLowerCase()} this quest? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => { playSystemSound('CLICK'); setConfirmAction(null); }}
                                className="px-4 py-2 rounded text-gray-400 hover:text-white hover:bg-gray-800 transition-colors font-mono"
                            >
                                CANCEL
                            </button>
                            <button
                                onClick={handleConfirm}
                                className={`px-6 py-2 rounded font-bold text-black font-mono shadow-[0_0_15px_rgba(0,0,0,0.5)] transition-all active:scale-95 ${confirmAction === 'COMPLETE' ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-blue-500/20' :
                                    'bg-red-500 hover:bg-red-400 text-white shadow-red-500/20'
                                    }`}
                            >
                                CONFIRM
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}

            <div
                onMouseEnter={handleHover}
                className={`transition-transform duration-200 ${!isReadOnly && 'hover:scale-[1.01] hover:translate-x-1'} ${isFailing ? 'quest-fail-exit' : ''}`}
            >
                <GlassCard
                    className={`
                mb-2 p-2 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 group
                ${quest.status === 'COMPLETED' ? 'opacity-60 grayscale' : ''}
                ${quest.status === 'FAILED' ? 'opacity-60 grayscale border-red-500/30' : ''}
                ${isFailing ? 'border-red-500/50 bg-red-900/10' : ''}
                ${isReadOnly ? 'opacity-80' : ''}
            `}
                >
                    <div className="flex-1 w-full min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 border rounded ${rankStyle} shadow-[0_0_5px_inset]`}>
                                {quest.rank}
                            </span>
                            {quest.type === 'BONUS' && (
                                <span className="text-[9px] font-bold font-mono px-1.5 py-0.5 border rounded bg-purple-900/40 text-purple-300 border-purple-500/50 animate-pulse tracking-widest leading-none">
                                    BONUS
                                </span>
                            )}
                            <h3 className={`text-xs md:text-base font-bold truncate ${quest.status !== 'PENDING' ? 'text-gray-500 line-through' : 'text-white'}`}>
                                {quest.title}
                            </h3>
                            {isReadOnly && quest.status === 'PENDING' && (
                                <span className="text-[7px] bg-red-900/40 text-red-400 border border-red-500/10 px-1 py-0.5 rounded flex items-center gap-0.5">
                                    <Lock size={7} /> LOCKED
                                </span>
                            )}
                        </div>

                        <div className="relative">
                            <p
                                className={`text-[9px] md:text-xs text-gray-400 mb-1 font-mono leading-tight ${isExpanded ? '' : 'line-clamp-1'}`}
                            >
                                {quest.description}
                            </p>
                            {quest.description.length > 50 && (
                                <button
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="text-[7px] text-blue-400/60 hover:text-blue-300 flex items-center gap-1 mb-1"
                                >
                                    {isExpanded ? <><ChevronUp size={7} /> LESS</> : <><ChevronDown size={7} /> MORE</>}
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-1.5 text-[7px] md:text-[9px] font-mono text-blue-300/50">
                            <span className="flex items-center gap-1 bg-blue-900/10 px-1 py-0.5 rounded"><span className="text-yellow-500">XP</span> +{rewards.xp}</span>
                            <span className="flex items-center gap-1 bg-blue-900/10 px-1 py-0.5 rounded"><span className="text-yellow-400">G</span> +{rewards.gold}</span>
                            {quest.rewards?.attributes?.map((attr, idx) => (
                                <span key={idx} className="bg-purple-900/10 px-1 py-0.5 rounded">
                                    {attr.stat ? attr.stat[0].toUpperCase() : '?'} +{attr.value || 0}
                                </span>
                            ))}
                        </div>
                    </div>

                    {quest.status === 'PENDING' && !isFailing && (
                        <div className="flex gap-1.5 w-full md:w-auto mt-1 md:mt-0 justify-end">
                            {isReadOnly ? (
                                <div className="text-gray-600 text-[8px] font-mono uppercase border border-gray-800 rounded px-1.5 py-0.5">
                                    Expired
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setConfirmAction('COMPLETE'); }}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/20 px-2 py-1 rounded transition-all active:scale-95 text-[9px] font-bold"
                                    >
                                        <CheckCircle size={12} />
                                        <span>COMPLETE</span>
                                    </button>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setConfirmAction('FAIL'); }}
                                        className="p-1 text-red-400 hover:text-red-300 bg-red-900/5 hover:bg-red-900/20 rounded transition-colors border border-red-500/5"
                                        title="Fail"
                                    >
                                        <XCircle size={14} />
                                    </button>
                                    {quest.type !== 'BONUS' && onDuplicate && (
                                        <button
                                            onClick={() => { playSystemSound('CLICK'); onDuplicate(quest); }}
                                            className="p-1 text-purple-400 hover:text-purple-300 bg-purple-900/5 hover:bg-purple-900/20 rounded transition-colors border border-purple-500/5"
                                            title="Duplicate/Extend"
                                        >
                                            <Copy size={14} />
                                        </button>
                                    )}

                                    {quest.type !== 'BONUS' && (
                                        <button
                                            onClick={() => { playSystemSound('CLICK'); setConfirmAction('DELETE'); }}
                                            className="p-1 text-gray-500 hover:text-gray-300 bg-gray-800/5 hover:bg-gray-800/20 rounded transition-colors border border-gray-700/5"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}

                                </>
                            )}
                        </div>
                    )}

                    {quest.status === 'COMPLETED' && (
                        <div className="text-green-500 font-bold flex items-center gap-1 text-[9px] font-mono tracking-wider ml-auto">
                            <CheckCircle size={12} /> CLEARED
                        </div>
                    )}

                    {quest.status === 'FAILED' && (
                        <div className="text-red-500 font-bold flex items-center gap-1 text-[9px] font-mono tracking-wider ml-auto">
                            <XCircle size={12} /> FAILED
                        </div>
                    )}

                    {isFailing && (
                        <div className="text-red-500 font-bold flex items-center gap-1 animate-pulse text-[9px] font-mono tracking-wider ml-auto">
                            <XCircle size={12} /> REMOVING
                        </div>
                    )}
                </GlassCard>
            </div>
        </>
    );
};