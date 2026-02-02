import React, { useState, useMemo } from 'react';
import { useGame } from '../../context/GameContext';
import { GlassCard } from '../UI/GlassCard';
import { StatRadar } from './StatRadar';
import { X, User, Trophy, Activity, Calendar, ShoppingBag, Shield, Crown, AlertTriangle, Sword, Check } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { CLASS_DEFINITIONS } from '../../constants';
import { PlayerClass, PurchasedItem } from '../../types';
import { ConfirmModal } from '../UI/ConfirmModal';
import { playSystemSound } from '../../services/soundService';
import { MailIntel } from './MailIntel';
import { CalendarInterface } from './CalendarInterface';
import { NotesInterface } from './NotesInterface';

interface HunterDashboardProps {
    onClose: () => void;
}

export const HunterDashboard: React.FC<HunterDashboardProps> = ({ onClose }) => {
    const { player, quests, playerBag, redeemItem } = useGame();
    const [graphMode, setGraphMode] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
    const [redeemTarget, setRedeemTarget] = useState<PurchasedItem | null>(null);
    const [activeTab, setActiveTab] = useState<'ACTIVITY' | 'MAIL' | 'CALENDAR' | 'NOTES'>('ACTIVITY');

    // --- Analytics Logic ---
    const stats = useMemo(() => {
        const completed = quests.filter(q => q.status === 'COMPLETED').length;
        const total = quests.length;
        const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
        const totalSpent = playerBag.reduce((acc, item) => acc + item.cost, 0);
        return { completed, total, rate, totalSpent };
    }, [quests, playerBag]);

    const graphData = useMemo(() => {
        const now = new Date();
        const data = [];
        const daysToShow = graphMode === 'WEEKLY' ? 7 : 30;

        for (let i = daysToShow - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(now.getDate() - i);
            const label = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
            
            // Count completed/failed on this day
            const dayQuests = quests.filter(q => {
                if (!q.completedAt) return false;
                const qDate = new Date(q.completedAt);
                return qDate.toDateString() === d.toDateString();
            });
            
            const completed = dayQuests.filter(q => q.status === 'COMPLETED').length;
            const failed = dayQuests.filter(q => q.status === 'FAILED').length;

            data.push({ name: label, completed, failed });
        }
        return data;
    }, [quests, graphMode]);

    const classInfo = player.class !== 'NONE' ? CLASS_DEFINITIONS[player.class as Exclude<PlayerClass, 'NONE'>] : null;

    const handleRedeemClick = (item: PurchasedItem) => {
        if(item.status === 'USED') return;
        playSystemSound('CLICK');
        setRedeemTarget(item);
    };

    const confirmRedeem = async () => {
        if(redeemTarget) {
            playSystemSound('CONSUME');
            await redeemItem(redeemTarget.id);
            setRedeemTarget(null);
        }
    };

    const switchTab = (tab: typeof activeTab) => {
        playSystemSound('CLICK');
        setActiveTab(tab);
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
            {/* Modal Layer */}
            {redeemTarget && (
                <ConfirmModal 
                    title="CONSUME ITEM"
                    message={`Are you sure you want to use "${redeemTarget.item_name}"? This action cannot be undone.`}
                    confirmText="USE ITEM"
                    icon={<AlertTriangle className="text-yellow-400" size={32} />}
                    onConfirm={confirmRedeem}
                    onCancel={() => setRedeemTarget(null)}
                />
            )}

            <div className="w-full max-w-7xl h-[95vh] flex flex-col gap-4 relative">
                
                {/* Header / Nav */}
                <div className="flex justify-between items-center border-b border-blue-900/50 pb-4">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-600/20 rounded-lg border border-blue-500/50">
                            {classInfo ? <span className="text-2xl">{classInfo.icon}</span> : <User className="text-blue-400" />}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white uppercase">
                                {player.username || 'HUNTER'}
                            </h1>
                            <div className="flex gap-4 text-xs font-mono text-gray-400 uppercase tracking-widest">
                                <span className="text-blue-300">Class: {player.class}</span>
                                <span>Level: {player.level}</span>
                                <span>Title: {player.title}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="text-gray-400 hover:text-white" />
                    </button>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-y-auto pb-8 custom-scrollbar">
                    
                    {/* LEFT COL: Stats & Profile (4 Cols) */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        {/* Core Stats Card */}
                        <GlassCard glow className="relative overflow-hidden">
                             <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Crown size={100} />
                             </div>
                             <h2 className="text-blue-400 text-sm font-mono tracking-widest mb-4">HUNTER ATTRIBUTES</h2>
                             <div className="h-64">
                                <StatRadar stats={player.attributes} />
                             </div>
                             <div className="grid grid-cols-2 gap-4 mt-4">
                                 <div className="bg-black/40 p-3 rounded border border-blue-900/30">
                                     <div className="text-xs text-gray-500 mb-1">TOTAL XP</div>
                                     <div className="text-xl font-mono text-blue-300">{player.xp}</div>
                                 </div>
                                 <div className="bg-black/40 p-3 rounded border border-blue-900/30">
                                     <div className="text-xs text-gray-500 mb-1">GOLD SPENT</div>
                                     <div className="text-xl font-mono text-yellow-400">{stats.totalSpent}</div>
                                 </div>
                             </div>
                        </GlassCard>

                        {/* Player Details Card */}
                        <GlassCard>
                            <h2 className="text-blue-400 text-sm font-mono tracking-widest mb-4 flex items-center gap-2">
                                <Shield size={14} /> BIOMETRICS & INFO
                            </h2>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between border-b border-gray-800 pb-2">
                                    <span className="text-gray-500">Occupation</span>
                                    <span className="text-white">{player.details?.occupation || 'Unknown'}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-800 pb-2">
                                    <span className="text-gray-500">Age / Height</span>
                                    <span className="text-white">{player.details?.age} / {player.details?.height}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-800 pb-2">
                                    <span className="text-green-500/70">Strength</span>
                                    <span className="text-green-100">{player.details?.strength}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-800 pb-2">
                                    <span className="text-red-500/70">Weakness</span>
                                    <span className="text-red-100">{player.details?.weakness}</span>
                                </div>
                                <div className="pt-2">
                                    <span className="text-gray-500 block mb-1">Main Goal</span>
                                    <p className="text-blue-200 italic font-mono text-xs border-l-2 border-blue-500 pl-3">
                                        "{player.details?.mainGoal}"
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    </div>

                    {/* RIGHT COL: Analytics & Inventory (8 Cols) */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        
                        {/* Top Metrics Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <GlassCard className="flex items-center gap-4 border-l-4 border-l-blue-500">
                                <div className="p-3 bg-blue-500/10 rounded-full">
                                    <Trophy className="text-blue-400" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats.completed}</div>
                                    <div className="text-xs text-blue-400 font-mono">QUESTS CLEARED</div>
                                </div>
                            </GlassCard>
                            <GlassCard className="flex items-center gap-4 border-l-4 border-l-green-500">
                                <div className="p-3 bg-green-500/10 rounded-full">
                                    <Activity className="text-green-400" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats.rate}%</div>
                                    <div className="text-xs text-green-400 font-mono">COMPLETION RATE</div>
                                </div>
                            </GlassCard>
                            <GlassCard className="flex items-center gap-4 border-l-4 border-l-purple-500">
                                <div className="p-3 bg-purple-500/10 rounded-full">
                                    <Calendar className="text-purple-400" />
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-white">{stats.total}</div>
                                    <div className="text-xs text-purple-400 font-mono">TOTAL ASSIGNED</div>
                                </div>
                            </GlassCard>
                        </div>
                        
                        <div className="min-h-[500px] flex flex-col">
                            {/* Tabs */}
                            <div className="flex gap-4 mb-4 border-b border-gray-800 pb-1 overflow-x-auto">
                                <button 
                                    onClick={() => switchTab('ACTIVITY')}
                                    className={`text-sm font-mono tracking-widest pb-2 px-2 transition-colors whitespace-nowrap ${activeTab === 'ACTIVITY' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-600 hover:text-gray-400'}`}
                                >
                                    LOGS
                                </button>
                                <button 
                                    onClick={() => switchTab('MAIL')}
                                    className={`text-sm font-mono tracking-widest pb-2 px-2 transition-colors whitespace-nowrap ${activeTab === 'MAIL' ? 'text-yellow-400 border-b-2 border-yellow-400' : 'text-gray-600 hover:text-gray-400'}`}
                                >
                                    INTEL
                                </button>
                                <button 
                                    onClick={() => switchTab('CALENDAR')}
                                    className={`text-sm font-mono tracking-widest pb-2 px-2 transition-colors whitespace-nowrap ${activeTab === 'CALENDAR' ? 'text-purple-400 border-b-2 border-purple-400' : 'text-gray-600 hover:text-gray-400'}`}
                                >
                                    TIMELINE
                                </button>
                                <button 
                                    onClick={() => switchTab('NOTES')}
                                    className={`text-sm font-mono tracking-widest pb-2 px-2 transition-colors whitespace-nowrap ${activeTab === 'NOTES' ? 'text-green-400 border-b-2 border-green-400' : 'text-gray-600 hover:text-gray-400'}`}
                                >
                                    NOTES
                                </button>
                            </div>

                            {/* Tab Content */}
                            <GlassCard className="flex-1 overflow-hidden flex flex-col">
                                {activeTab === 'ACTIVITY' && (
                                    <>
                                        <div className="flex justify-between items-center mb-6">
                                            <h2 className="text-blue-400 text-sm font-mono tracking-widest flex items-center gap-2">
                                                <Activity size={16} /> ACTIVITY LOG
                                            </h2>
                                            <div className="flex bg-black/50 rounded p-1 border border-gray-800">
                                                <button 
                                                    onClick={() => setGraphMode('WEEKLY')}
                                                    className={`px-3 py-1 text-xs rounded transition-all ${graphMode === 'WEEKLY' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                                                >
                                                    WEEKLY
                                                </button>
                                                <button 
                                                    onClick={() => setGraphMode('MONTHLY')}
                                                    className={`px-3 py-1 text-xs rounded transition-all ${graphMode === 'MONTHLY' ? 'bg-blue-600 text-white' : 'text-gray-500 hover:text-gray-300'}`}
                                                >
                                                    MONTHLY
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex-1 w-full min-h-0">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <BarChart data={graphData}>
                                                    <XAxis 
                                                        dataKey="name" 
                                                        tick={{fill: '#6b7280', fontSize: 10}} 
                                                        axisLine={false}
                                                        tickLine={false}
                                                    />
                                                    <YAxis hide />
                                                    <Tooltip 
                                                        contentStyle={{ backgroundColor: '#0a0a12', borderColor: '#1e3a8a', color: '#fff' }}
                                                        cursor={{fill: 'rgba(255,255,255,0.05)'}}
                                                    />
                                                    <Bar dataKey="completed" name="Completed" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                                                    <Bar dataKey="failed" name="Failed" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                                                </BarChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </>
                                )}

                                {activeTab === 'MAIL' && <MailIntel />}
                                
                                {activeTab === 'CALENDAR' && <CalendarInterface />}

                                {activeTab === 'NOTES' && <NotesInterface />}
                            </GlassCard>
                        </div>

                        {/* Inventory / Bag */}
                        <div className="flex-1 min-h-[300px]">
                             <h2 className="text-blue-400 text-sm font-mono tracking-widest mb-4 flex items-center gap-2">
                                <ShoppingBag size={16} /> ITEM STORAGE (BAG)
                            </h2>
                            {playerBag.length === 0 ? (
                                <div className="w-full h-48 border border-dashed border-gray-800 rounded-lg flex flex-col items-center justify-center text-gray-600 font-mono">
                                    <ShoppingBag size={32} className="mb-2 opacity-50" />
                                    NO ITEMS ACQUIRED
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {playerBag.map((item) => (
                                        <div 
                                            key={item.id} 
                                            onClick={() => handleRedeemClick(item)}
                                            className={`
                                                relative border rounded p-4 group transition-all cursor-pointer overflow-hidden
                                                ${item.status === 'USED' 
                                                    ? 'bg-black/40 border-gray-800 opacity-60' 
                                                    : 'bg-blue-900/10 border-blue-500/20 hover:bg-blue-900/20 hover:border-blue-500/50'}
                                            `}
                                        >
                                            <div className={`text-xs font-bold mb-1 font-mono tracking-wider ${item.status === 'USED' ? 'text-gray-500' : 'text-yellow-400'}`}>
                                                {item.status === 'USED' ? 'CONSUMED' : 'ITEM'}
                                            </div>
                                            <div className={`font-bold line-clamp-1 ${item.status === 'USED' ? 'text-gray-400 line-through' : 'text-white'}`}>
                                                {item.item_name}
                                            </div>
                                            <div className="text-gray-500 text-xs mt-2">
                                                {new Date(item.purchased_at).toLocaleDateString()}
                                            </div>
                                            
                                            {item.status === 'AVAILABLE' && (
                                                <div className="absolute top-2 right-2 text-blue-500/20 group-hover:text-blue-500/50 transition-colors">
                                                    <Sword size={16} />
                                                </div>
                                            )}
                                            {item.status === 'USED' && (
                                                <div className="absolute top-2 right-2 text-gray-600">
                                                    <Check size={16} />
                                                </div>
                                            )}
                                            
                                            {/* Hover Use Effect */}
                                            {item.status === 'AVAILABLE' && (
                                                <div className="absolute inset-0 bg-blue-500/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                                                    <span className="text-xs font-bold text-white bg-black/60 px-3 py-1 rounded border border-blue-500/50">USE</span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};