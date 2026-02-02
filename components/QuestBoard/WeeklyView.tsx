import React from 'react';
import { Quest } from '../../types';
import { GlassCard } from '../UI/GlassCard';
import { RANK_COLORS } from '../../constants';
import { CheckCircle, XCircle, Circle } from 'lucide-react';

interface WeeklyViewProps {
    quests: Quest[];
    currentDate: Date;
}

export const WeeklyView: React.FC<WeeklyViewProps> = ({ quests, currentDate }) => {
    // Generate 7 days starting from Monday of current week or simply centered on currentDate
    // Let's do: Start from today - 3 days, End at today + 3 days for a sliding window
    const days = [];
    const start = new Date(currentDate);
    start.setDate(start.getDate() - 2); // Start 2 days back
    
    for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        days.push(d);
    }

    const isSameDay = (d1: Date, d2: Date) => {
        return d1.toDateString() === d2.toDateString();
    };

    return (
        <div className="overflow-x-auto custom-scrollbar pb-4">
            <table className="w-full border-collapse">
                <thead>
                    <tr>
                        <th className="p-4 text-left text-blue-400 font-mono text-xs tracking-widest border-b border-blue-900/50 w-32 bg-black/40 sticky left-0 z-10 backdrop-blur-sm">DATE</th>
                        <th className="p-4 text-left text-blue-400 font-mono text-xs tracking-widest border-b border-blue-900/50">OBJECTIVES</th>
                    </tr>
                </thead>
                <tbody>
                    {days.map(day => {
                        const isToday = isSameDay(day, new Date());
                        const dayQuests = quests.filter(q => {
                            if (!q.dueDate) return false;
                            const qDate = new Date(q.dueDate);
                            return isSameDay(qDate, day);
                        });

                        return (
                            <tr key={day.toISOString()} className={`border-b border-blue-900/20 hover:bg-blue-900/5 transition-colors ${isToday ? 'bg-blue-500/5' : ''}`}>
                                <td className="p-4 font-mono sticky left-0 z-10 bg-[#0a0a12]/90 backdrop-blur-sm border-r border-blue-900/20">
                                    <div className={`text-lg font-bold ${isToday ? 'text-blue-400' : 'text-gray-400'}`}>
                                        {day.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                    {isToday && <span className="text-[10px] text-blue-400 animate-pulse">● TODAY</span>}
                                </td>
                                <td className="p-4">
                                    <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                                        {dayQuests.length === 0 && (
                                            <span className="text-xs text-gray-600 italic py-2">No data logged.</span>
                                        )}
                                        {dayQuests.map(quest => (
                                            <div 
                                                key={quest.id} 
                                                className={`
                                                    min-w-[200px] p-3 rounded border flex flex-col gap-1 relative overflow-hidden
                                                    ${quest.status === 'COMPLETED' ? 'bg-green-900/10 border-green-900/30' : 
                                                      quest.status === 'FAILED' ? 'bg-red-900/10 border-red-900/30' : 
                                                      'bg-blue-900/10 border-blue-900/30'}
                                                `}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <span className={`text-[10px] font-bold px-1.5 rounded border ${RANK_COLORS[quest.rank]}`}>
                                                        {quest.rank}
                                                    </span>
                                                    {quest.status === 'COMPLETED' && <CheckCircle size={14} className="text-green-500" />}
                                                    {quest.status === 'FAILED' && <XCircle size={14} className="text-red-500" />}
                                                    {quest.status === 'PENDING' && <Circle size={14} className="text-blue-500/50" />}
                                                </div>
                                                <span className={`text-sm font-bold truncate ${quest.status !== 'PENDING' ? 'text-gray-500 line-through' : 'text-gray-200'}`}>
                                                    {quest.title}
                                                </span>
                                                <span className="text-[10px] text-gray-500 truncate">{quest.description || 'No details'}</span>
                                            </div>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
};