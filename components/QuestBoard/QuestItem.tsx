import React, { useState } from 'react';
import { Quest } from '../../types';
import { RANK_COLORS, RANK_REWARDS } from '../../constants';
import { GlassCard } from '../UI/GlassCard';
import { CheckCircle, Clock, XCircle, ArrowRight, Trash2, Lock, AlertTriangle, ChevronDown, ChevronUp, Eye, X } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { playSystemSound } from '../../services/soundService';
import { ConfirmModal } from '../UI/ConfirmModal';

interface QuestItemProps {
    quest: Quest;
    isReadOnly?: boolean;
}

export const QuestItem: React.FC<QuestItemProps> = ({ quest, isReadOnly = false }) => {
    const { completeQuest, failQuest, deleteQuest } = useGame();
    const [isExiting, setIsExiting] = useState(false);
    const [isFailing, setIsFailing] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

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
            {/* Detail Modal */}
            {showDetails && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200" onClick={() => setShowDetails(false)}>
                    <GlassCard className="max-w-2xl w-full p-8 border-blue-500/30 bg-[#0a0a12] relative shadow-[0_0_50px_rgba(37,99,235,0.2)]" onClick={e => e.stopPropagation()}>
                        <button onClick={() => setShowDetails(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors">
                            <X size={24} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <span className={`text-lg font-bold font-mono px-3 py-1 border rounded ${rankStyle} shadow-[0_0_15px_inset]`}>
                                {quest.rank}-RANK
                            </span>
                            {quest.type === 'BONUS' && (
                                <span className="text-xs font-bold font-mono px-2 py-0.5 border rounded bg-purple-900/40 text-purple-300 border-purple-500/50 animate-pulse tracking-widest shadow-[0_0_10px_rgba(168,85,247,0.4)]">
                                    BONUS
                                </span>
                            )}
                            <div className="flex flex-col">
                                <h2 className="text-2xl font-bold text-white font-mono tracking-wide">{quest.title}</h2>
                                <span className="text-xs text-gray-500 font-mono uppercase tracking-widest">
                                    SOURCE: {quest.source} • PRIORITY: {quest.priority}
                                </span>
                            </div>
                        </div>

                        <div className="prose prose-invert max-w-none mb-8 bg-blue-900/10 p-6 rounded-lg border border-blue-500/10">
                            <p className="text-gray-200 font-mono leading-relaxed whitespace-pre-wrap text-lg">
                                {quest.description}
                            </p>
                        </div>

                        <div className="border-t border-gray-800 pt-6">
                            <h3 className="text-sm font-bold text-blue-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                                <span className="w-1 h-1 bg-blue-400 rounded-full"></span> Rewards
                            </h3>
                            <div className="flex flex-wrap gap-4">
                                <div className="bg-blue-900/20 px-5 py-3 rounded border border-blue-500/20 flex flex-col items-center min-w-[100px]">
                                    <span className="text-yellow-500 font-bold text-xl">+{rewards.xp}</span>
                                    <span className="text-[10px] text-blue-300 uppercase tracking-widest mt-1">XP</span>
                                </div>
                                <div className="bg-blue-900/20 px-5 py-3 rounded border border-blue-500/20 flex flex-col items-center min-w-[100px]">
                                    <span className="text-yellow-400 font-bold text-xl">+{rewards.gold}</span>
                                    <span className="text-[10px] text-blue-300 uppercase tracking-widest mt-1">GOLD</span>
                                </div>
                                {quest.rewards.attributes.map((attr, idx) => (
                                    <div key={idx} className="bg-purple-900/20 px-5 py-3 rounded border border-purple-500/20 flex flex-col items-center min-w-[100px]">
                                        <span className="text-purple-300 font-bold text-xl">+{attr.value}</span>
                                        <span className="text-[10px] text-purple-400/80 uppercase tracking-widest mt-1">{attr.stat}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Actions in Modal */}
                        <div className="flex justify-end gap-4 mt-8 pt-4 border-t border-gray-800">
                            {!isReadOnly && quest.status === 'PENDING' && (
                                <button
                                    onClick={() => { setShowDetails(false); setConfirmAction('COMPLETE'); }}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-mono font-bold tracking-wider shadow-lg shadow-blue-600/20"
                                >
                                    COMPLETE QUEST
                                </button>
                            )}
                            <button onClick={() => setShowDetails(false)} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded font-mono tracking-wider">
                                CLOSE
                            </button>
                        </div>
                    </GlassCard>
                </div>
            )}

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
                mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group
                ${quest.status === 'COMPLETED' ? 'opacity-60 grayscale' : ''}
                ${quest.status === 'FAILED' ? 'opacity-60 grayscale border-red-500/30' : ''}
                ${isFailing ? 'border-red-500/50 bg-red-900/10' : ''}
                ${isReadOnly ? 'opacity-80' : ''}
            `}
                >
                    <div className="flex-1 w-full">
                        <div className="flex items-center gap-3 mb-2 flex-wrap cursor-pointer" onClick={() => setShowDetails(true)}>
                            <span className={`text-sm md:text-base font-bold font-mono px-2 py-0.5 border rounded ${rankStyle} shadow-[0_0_10px_inset]`}>
                                {quest.rank}-RANK
                            </span>
                            {quest.type === 'BONUS' && (
                                <span className="text-[10px] font-bold font-mono px-1.5 py-0.5 border rounded bg-purple-900/40 text-purple-300 border-purple-500/50 animate-pulse tracking-widest">
                                    BONUS
                                </span>
                            )}
                            <h3 className={`text-base md:text-lg font-semibold ${quest.status !== 'PENDING' ? 'text-gray-500 line-through' : 'text-white'} group-hover:text-blue-300 transition-colors hover:underline decoration-blue-500/50 underline-offset-4`}>
                                {quest.title}
                            </h3>
                            {isReadOnly && quest.status === 'PENDING' && (
                                <span className="text-[10px] bg-red-900/40 text-red-400 border border-red-500/30 px-2 py-0.5 rounded flex items-center gap-1">
                                    <Lock size={10} /> LOCKED
                                </span>
                            )}
                        </div>

                        <div className="relative">
                            <p
                                onClick={() => setShowDetails(true)}
                                className={`text-xs md:text-sm text-gray-300/80 mb-3 font-mono leading-relaxed transition-all cursor-pointer hover:text-gray-100 ${isExpanded ? '' : 'line-clamp-2 md:line-clamp-1'}`}
                            >
                                {quest.description}
                            </p>
                            {quest.description.length > 80 && (
                                <button
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="text-[10px] text-blue-400/60 hover:text-blue-300 flex items-center gap-1 mb-2 hover:underline"
                                >
                                    {isExpanded ? <><ChevronUp size={10} /> LESS</> : <><ChevronDown size={10} /> MORE</>}
                                </button>
                            )}
                        </div>

                        <div className="flex gap-4 text-xs font-mono text-blue-300/80 mt-1">
                            <span className="flex items-center gap-1 bg-blue-900/20 px-2 py-0.5 rounded border border-blue-500/10"><span className="text-yellow-500">EXP</span> +{rewards.xp}</span>
                            <span className="flex items-center gap-1 bg-blue-900/20 px-2 py-0.5 rounded border border-blue-500/10"><span className="text-yellow-400">GOLD</span> +{rewards.gold}</span>
                            {quest.rewards.attributes.map((attr, idx) => (
                                <span key={idx} className="text-purple-300 bg-purple-900/20 px-2 py-0.5 rounded border border-purple-500/10">
                                    {attr.stat.toUpperCase()} +{attr.value}
                                </span>
                            ))}
                        </div>
                    </div>

                    {quest.status === 'PENDING' && !isFailing && (
                        <div className="flex gap-2 w-full md:w-auto opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity justify-end">
                            {isReadOnly ? (
                                <div className="text-gray-500 text-xs font-mono uppercase border border-gray-700 rounded px-3 py-2">
                                    Objective Expired
                                </div>
                            ) : (
                                <>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setShowDetails(true); }}
                                        className="px-3 py-2 text-blue-300 hover:text-white hover:bg-blue-900/40 rounded transition-colors border border-blue-500/20"
                                        title="View Details"
                                    >
                                        <Eye size={18} />
                                    </button>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setConfirmAction('COMPLETE'); }}
                                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-500 text-blue-200 hover:text-white border border-blue-500/50 px-4 py-2 rounded transition-all active:scale-95 shadow-[0_0_15px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
                                        title="Complete Quest"
                                    >
                                        <CheckCircle size={18} />
                                        <span className="md:hidden lg:inline">COMPLETE</span>
                                    </button>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setConfirmAction('FAIL'); }}
                                        className="px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded transition-colors"
                                        title="Fail Quest"
                                    >
                                        <XCircle size={18} />
                                    </button>
                                    {quest.type !== 'BONUS' && (
                                        <button
                                            onClick={() => { playSystemSound('CLICK'); setConfirmAction('DELETE'); }}
                                            className="px-3 py-2 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded transition-colors"
                                            title="Delete Quest"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {quest.status === 'COMPLETED' && (
                        <div className="text-green-500 font-bold flex items-center gap-2 font-mono tracking-wider">
                            <CheckCircle size={18} /> CLEARED
                        </div>
                    )}

                    {quest.status === 'FAILED' && (
                        <div className="text-red-500 font-bold flex items-center gap-2 font-mono tracking-wider">
                            <XCircle size={18} /> FAILED
                        </div>
                    )}

                    {isFailing && (
                        <div className="text-red-500 font-bold flex items-center gap-2 animate-pulse font-mono tracking-wider">
                            <XCircle size={18} /> REMOVED
                        </div>
                    )}
                </GlassCard>
            </div>
        </>
    );
};