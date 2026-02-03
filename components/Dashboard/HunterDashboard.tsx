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
    initialTab?: 'ACTIVITY' | 'MAIL' | 'CALENDAR' | 'NOTES';
}

export const HunterDashboard: React.FC<HunterDashboardProps> = ({ onClose, initialTab = 'ACTIVITY' }) => {
    const { player, quests, playerBag, redeemItem } = useGame();
    const [graphMode, setGraphMode] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
    const [redeemTarget, setRedeemTarget] = useState<PurchasedItem | null>(null);
    const [activeTab, setActiveTab] = useState<'ACTIVITY' | 'MAIL' | 'CALENDAR' | 'NOTES'>(initialTab);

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
        if (item.status === 'USED') return;
        playSystemSound('CLICK');
        setRedeemTarget(item);
    };

    const confirmRedeem = async () => {
        if (redeemTarget) {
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-300">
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
                <div className="flex justify-between items-center border-b border-blue-900/30 pb-2 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-600/20 rounded-lg border border-blue-500/30">
                            {classInfo ? <span className="text-xl">{classInfo.icon}</span> : <Activity size={20} className="text-blue-400" />}
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white tracking-wider font-mono uppercase">
                                {player.username || 'HUNTER'}
                            </h2>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] text-blue-400/80 font-mono tracking-widest">LVL {player.level} • {player.class}</span>
                                <span className="text-[8px] bg-red-900/40 text-red-500 px-1.5 py-0.5 rounded border border-red-500/20 tracking-tighter uppercase font-bold">
                                    HARD MODE
                                </span>
                            </div>
                        </div>
                    </div>

                    <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full transition-colors">
                        <X size={20} className="text-gray-500 hover:text-white" />
                    </button>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full overflow-y-auto pb-8 custom-scrollbar">

                    {/* LEFT COL: Stats & Profile (4 Cols) */}
                    <div className="lg:col-span-4 flex flex-col gap-4">
                        {/* Core Stats Card */}
                        <GlassCard glow className="relative overflow-hidden p-4">
                            <h2 className="text-blue-400 text-[10px] font-mono tracking-widest mb-3 uppercase">ATTRIBUTES</h2>
                            <div className="h-48">
                                <StatRadar stats={player.attributes} />
                            </div>
                            <div className="grid grid-cols-2 gap-2 mt-4">
                                <div className="bg-black/40 p-2 rounded border border-blue-900/20">
                                    <div className="text-[9px] text-gray-500 mb-0.5">TOTAL XP</div>
                                    <div className="text-base font-mono text-blue-300">{player.xp}</div>
                                </div>
                                <div className="bg-black/40 p-2 rounded border border-blue-900/20">
                                    <div className="text-[9px] text-gray-500 mb-0.5">GOLD SPENT</div>
                                    <div className="text-base font-mono text-yellow-400">{stats.totalSpent}</div>
                                </div>
                            </div>
                        </GlassCard>

                        {/* Player Details Card */}
                        <GlassCard className="p-4">
                            <h2 className="text-blue-400 text-[10px] font-mono tracking-widest mb-3 flex items-center gap-2 uppercase">
                                <Shield size={12} /> BIOMETRICS
                            </h2>
                            <div className="space-y-2 text-xs">
                                <div className="flex justify-between border-b border-gray-800/50 pb-1">
                                    <span className="text-gray-500">Occupation</span>
                                    <span className="text-white text-[11px]">{player.details?.occupation || 'Unknown'}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-800/50 pb-1">
                                    <span className="text-gray-500">Age / Height</span>
                                    <span className="text-white text-[11px]">{player.details?.age} / {player.details?.height}</span>
                                </div>
                                <div className="pt-1">
                                    <span className="text-gray-500 block mb-1 text-[10px]">Main Goal</span>
                                    <p className="text-blue-200/80 italic font-mono text-[10px] border-l border-blue-500/30 pl-2 leading-tight">
                                        "{player.details?.mainGoal}"
                                    </p>
                                </div>
                            </div>
                        </GlassCard>
                    </div>

                    {/* RIGHT COL: Analytics & Inventory (8 Cols) */}
                    <div className="lg:col-span-8 flex flex-col gap-6">

                        {/* Top Metrics Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <GlassCard className="flex items-center gap-3 border-l-2 border-l-blue-500 p-3">
                                <div className="p-2 bg-blue-500/10 rounded-full">
                                    <Trophy size={16} className="text-blue-400" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-white leading-none">{stats.completed}</div>
                                    <div className="text-[9px] text-blue-400 font-mono mt-1">CLEARED</div>
                                </div>
                            </GlassCard>
                            <GlassCard className="flex items-center gap-3 border-l-2 border-l-green-500 p-3">
                                <div className="p-2 bg-green-500/10 rounded-full">
                                    <Activity size={16} className="text-green-400" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-white leading-none">{stats.rate}%</div>
                                    <div className="text-[9px] text-green-400 font-mono mt-1">RATE</div>
                                </div>
                            </GlassCard>
                            <GlassCard className="flex items-center gap-3 border-l-2 border-l-purple-500 p-3">
                                <div className="p-2 bg-purple-500/10 rounded-full">
                                    <Calendar size={16} className="text-purple-400" />
                                </div>
                                <div>
                                    <div className="text-lg font-bold text-white leading-none">{stats.total}</div>
                                    <div className="text-[9px] text-purple-400 font-mono mt-1">ASSIGNED</div>
                                </div>
                            </GlassCard>
                        </div>

                        <div className="min-h-[300px] flex flex-col">
                            {/* Tab Content */}
                            <GlassCard className="flex-1 overflow-hidden flex flex-col p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-blue-400 text-[10px] font-mono tracking-widest flex items-center gap-2 uppercase">
                                        <Activity size={12} /> ACTIVITY LOG
                                    </h2>
                                    <div className="flex bg-black/50 rounded p-0.5 border border-gray-800">
                                        <button
                                            onClick={() => setGraphMode('WEEKLY')}
                                            className={`px-2 py-0.5 text-[9px] rounded transition-all ${graphMode === 'WEEKLY' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}
                                        >
                                            7D
                                        </button>
                                        <button
                                            onClick={() => setGraphMode('MONTHLY')}
                                            className={`px-2 py-0.5 text-[9px] rounded transition-all ${graphMode === 'MONTHLY' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}
                                        >
                                            30D
                                        </button>
                                    </div>
                                </div>
                                <div className="h-40 w-full min-h-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={graphData}>
                                            <XAxis
                                                dataKey="name"
                                                tick={{ fill: '#4b5563', fontSize: 8 }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis hide />
                                            <Tooltip
                                                contentStyle={{ backgroundColor: '#0a0a12', borderColor: '#1e3a8a', color: '#fff', fontSize: '10px' }}
                                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                            />
                                            <Bar dataKey="completed" name="Completed" stackId="a" fill="#3b82f6" radius={[0, 0, 2, 2]} />
                                            <Bar dataKey="failed" name="Failed" stackId="a" fill="#ef4444" radius={[2, 2, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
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

            </div >
        </div >
    );
};