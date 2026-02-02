import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { GlassCard } from '../UI/GlassCard';
import { X, Save, User, FileText, Target, Shield, AlertTriangle, Crown } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';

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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <GlassCard className="w-full max-w-4xl max-h-[90vh] overflow-y-auto border-blue-500/50 shadow-[0_0_30px_rgba(0,168,255,0.2)] animate-in zoom-in-95 duration-200 relative">
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
                >
                    <X size={24} />
                </button>

                <div className="flex items-center gap-4 mb-8 border-b border-gray-800 pb-4">
                    <div className="p-3 bg-blue-500/10 rounded-full border border-blue-500/30">
                        <User size={32} className="text-blue-400" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-white tracking-widest">PLAYER PROFILE</h2>
                        <span className="text-xs font-mono text-blue-400 uppercase">Class: {player.class}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Identity Column */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-blue-300 font-mono text-sm border-b border-blue-900/50 pb-1 mb-4">
                            <FileText size={16} /> IDENTITY
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1">Age</label>
                                <input name="age" type="number" value={details.age} onChange={handleChange} className="w-full bg-black/30 border border-gray-700 rounded p-2 text-white text-sm" />
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1">Occupation</label>
                                <input name="occupation" value={details.occupation} onChange={handleChange} className="w-full bg-black/30 border border-gray-700 rounded p-2 text-white text-sm" />
                            </div>
                             <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1">Height</label>
                                <input name="height" value={details.height} onChange={handleChange} className="w-full bg-black/30 border border-gray-700 rounded p-2 text-white text-sm" />
                            </div>
                             <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1">Weight</label>
                                <input name="weight" value={details.weight} onChange={handleChange} className="w-full bg-black/30 border border-gray-700 rounded p-2 text-white text-sm" />
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="text-[10px] text-gray-500 uppercase block mb-1">Origin Story</label>
                            <textarea name="story" value={details.story} onChange={handleChange} className="w-full h-32 bg-black/30 border border-gray-700 rounded p-2 text-white text-sm resize-none" />
                        </div>
                    </div>

                    {/* Analysis Column */}
                    <div className="space-y-6">
                         <div className="flex items-center gap-2 text-blue-300 font-mono text-sm border-b border-blue-900/50 pb-1 mb-4">
                            <Target size={16} /> ANALYSIS
                        </div>
                         <div>
                            <label className="text-[10px] text-green-500/70 uppercase block mb-1 flex items-center gap-2"><Shield size={10} /> Strength</label>
                            <input name="strength" value={details.strength} onChange={handleChange} className="w-full bg-green-900/5 border border-green-900/30 rounded p-2 text-green-100 text-sm" />
                        </div>
                         <div>
                            <label className="text-[10px] text-red-500/70 uppercase block mb-1 flex items-center gap-2"><AlertTriangle size={10} /> Weakness</label>
                            <input name="weakness" value={details.weakness} onChange={handleChange} className="w-full bg-red-900/5 border border-red-900/30 rounded p-2 text-red-100 text-sm" />
                        </div>
                        <div>
                            <label className="text-[10px] text-yellow-500/70 uppercase block mb-1 flex items-center gap-2"><Crown size={10} /> Main Goal</label>
                            <textarea name="mainGoal" value={details.mainGoal} onChange={handleChange} className="w-full h-24 bg-yellow-900/5 border border-yellow-900/30 rounded p-2 text-yellow-100 text-sm resize-none" />
                        </div>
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