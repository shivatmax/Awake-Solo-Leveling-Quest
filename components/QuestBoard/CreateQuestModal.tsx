
import React, { useState } from 'react';
import { GlassCard } from '../UI/GlassCard';
import { useGame } from '../../context/GameContext';
import { Priority, Quest, RecurrenceType, StatType, Subtask, RecurrenceConfig } from '../../types';
import { X, Plus, Trash2, Calendar, RefreshCw, Layers, CheckCircle } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';
import { nanoid } from 'nanoid';
import { analyzeQuest } from '../../services/geminiService';

interface Props {
    onClose: () => void;
    initialQuest?: Quest;
}


const STAT_OPTIONS: StatType[] = ['Creativity', 'Courage', 'Wealth', 'Connection', 'Health', 'Personality', 'Discipline'];
const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const RECURRENCES: RecurrenceType[] = ['NONE', 'DAILY', 'WEEKLY']; // Monthly removed
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CreateQuestModal: React.FC<Props> = ({ onClose, initialQuest }) => {
    const { addQuest, editQuest, player } = useGame();

    const [loading, setLoading] = useState(false);

    const getISTDate = (offset = 0) => {
        const date = new Date();
        const local = new Date(date.getTime() + (offset * 24 * 60 * 60 * 1000));
        return local.toLocaleDateString('en-CA');
    };

    // Core Form
    // State initialization based on initialQuest
    const [title, setTitle] = useState(initialQuest?.title || '');
    const [description, setDescription] = useState(initialQuest?.description || '');
    const [statMode, setStatMode] = useState<'AUTO' | StatType>(
        initialQuest?.rewards.attributes[0]?.stat || 'AUTO'
    );
    const [priority, setPriority] = useState<Priority>(initialQuest?.priority || 'MEDIUM');
    const [dueDate, setDueDate] = useState<string>(
        initialQuest?.dueDate ? new Date(initialQuest.dueDate).toLocaleDateString('en-CA') : getISTDate(0)
    );
    const [subtasks, setSubtasks] = useState<Subtask[]>(initialQuest?.subtasks || []);
    const [newSubtask, setNewSubtask] = useState('');

    // Advanced Recurrence State
    const [recurrence, setRecurrence] = useState<RecurrenceType>(
        initialQuest?.recurrenceConfig?.frequency || 'NONE'
    );
    const [recConfig, setRecConfig] = useState<RecurrenceConfig>(
        initialQuest?.recurrenceConfig || {
            frequency: 'NONE',
            interval: 1,
            weekDays: [new Date().getDay()],
            isWeekLong: false,
            endDate: getISTDate(1)
        }
    );


    const handleAddSubtask = () => {
        if (!newSubtask.trim()) return;
        setSubtasks([...subtasks, { id: nanoid(), title: newSubtask, completed: false }]);
        setNewSubtask('');
    };

    const removeSubtask = (id: string) => {
        setSubtasks(subtasks.filter(s => s.id !== id));
    };

    const toggleWeekDay = (dayIdx: number) => {
        const current = recConfig.weekDays || [];
        const updated = current.includes(dayIdx) ? current.filter(d => d !== dayIdx) : [...current, dayIdx];
        setRecConfig({ ...recConfig, weekDays: updated });
    };

    const handleSubmit = async () => {
        if (!title.trim()) return;
        setLoading(true);
        playSystemSound('CLICK');

        let rank = 'E' as any;
        let statImpact = [];
        let reasoning = '';

        try {
            const analysis = await analyzeQuest(title + ' ' + description, player);
            rank = analysis.rank;
            statImpact = analysis.statImpact;
            reasoning = analysis.reasoning;
        } catch (e) {
            console.error("AI Analysis skipped");
        }

        if (statMode !== 'AUTO') {
            statImpact = [{ stat: statMode, value: statImpact[0]?.value || 1 }];
        }

        // Finalize Recurrence Config
        // Ensure End Date isn't too far (max 20 days is enforced in context, but good to set here)
        const finalRecConfig: RecurrenceConfig = {
            ...recConfig,
            frequency: recurrence
        };

        const quest: Quest = {
            id: initialQuest && !initialQuest.recurrenceConfig ? initialQuest.id : nanoid(),
            title,
            description: description || reasoning,
            rank,
            status: 'PENDING',
            type: 'DAILY',
            rewards: { xp: 0, gold: 0, attributes: statImpact },
            dueDate: new Date(dueDate).toISOString(),
            priority,
            recurrenceConfig: finalRecConfig,
            subtasks,
            source: 'SYSTEM'
        };

        if (initialQuest && !initialQuest.recurrenceConfig) {
            await editQuest(initialQuest.id, quest);
        } else {
            await addQuest(quest, true);
        }
        playSystemSound('EQUIP');
        setLoading(false);
        onClose();

    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <GlassCard className="w-full max-w-lg border-blue-500/50 shadow-[0_0_50px_rgba(0,168,255,0.15)] relative">
                <div className="flex justify-between items-center mb-6 border-b border-blue-900/50 pb-4">
                    <h2 className="text-xl font-bold text-white tracking-widest uppercase flex items-center gap-2">
                        <Plus size={20} className="text-blue-400" /> NEW QUEST
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">

                    {/* Basic Info */}
                    <div>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Quest Title"
                            className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-400 transition-all text-lg font-bold"
                            autoFocus
                        />
                    </div>

                    <div>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Description (Optional)"
                            className="w-full h-24 bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white placeholder-gray-600 focus:outline-none focus:border-blue-400 transition-all resize-none text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-[10px] text-gray-500 uppercase block mb-1">Target Stat</label>
                            <select
                                value={statMode}
                                onChange={(e) => setStatMode(e.target.value as any)}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white text-sm focus:border-blue-500 outline-none"
                            >
                                <option value="AUTO">✨ Auto-Detect (AI)</option>
                                {STAT_OPTIONS.map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] text-gray-500 uppercase block mb-1">Priority</label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as Priority)}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white text-sm focus:border-blue-500 outline-none"
                            >
                                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="text-[10px] text-gray-500 uppercase block mb-1">Start / Due Date</label>
                        <div className="relative">
                            <Calendar size={16} className="absolute left-3 top-2.5 text-gray-500" />
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="w-full bg-black/40 border border-gray-700 rounded p-2 pl-10 text-white text-sm focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>

                    {/* RECURRENCE SECTION */}
                    <div className="bg-black/20 p-3 rounded border border-gray-800">
                        <label className="text-[10px] text-gray-500 uppercase block mb-2 flex items-center gap-2">
                            <RefreshCw size={12} /> Repeat Settings (Max 20 Days Pre-Gen)
                        </label>

                        <div className="flex gap-2 mb-3">
                            {RECURRENCES.map(r => (
                                <button
                                    key={r}
                                    onClick={() => setRecurrence(r)}
                                    className={`
                                        flex-1 py-1.5 text-[10px] font-mono border rounded transition-all
                                        ${recurrence === r ? 'bg-blue-600 text-white border-blue-400' : 'bg-transparent text-gray-500 border-gray-700'}
                                    `}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>

                        {recurrence !== 'NONE' && (
                            <div className="space-y-3 animate-in fade-in slide-in-from-top-2">

                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <label className="text-white">Repeat Until:</label>
                                    <input
                                        type="date"
                                        className="bg-black/40 border border-gray-700 rounded p-1 text-white text-xs"
                                        value={recConfig.endDate}
                                        onChange={e => setRecConfig({ ...recConfig, endDate: e.target.value })}
                                    />
                                    <span className="text-[10px] opacity-60">(Limit: +20 Days)</span>
                                </div>

                                {recurrence === 'WEEKLY' && (
                                    <>
                                        <div className="text-[10px] text-gray-500 uppercase mb-1">Select Days:</div>
                                        <div className="flex flex-wrap gap-2 justify-between">
                                            {WEEKDAYS.map((day, idx) => (
                                                <button
                                                    key={day}
                                                    onClick={() => toggleWeekDay(idx)}
                                                    className={`
                                                        w-8 h-8 rounded-full text-xs font-bold transition-all
                                                        ${recConfig.weekDays?.includes(idx) ? 'bg-blue-500 text-white shadow-[0_0_10px_#3b82f6]' : 'bg-gray-800 text-gray-500'}
                                                    `}
                                                >
                                                    {day.charAt(0)}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => setRecConfig({ ...recConfig, isWeekLong: !recConfig.isWeekLong })}
                                            className={`
                                                w-full p-2 mt-2 border rounded flex items-center justify-center gap-2 text-xs transition-all
                                                ${recConfig.isWeekLong ? 'bg-green-900/20 border-green-500/50 text-green-300' : 'border-gray-700 text-gray-500'}
                                            `}
                                        >
                                            {recConfig.isWeekLong && <CheckCircle size={14} />}
                                            Week-Long Quest (Due Sunday)
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Subtasks */}
                    <div>
                        <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-2">
                            <Layers size={12} /> Subtasks
                        </label>
                        <div className="flex gap-2 mb-2">
                            <input
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
                                placeholder="Add subtask..."
                                className="flex-1 bg-black/40 border border-gray-700 rounded p-2 text-white text-sm focus:border-blue-500 outline-none"
                            />
                            <button
                                onClick={handleAddSubtask}
                                className="bg-blue-600/20 text-blue-400 hover:bg-blue-600 hover:text-white p-2 rounded border border-blue-500/30 transition-all"
                            >
                                <Plus size={16} />
                            </button>
                        </div>
                        <ul className="space-y-1">
                            {subtasks.map(s => (
                                <li key={s.id} className="flex justify-between items-center bg-blue-900/10 p-2 rounded border border-blue-900/30 text-sm">
                                    <span className="text-gray-300">{s.title}</span>
                                    <button onClick={() => removeSubtask(s.id)} className="text-red-500 hover:text-red-400">
                                        <Trash2 size={12} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>

                </div>

                <div className="pt-4 border-t border-gray-800 mt-4">
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold tracking-widest uppercase rounded shadow-[0_0_15px_rgba(37,99,235,0.4)] transition-all disabled:opacity-50"
                    >
                        {loading ? 'CALCULATING...' : 'INITIATE'}
                    </button>
                </div>

            </GlassCard>
        </div>
    );
};
