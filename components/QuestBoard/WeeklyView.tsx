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
                        <th className="p-2 text-left text-blue-400 font-mono text-[10px] tracking-widest border-b border-blue-900/30 w-24 bg-black/40 sticky left-0 z-10 backdrop-blur-sm">DATE</th>
                        <th className="p-2 text-left text-blue-400 font-mono text-[10px] tracking-widest border-b border-blue-900/30">OBJECTIVES</th>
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
                            <tr key={day.toISOString()} className={`border-b border-blue-900/10 hover:bg-blue-900/5 transition-colors ${isToday ? 'bg-blue-500/5' : ''}`}>
                                <td className="p-2 font-mono sticky left-0 z-10 bg-[#0a0a12]/90 backdrop-blur-sm border-r border-blue-900/20">
                                    <div className={`text-sm font-bold ${isToday ? 'text-blue-400' : 'text-gray-400'}`}>
                                        {day.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}
                                    </div>
                                    <div className="text-[9px] text-gray-600">
                                        {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </div>
                                    {isToday && <span className="text-[7px] text-blue-400/60 uppercase font-black">● NOW</span>}
                                </td>
                                <td className="p-2">
                                    <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
                                        {dayQuests.length === 0 && (
                                            <span className="text-[10px] text-gray-700 italic py-1">No data.</span>
                                        )}
                                        {dayQuests.map(quest => (
                                            <div
                                                key={quest.id}
                                                className={`
                                                    min-w-[140px] p-2 rounded border flex flex-col gap-0.5 relative overflow-hidden
                                                    ${quest.status === 'COMPLETED' ? 'bg-green-900/5 border-green-900/20' :
                                                        quest.status === 'FAILED' ? 'bg-red-900/5 border-red-900/20' :
                                                            'bg-blue-900/5 border-blue-900/20'}
                                                `}
                                            >
                                                <div className="flex justify-between items-start">
                                                    <span className={`text-[8px] font-bold px-1 rounded border leading-none ${RANK_COLORS[quest.rank]}`}>
                                                        {quest.rank}
                                                    </span>
                                                    {quest.status === 'COMPLETED' && <CheckCircle size={10} className="text-green-500" />}
                                                    {quest.status === 'FAILED' && <XCircle size={10} className="text-red-500" />}
                                                    {quest.status === 'PENDING' && <div className="w-1.5 h-1.5 rounded-full bg-blue-500/30" />}
                                                </div>
                                                <span className={`text-[11px] font-bold truncate ${quest.status !== 'PENDING' ? 'text-gray-600 line-through' : 'text-gray-300'}`}>
                                                    {quest.title}
                                                </span>
                                                <span className="text-[8px] text-gray-600 truncate">{quest.description || 'No info'}</span>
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