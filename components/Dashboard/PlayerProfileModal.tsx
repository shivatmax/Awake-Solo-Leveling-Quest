import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { GlassCard } from '../UI/GlassCard';
import { X, Save, User, FileText, Target, Shield, AlertTriangle, Crown } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';
import { BADGE_THRESHOLDS } from '../../constants';
import { Award } from 'lucide-react';

interface Props {
    onClose: () => void;
}

export const PlayerProfileModal: React.FC<Props> = ({ onClose }) => {
    const { player, updateProfile } = useGame();
    const [details, setDetails] = useState(player.details || {
        age: 0,
        height: '',
        weight: '',
        occupation: '',
        story: '',
        strength: '',
        weakness: '',
        mainGoal: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setDetails({ ...details, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        playSystemSound('SUCCESS');
        await updateProfile(details);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <GlassCard className="w-full max-w-4xl max-h-[90vh] overflow-y-auto border-blue-500/50 shadow-[0_0_30px_rgba(0,168,255,0.2)] animate-in zoom-in-95 duration-200 relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="flex items-center gap-3 mb-4 border-b border-gray-800/50 pb-3">
                    <div className="p-2 bg-blue-500/10 rounded-full border border-blue-500/20">
                        <User size={24} className="text-blue-400" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white tracking-widest lowercase first-letter:uppercase">PLAYER PROFILE</h2>
                        <span className="text-[10px] font-mono text-blue-400/80 uppercase">Class: {player.class}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Identity Column */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-blue-300 font-mono text-[10px] border-b border-blue-900/30 pb-0.5 mb-2 uppercase">
                            <FileText size={12} /> IDENTITY
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-[8px] text-gray-500 uppercase block mb-0.5">Age</label>
                                <input name="age" type="number" value={details.age} onChange={handleChange} className="w-full bg-black/40 border border-gray-800 rounded p-1.5 text-white text-xs" />
                            </div>
                            <div>
                                <label className="text-[8px] text-gray-500 uppercase block mb-0.5">Occupation</label>
                                <input name="occupation" value={details.occupation} onChange={handleChange} className="w-full bg-black/40 border border-gray-800 rounded p-1.5 text-white text-xs" />
                            </div>
                            <div>
                                <label className="text-[8px] text-gray-500 uppercase block mb-0.5">Height</label>
                                <input name="height" value={details.height} onChange={handleChange} className="w-full bg-black/40 border border-gray-800 rounded p-1.5 text-white text-xs" />
                            </div>
                            <div>
                                <label className="text-[8px] text-gray-500 uppercase block mb-0.5">Weight</label>
                                <input name="weight" value={details.weight} onChange={handleChange} className="w-full bg-black/40 border border-gray-800 rounded p-1.5 text-white text-xs" />
                            </div>
                        </div>

                        <div className="mt-2">
                            <label className="text-[8px] text-gray-500 uppercase block mb-0.5">Origin Story</label>
                            <textarea name="story" value={details.story} onChange={handleChange} className="w-full h-20 bg-black/40 border border-gray-800 rounded p-1.5 text-white text-xs resize-none leading-tight" />
                        </div>
                    </div>

                    {/* Analysis Column */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2 text-blue-300 font-mono text-[10px] border-b border-blue-900/30 pb-0.5 mb-2 uppercase">
                            <Target size={12} /> ANALYSIS
                        </div>
                        <div>
                            <label className="text-[8px] text-green-500/70 uppercase block mb-0.5 flex items-center gap-1"><Shield size={8} /> Strength</label>
                            <input name="strength" value={details.strength} onChange={handleChange} className="w-full bg-green-950/20 border border-green-900/20 rounded p-1.5 text-green-100 text-xs" />
                        </div>
                        <div>
                            <label className="text-[8px] text-red-500/70 uppercase block mb-0.5 flex items-center gap-1"><AlertTriangle size={8} /> Weakness</label>
                            <input name="weakness" value={details.weakness} onChange={handleChange} className="w-full bg-red-950/20 border border-red-900/20 rounded p-1.5 text-red-100 text-xs" />
                        </div>
                        <div>
                            <label className="text-[8px] text-yellow-500/70 uppercase block mb-0.5 flex items-center gap-1"><Crown size={8} /> Main Goal</label>
                            <textarea name="mainGoal" value={details.mainGoal} onChange={handleChange} className="w-full h-16 bg-yellow-950/10 border border-yellow-900/20 rounded p-1.5 text-yellow-100 text-xs resize-none leading-tight" />
                        </div>
                    </div>
                </div>

                {/* Badges Section */}
                <div className="mt-8 space-y-4">
                    <div className="flex items-center gap-2 text-yellow-500 font-mono text-[10px] border-b border-yellow-900/30 pb-0.5 mb-2 uppercase">
                        <Award size={12} /> HUNTER BADGES
                    </div>

                    <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                        {BADGE_THRESHOLDS.map(badge => {
                            const isEarned = (player.badges || []).includes(badge.id);
                            return (
                                <div key={badge.id} className="group relative flex flex-col items-center">
                                    <div className={`
                                        w-12 h-12 md:w-16 md:h-16 rounded-xl border-2 transition-all duration-500 flex items-center justify-center relative overflow-hidden
                                        ${isEarned
                                            ? 'border-yellow-500/50 bg-yellow-500/10 shadow-[0_0_15px_rgba(234,179,8,0.2)] grayscale-0 scale-100'
                                            : 'border-gray-800 bg-black/40 grayscale opacity-40 hover:grayscale-0'
                                        }
                                    `}>
                                        <img src={badge.image} alt={badge.title} className="w-full h-full object-cover" />
                                        {!isEarned && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                                                <span className="text-[10px] font-bold text-gray-500">LVL {badge.level}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Tooltip */}
                                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-black border border-blue-500/30 px-2 py-1 rounded text-[8px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
                                        <span className="font-bold text-blue-400">{badge.title}</span>
                                        <div className="text-gray-500">Requirement: Level {badge.level}</div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded font-bold transition-all shadow-[0_0_15px_rgba(37,99,235,0.3)]"
                    >
                        <Save size={16} /> SAVE CHANGES
                    </button>
                </div>

            </GlassCard>
        </div>
    );
};