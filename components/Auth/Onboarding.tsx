import React, { useState } from 'react';
import { GlassCard } from '../UI/GlassCard';
import { useGame } from '../../context/GameContext';
import { CLASS_DEFINITIONS } from '../../constants';
import { PlayerClass, StatType } from '../../types';
import { playSystemSound } from '../../services/soundService';
import { ChevronRight, ChevronLeft, Shield, Zap, Skull, Crown, Sword } from 'lucide-react';

const STEPS = ['IDENTITY', 'ORIGIN', 'ANALYSIS', 'CLASS_SELECTION'];

export const Onboarding = () => {
    const { player, updateProfile } = useGame();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        username: player.username || '',
        age: '',
        height: '',
        weight: '',
        occupation: '',
        story: '',
        strength: '',
        weakness: '',
        mainGoal: ''
    });
    const [selectedClass, setSelectedClass] = useState<PlayerClass>('NONE');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const nextStep = () => {
        playSystemSound('CLICK');
        if (step < STEPS.length - 1) setStep(step + 1);
    };

    const prevStep = () => {
        playSystemSound('CLICK');
        if (step > 0) setStep(step - 1);
    };

    const handleClassSelect = (cls: PlayerClass) => {
        playSystemSound('EQUIP');
        setSelectedClass(cls);
    };

    const finishOnboarding = async () => {
        playSystemSound('LEVEL_UP');
        setLoading(true);

        // Apply Class Bonuses
        const baseStats = { ...player.attributes };
        if (selectedClass !== 'NONE') {
            const bonus = CLASS_DEFINITIONS[selectedClass].bonus;
            Object.entries(bonus).forEach(([stat, val]) => {
                baseStats[stat as StatType] += (val || 0);
            });
        }

        await updateProfile({
            age: parseInt(formData.age) || 0,
            height: formData.height,
            weight: formData.weight,
            occupation: formData.occupation,
            story: formData.story,
            strength: formData.strength,
            weakness: formData.weakness,
            mainGoal: formData.mainGoal
        }, selectedClass, baseStats);

        setLoading(false);
    };

    const renderStepIndicator = () => (
        <div className="flex justify-between w-full max-w-md mb-8 px-4">
            {STEPS.map((s, idx) => (
                <div key={s} className="flex flex-col items-center gap-1">
                    <div className={`w-20 h-1 rounded-full transition-all duration-300 ${idx <= step ? 'bg-blue-500 shadow-[0_0_10px_#3b82f6]' : 'bg-gray-800'}`} />
                    <span className={`text-[10px] font-mono tracking-widest ${idx === step ? 'text-blue-300' : 'text-gray-600'}`}>{s}</span>
                </div>
            ))}
        </div>
    );

    const renderIdentity = () => (
        <div className="space-y-6 w-full animate-in slide-in-from-right duration-500">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Identity</h2>
                <p className="text-gray-400 text-sm">Update your player registration card.</p>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-xs text-blue-400 font-mono block mb-1">PLAYER NAME</label>
                    <input
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white focus:outline-none focus:border-blue-400 focus:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all"
                        placeholder="Enter Name"
                    />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-blue-400 font-mono block mb-1">AGE</label>
                        <input
                            name="age"
                            type="number"
                            value={formData.age}
                            onChange={handleChange}
                            className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white focus:outline-none focus:border-blue-400 transition-all"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-blue-400 font-mono block mb-1">OCCUPATION</label>
                        <input
                            name="occupation"
                            value={formData.occupation}
                            onChange={handleChange}
                            className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white focus:outline-none focus:border-blue-400 transition-all"
                            placeholder="Student, Dev, etc."
                        />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs text-blue-400 font-mono block mb-1">HEIGHT</label>
                        <input
                            name="height"
                            value={formData.height}
                            onChange={handleChange}
                            className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white focus:outline-none focus:border-blue-400 transition-all"
                            placeholder="e.g. 180cm"
                        />
                    </div>
                    <div>
                        <label className="text-xs text-blue-400 font-mono block mb-1">WEIGHT</label>
                        <input
                            name="weight"
                            value={formData.weight}
                            onChange={handleChange}
                            className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-3 text-white focus:outline-none focus:border-blue-400 transition-all"
                            placeholder="e.g. 75kg"
                        />
                    </div>
                </div>
            </div>
        </div>
    );

    const renderOrigin = () => (
        <div className="space-y-6 w-full animate-in slide-in-from-right duration-500">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Origin Story</h2>
                <p className="text-gray-400 text-sm">Every player has a beginning. What defines you?</p>
            </div>
            <textarea
                name="story"
                value={formData.story}
                onChange={handleChange}
                className="w-full h-48 bg-blue-900/10 border border-blue-500/30 rounded p-4 text-white focus:outline-none focus:border-blue-400 focus:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all resize-none"
                placeholder="I was an ordinary student until..."
            />
        </div>
    );

    const renderAnalysis = () => (
        <div className="space-y-6 w-full animate-in slide-in-from-right duration-500">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Self Analysis</h2>
                <p className="text-gray-400 text-sm">Evaluate your current capabilities.</p>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-xs text-green-400 font-mono block mb-1">GREATEST STRENGTH</label>
                    <input
                        name="strength"
                        value={formData.strength}
                        onChange={handleChange}
                        className="w-full bg-green-900/10 border border-green-500/30 rounded p-3 text-white focus:outline-none focus:border-green-400 transition-all"
                        placeholder="e.g. Resilience, Logic..."
                    />
                </div>
                <div>
                    <label className="text-xs text-red-400 font-mono block mb-1">FATAL WEAKNESS</label>
                    <input
                        name="weakness"
                        value={formData.weakness}
                        onChange={handleChange}
                        className="w-full bg-red-900/10 border border-red-500/30 rounded p-3 text-white focus:outline-none focus:border-red-400 transition-all"
                        placeholder="e.g. Procrastination, Anxiety..."
                    />
                </div>
                <div>
                    <label className="text-xs text-yellow-400 font-mono block mb-1">MAIN GOAL</label>
                    <textarea
                        name="mainGoal"
                        value={formData.mainGoal}
                        onChange={handleChange}
                        className="w-full h-24 bg-yellow-900/10 border border-yellow-500/30 rounded p-3 text-white focus:outline-none focus:border-yellow-400 transition-all resize-none"
                        placeholder="What do you seek to achieve?"
                    />
                </div>
            </div>
        </div>
    );

    const renderClassSelection = () => (
        <div className="space-y-6 w-full animate-in slide-in-from-right duration-500">
            <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-white tracking-widest uppercase">Class Selection</h2>
                <p className="text-gray-400 text-sm">Your class determines your attribute growth potential.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {Object.entries(CLASS_DEFINITIONS).map(([key, def]) => {
                    const isSelected = selectedClass === key;
                    return (
                        <div
                            key={key}
                            onClick={() => handleClassSelect(key as PlayerClass)}
                            className={`
                            p-4 rounded-lg border cursor-pointer transition-all duration-300 relative group overflow-hidden
                            ${isSelected ? 'bg-blue-600/20 border-blue-400 shadow-[0_0_20px_rgba(37,99,235,0.4)]' : 'bg-gray-900/40 border-gray-700 hover:border-gray-500'}
                        `}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">{def.icon}</span>
                                    <h3 className={`font-bold font-mono ${isSelected ? 'text-white' : 'text-gray-300'}`}>{def.title}</h3>
                                </div>
                                {isSelected && <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-[0_0_10px_#60a5fa]" />}
                            </div>
                            <p className="text-xs text-gray-400 mb-3">{def.description}</p>
                            <div className="flex flex-wrap gap-2">
                                {Object.entries(def.bonus).map(([stat, val]) => (
                                    <span key={stat} className="text-[10px] px-2 py-1 bg-black/50 rounded border border-gray-600 text-blue-200">
                                        {stat.substring(0, 3).toUpperCase()} +{val}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#0a0a12] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-[#0a0a12] to-[#0a0a12]">
            <GlassCard className="w-full max-w-3xl min-h-[600px] flex flex-col items-center justify-between p-8 border-blue-500/30 shadow-[0_0_50px_rgba(0,168,255,0.1)] relative">
                {/* Scanlines */}
                <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-0 bg-[length:100%_2px,3px_100%] opacity-20" />

                <div className="w-full relative z-10 flex flex-col items-center flex-1">
                    <div className="mb-6 animate-in zoom-in duration-700">
                        <img src="/solo/logo.jpg" alt="System Logo" className="w-12 h-12 rounded-xl object-cover border border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.4)]" />
                    </div>
                    {renderStepIndicator()}

                    {step === 0 && renderIdentity()}
                    {step === 1 && renderOrigin()}
                    {step === 2 && renderAnalysis()}
                    {step === 3 && renderClassSelection()}
                </div>

                <div className="flex justify-between w-full mt-8 relative z-10 pt-6 border-t border-gray-800">
                    <button
                        onClick={prevStep}
                        className={`flex items-center gap-2 px-6 py-3 text-gray-400 hover:text-white transition-colors ${step === 0 ? 'invisible' : ''}`}
                    >
                        <ChevronLeft size={16} /> BACK
                    </button>

                    {step === STEPS.length - 1 ? (
                        <button
                            onClick={finishOnboarding}
                            disabled={loading || selectedClass === 'NONE'}
                            className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow-[0_0_15px_rgba(37,99,235,0.4)] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            {loading ? 'INITIALIZING...' : 'CONFIRM SELECTION'} <Zap size={16} />
                        </button>
                    ) : (
                        <button
                            onClick={nextStep}
                            className="flex items-center gap-2 px-8 py-3 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/50 text-blue-200 hover:text-white rounded transition-all"
                        >
                            NEXT PHASE <ChevronRight size={16} />
                        </button>
                    )}
                </div>
            </GlassCard>
        </div>
    );
};