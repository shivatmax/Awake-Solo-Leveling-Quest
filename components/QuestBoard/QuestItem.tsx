import React, { useState } from 'react';
import { Quest } from '../../types';
import { RANK_COLORS, RANK_REWARDS } from '../../constants';
import { GlassCard } from '../UI/GlassCard';
import { CheckCircle, Clock, XCircle, ArrowRight, Trash2, Lock } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { playSystemSound } from '../../services/soundService';

interface QuestItemProps {
    quest: Quest;
    isReadOnly?: boolean;
}

export const QuestItem: React.FC<QuestItemProps> = ({ quest, isReadOnly = false }) => {
  const { completeQuest, failQuest, deleteQuest } = useGame();
  const [isExiting, setIsExiting] = useState(false);
  const [isFailing, setIsFailing] = useState(false);
  
  const rankStyle = RANK_COLORS[quest.rank];
  const rewards = RANK_REWARDS[quest.rank];

  const handleComplete = async () => {
    if(isReadOnly) return;
    playSystemSound('SUCCESS');
    setIsExiting(true);
    // Wait for animation
    setTimeout(() => {
        completeQuest(quest.id);
    }, 500);
  };

  const handleFail = () => {
      if(isReadOnly) return;
      playSystemSound('ERROR');
      setIsFailing(true);
      setTimeout(() => {
          failQuest(quest.id);
      }, 500);
  };

  const handleDelete = () => {
      playSystemSound('CONSUME');
      setIsFailing(true); // Re-use failure exit animation for deletion
      setTimeout(() => {
          deleteQuest(quest.id);
      }, 500);
  }

  const handleHover = () => {
      if (quest.status === 'PENDING' && !isExiting && !isFailing && !isReadOnly) {
        playSystemSound('HOVER');
      }
  };

  if (isExiting) {
      return (
          <div className="quest-complete-exit mb-4 p-4 border border-green-500/50 bg-green-500/10 rounded-lg flex items-center justify-between">
              <span className="font-bold text-green-400">QUEST COMPLETE</span>
              <span className="font-mono text-green-300">REWARDS ACQUIRED</span>
          </div>
      );
  }

  return (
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
        <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
            <span className={`text-xl font-bold font-mono px-2 py-0.5 border rounded ${rankStyle} shadow-[0_0_10px_inset]`}>
                {quest.rank}-RANK
            </span>
            <h3 className={`text-lg font-semibold ${quest.status !== 'PENDING' ? 'text-gray-500 line-through' : 'text-white'} group-hover:text-blue-300 transition-colors`}>
                {quest.title}
            </h3>
            {isReadOnly && quest.status === 'PENDING' && (
                <span className="text-[10px] bg-red-900/40 text-red-400 border border-red-500/30 px-2 py-0.5 rounded flex items-center gap-1">
                    <Lock size={10} /> LOCKED
                </span>
            )}
            </div>
            <p className="text-sm text-gray-400 mb-2">{quest.description}</p>
            
            <div className="flex gap-4 text-xs font-mono text-blue-300/80">
                <span className="flex items-center gap-1"><span className="text-yellow-500">EXP</span> +{rewards.xp}</span>
                <span className="flex items-center gap-1"><span className="text-yellow-400">GOLD</span> +{rewards.gold}</span>
                {quest.rewards.attributes.map((attr, idx) => (
                    <span key={idx} className="text-purple-300">
                        {attr.stat.toUpperCase()} +{attr.value}
                    </span>
                ))}
            </div>
        </div>

        {quest.status === 'PENDING' && !isFailing && (
            <div className="flex gap-2 w-full md:w-auto opacity-80 group-hover:opacity-100 transition-opacity">
            {isReadOnly ? (
                 <div className="text-gray-500 text-xs font-mono uppercase border border-gray-700 rounded px-3 py-2">
                     Objective Expired
                 </div>
            ) : (
                <>
                    <button 
                        onClick={handleComplete}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-blue-600/20 hover:bg-blue-500 text-blue-200 hover:text-white border border-blue-500/50 px-4 py-2 rounded transition-all active:scale-95 shadow-[0_0_15px_rgba(37,99,235,0.2)] hover:shadow-[0_0_25px_rgba(37,99,235,0.6)]"
                    >
                        <CheckCircle size={18} />
                        COMPLETE
                    </button>
                    <button 
                        onClick={handleFail}
                        className="px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-900/20 rounded transition-colors"
                        title="Fail Quest"
                    >
                        <XCircle size={18} />
                    </button>
                    <button 
                        onClick={handleDelete}
                        className="px-3 py-2 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded transition-colors"
                        title="Delete Quest"
                    >
                        <Trash2 size={18} />
                    </button>
                </>
            )}
            </div>
        )}

        {quest.status === 'COMPLETED' && (
            <div className="text-green-500 font-bold flex items-center gap-2">
                <CheckCircle size={18} /> CLEARED
            </div>
        )}

        {quest.status === 'FAILED' && (
             <div className="text-red-500 font-bold flex items-center gap-2">
                <XCircle size={18} /> FAILED
            </div>
        )}

        {isFailing && (
             <div className="text-red-500 font-bold flex items-center gap-2 animate-pulse">
                <XCircle size={18} /> REMOVED
            </div>
        )}
        </GlassCard>
    </div>
  );
};