
import React, { useState, useEffect, useMemo } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { StatRadar } from './components/Dashboard/StatRadar';
import { QuestItem } from './components/QuestBoard/QuestItem';
import { WeeklyView } from './components/QuestBoard/WeeklyView';
import { GlassCard } from './components/UI/GlassCard';
import { SystemInterface } from './components/SystemChat/SystemInterface';
import { appraiseItem } from './services/geminiService';
import { Login } from './components/Auth/Login';
import { Onboarding } from './components/Auth/Onboarding';
import { HunterDashboard } from './components/Dashboard/HunterDashboard';
import { Quest, RewardItem, Priority, RecurrenceType, Rank } from './types';
import { Plus, ShoppingBag, Loader2, Coins, LogOut, RefreshCw, Video, Mail, User, LayoutGrid, ShoppingCart, Filter, ArrowUpDown, ChevronLeft, ChevronRight, CalendarDays, List, Trash2, Sparkles, ArrowRight } from 'lucide-react';
import { nanoid } from 'nanoid';
import { supabase } from './lib/supabaseClient';
import { createGoogleMeeting } from './services/googleService';
import { playSystemSound } from './services/soundService';
import { LevelUpModal } from './components/UI/LevelUpModal';
import { PlayerProfileModal } from './components/Dashboard/PlayerProfileModal';
import { CreateQuestModal } from './components/QuestBoard/CreateQuestModal';
import { ConfirmModal } from './components/UI/ConfirmModal';
import { SystemAppModal } from './components/UI/SystemAppModal';
import { SystemDock } from './components/UI/SystemDock';
import { MailIntel } from './components/Dashboard/MailIntel';
import { CalendarInterface } from './components/Dashboard/CalendarInterface';
import { NotesInterface } from './components/Dashboard/NotesInterface';

const Header = ({ onOpenDashboard, onOpenEditProfile, streak, timeLeft }: { onOpenDashboard: () => void, onOpenEditProfile: () => void, streak: number, timeLeft: string }) => {
    const { player, syncSystem } = useGame();
    const [isSyncing, setIsSyncing] = useState(false);

    const handleSync = async () => {
        playSystemSound('CLICK');
        setIsSyncing(true);
        await syncSystem();
        setTimeout(() => setIsSyncing(false), 1000);
    };

    const handleLogout = async () => {
        playSystemSound('CLICK');
        await supabase.auth.signOut();
    };

    const xpPercentage = Math.min(100, (player.xp / player.xpToNextLevel) * 100);

    return (
        <header className="flex flex-col lg:flex-row gap-6 items-start lg:items-end justify-between mb-8 animate-in slide-in-from-top duration-700">
            <div className="w-full lg:w-auto group cursor-default">
                <div className="flex items-center gap-4 mb-2">
                    <h1 className="text-3xl md:text-5xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-blue-200 uppercase drop-shadow-[0_0_10px_rgba(0,168,255,0.5)]">
                        AWAKEN : SOLO LEVELING
                    </h1>
                    {/* Streak Badge */}
                    <div className="hidden md:flex flex-col items-center justify-center bg-blue-900/20 border border-blue-500/30 px-3 py-1 rounded shadow-[0_0_10px_rgba(59,130,246,0.2)]">
                        <span className="text-[10px] text-blue-400 font-mono uppercase tracking-widest">Streak</span>
                        <span className="text-xl font-bold text-white font-mono leading-none">{streak}</span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-blue-200">
                    <span className="text-xl font-mono text-white">LVL {player.level}</span>
                    <div className="h-4 w-32 md:w-64 bg-gray-900 rounded-full border border-blue-900 overflow-hidden relative group">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 via-blue-400 to-blue-300 shadow-[0_0_15px_#3b82f6] transition-all duration-1000 ease-out relative overflow-hidden"
                            style={{ width: `${xpPercentage}%` }}
                        >
                            <div className="absolute inset-0 bg-white/30 animate-[shimmer_2s_infinite]"></div>
                        </div>
                        {/* Text inside bar for contrast */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <span className="text-[10px] font-bold text-white/80 drop-shadow-md">
                                {Math.floor(xpPercentage)}%
                            </span>
                        </div>
                    </div>
                    <span className="text-xs font-mono text-blue-400">
                        {player.xp} / {player.xpToNextLevel} XP
                    </span>
                    {player.class !== 'NONE' && (
                        <span className="text-xs font-mono px-2 py-0.5 border border-blue-500/30 rounded bg-blue-500/10 text-blue-300">
                            CLASS: {player.class}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                {/* Quest Timer */}
                <GlassCard className="hidden md:flex items-center gap-2 px-3 py-2 border-red-500/20 bg-red-900/10">
                    <div className="flex flex-col items-end leading-none">
                        <span className="text-[10px] text-red-400 font-mono tracking-widest">NEXT RESET</span>
                        <span className="text-sm font-mono text-red-100">{timeLeft}</span>
                    </div>
                </GlassCard>

                <GlassCard className="flex items-center gap-3 px-4 py-2 border-yellow-500/20 bg-yellow-500/5">
                    <Coins className="text-yellow-400 w-5 h-5 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
                    <span className="text-lg font-mono text-yellow-100">{player.gold}</span>
                </GlassCard>

                <button
                    onClick={onOpenDashboard}
                    className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] group"
                    title="Hunter Dashboard"
                >
                    <LayoutGrid size={20} className="group-hover:rotate-90 transition-transform" />
                </button>

                <button
                    onClick={onOpenEditProfile}
                    className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-all hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                    title="Edit Profile"
                >
                    <User size={20} />
                </button>

                <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="p-3 rounded-lg border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 transition-all disabled:opacity-50 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                    title="Sync Google Tasks & Calendar"
                >
                    <RefreshCw size={20} className={isSyncing ? "animate-spin" : ""} />
                </button>

                <button
                    onClick={handleLogout}
                    className="p-3 rounded-lg border border-red-900/50 hover:bg-red-900/20 text-red-400 transition-colors"
                    title="Disconnect"
                >
                    <LogOut size={20} />
                </button>
            </div>
        </header>
    );
};

const GameContent = () => {
    const { player, quests, inventory, buyItem, addItemToShop, removeItemFromShop, session, loading, penaltyReport, clearPenaltyReport, bonusQuestProposal, acceptBonusQuest, rejectBonusQuest } = useGame();
    const { signals } = useGame();

    // Modals
    const [isAdding, setIsAdding] = useState(false);
    const [dashboardOpen, setDashboardOpen] = useState(false);

    // System Apps State
    const [activeSystemApp, setActiveSystemApp] = useState<'NONE' | 'MAIL' | 'CALENDAR' | 'NOTES'>('NONE');

    const handleOpenApp = (app: 'MAIL' | 'CALENDAR' | 'NOTES') => {
        setActiveSystemApp(app);
    };

    const [editProfileOpen, setEditProfileOpen] = useState(false);
    const [levelUpModalOpen, setLevelUpModalOpen] = useState(false);
    const [buyTarget, setBuyTarget] = useState<RewardItem | null>(null);
    const [deleteItemTarget, setDeleteItemTarget] = useState<RewardItem | null>(null);

    const [activeTab, setActiveTab] = useState<'QUESTS' | 'SHOP'>('QUESTS');
    const [viewMode, setViewMode] = useState<'DAILY' | 'WEEKLY'>('DAILY');
    const [prevLevel, setPrevLevel] = useState(player.level);

    // Date State
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Shop State
    const [newItemName, setNewItemName] = useState('');
    const [isAppraising, setIsAppraising] = useState(false);

    // Watch for Level Up
    const startUpRef = React.useRef(true);

    useEffect(() => {
        if (loading) return;

        if (startUpRef.current) {
            setPrevLevel(player.level);
            startUpRef.current = false;
            return;
        }

        if (player.level > prevLevel) {
            setLevelUpModalOpen(true);
            setPrevLevel(player.level);
        } else if (player.level !== prevLevel) {
            setPrevLevel(player.level);
        }
    }, [player.level, prevLevel, loading]);

    // --- Streak Calculation ---
    const streak = useMemo(() => {
        let currentStreak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Create a map of dates with completed quests
        const completedDates = new Set(
            quests
                .filter(q => q.status === 'COMPLETED' && q.completedAt)
                .map(q => new Date(q.completedAt!).toDateString())
        );

        // Check consecutive days backwards from yesterday (or today if completed today)
        let checkDate = new Date(today);

        // If we haven't completed anything today yet, start checking from yesterday
        if (!completedDates.has(checkDate.toDateString())) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (completedDates.has(checkDate.toDateString())) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }

        return currentStreak;
    }, [quests]);

    // --- Countdown Timer ---
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const timer = setInterval(() => {
            const now = new Date();
            const tomorrow = new Date(now);
            tomorrow.setDate(tomorrow.getDate() + 1);
            tomorrow.setHours(0, 0, 0, 0);

            const diff = tomorrow.getTime() - now.getTime();

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((diff % (1000 * 60)) / 1000);

            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    // --- Date Helpers ---
    const isToday = (d: Date) => {
        const today = new Date();
        return d.toDateString() === today.toDateString();
    };

    const isPast = (d: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return d < today;
    };

    const shiftDate = (days: number) => {
        playSystemSound('CLICK');
        const newDate = new Date(selectedDate);
        newDate.setDate(newDate.getDate() + days);
        setSelectedDate(newDate);
    };

    const goToToday = () => {
        playSystemSound('CLICK');
        setSelectedDate(new Date());
    }

    // --- Categorized Quests ---
    const { activeObjectives, loggedObjectives } = useMemo(() => {
        // Filter by selected Date
        const todaysQuests = quests.filter(q => {
            if (!q.dueDate) return false;
            const qDate = new Date(q.dueDate);
            return qDate.toDateString() === selectedDate.toDateString();
        });

        // Split
        const active = todaysQuests.filter(q => q.status === 'PENDING');
        const logged = todaysQuests.filter(q => q.status !== 'PENDING');

        // Sort Active by Priority
        active.sort((a, b) => {
            const priorities = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];
            return priorities.indexOf(a.priority) - priorities.indexOf(b.priority);
        });

        return { activeObjectives: active, loggedObjectives: logged };

    }, [quests, selectedDate]);


    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0a0a12] text-blue-500">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 animate-spin" />
                    <span className="font-mono tracking-widest animate-pulse">CONNECTING TO SYSTEM...</span>
                </div>
            </div>
        );
    }

    if (!session) return <Login />;

    // New Onboarding Check
    if (player.class === 'NONE') return <Onboarding />;

    const handleTabChange = (tab: 'QUESTS' | 'SHOP') => {
        playSystemSound('CLICK');
        if (tab === 'SHOP') playSystemSound('OPEN_SHOP');
        setActiveTab(tab);
    }

    const handleCreateReward = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newItemName.trim()) return;

        playSystemSound('CLICK');
        setIsAppraising(true);
        // Pass the PLAYER object for strict appraisal
        const appraisal = await appraiseItem(newItemName, player);

        const item: RewardItem = {
            id: nanoid(),
            name: newItemName,
            cost: appraisal.cost,
            description: appraisal.reasoning,
            type: 'REAL_WORLD'
        };

        await addItemToShop(item);
        playSystemSound('SUCCESS');
        setNewItemName('');
        setIsAppraising(false);
    };

    const initiateBuy = (item: RewardItem) => {
        playSystemSound('CLICK');
        setBuyTarget(item);
    };

    const confirmBuy = async () => {
        if (buyTarget) {
            const success = await buyItem(buyTarget);
            if (success) {
                playSystemSound('EQUIP');
            } else {
                playSystemSound('ERROR');
            }
            setBuyTarget(null);
        }
    };

    const confirmDeleteItem = async () => {
        if (deleteItemTarget) {
            playSystemSound('CONSUME');
            await removeItemFromShop(deleteItemTarget.id);
            setDeleteItemTarget(null);
        }
    };

    return (
        <><div className="min-h-screen pb-24 md:pb-8 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/10 via-[#0a0a12] to-[#0a0a12]">
            <Header
                onOpenDashboard={() => { playSystemSound('CLICK'); setDashboardOpen(true); }}
                onOpenEditProfile={() => { playSystemSound('CLICK'); setEditProfileOpen(true); }}
                streak={streak}
                timeLeft={timeLeft}
            />

            {levelUpModalOpen && (
                <LevelUpModal level={player.level} onClose={() => setLevelUpModalOpen(false)} />
            )}

            {dashboardOpen && (
                <HunterDashboard onClose={() => setDashboardOpen(false)} />
            )}

            {activeSystemApp === 'MAIL' && (
                <SystemAppModal title="INTEL LOGS" icon={<Mail />} onClose={() => setActiveSystemApp('NONE')}>
                    <MailIntel />
                </SystemAppModal>
            )}

            {activeSystemApp === 'CALENDAR' && (
                <SystemAppModal title="TIMELINE" icon={<CalendarDays />} onClose={() => setActiveSystemApp('NONE')}>
                    <CalendarInterface />
                </SystemAppModal>
            )}

            {activeSystemApp === 'NOTES' && (
                <SystemAppModal title="NOTES" icon={<List />} onClose={() => setActiveSystemApp('NONE')}>
                    <NotesInterface />
                </SystemAppModal>
            )}

            {editProfileOpen && (
                <PlayerProfileModal onClose={() => setEditProfileOpen(false)} />
            )}

            {isAdding && (
                <CreateQuestModal onClose={() => setIsAdding(false)} />
            )}

            {buyTarget && (
                <ConfirmModal
                    title="PURCHASE ITEM"
                    message={`Spend ${buyTarget.cost} Gold to acquire "${buyTarget.name}"?`}
                    confirmText="PURCHASE"
                    icon={<ShoppingCart size={32} className="text-yellow-400" />}
                    onConfirm={confirmBuy}
                    onCancel={() => setBuyTarget(null)} />
            )}

            {deleteItemTarget && (
                <ConfirmModal
                    title="REMOVE ITEM"
                    message={`Are you sure you want to remove "${deleteItemTarget.name}" from the shop?`}
                    confirmText="REMOVE"
                    icon={<Trash2 size={32} className="text-red-400" />}
                    onConfirm={confirmDeleteItem}
                    onCancel={() => setDeleteItemTarget(null)}
                />
            )}

            {penaltyReport && (
                <div onClick={clearPenaltyReport} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div onClick={e => e.stopPropagation()} className="bg-[linear-gradient(135deg,_#1a1010_0%,_#000_100%)] border border-red-900/50 w-full max-w-md p-6 rounded-lg relative shadow-[0_0_50px_rgba(220,38,38,0.3)]">
                        <div className="absolute top-0 left-0 w-full h-1 bg-red-600 shadow-[0_0_10px_#dc2626]"></div>

                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="p-3 bg-red-900/20 rounded-full mb-3 border border-red-500/30">
                                <ArrowUpDown size={32} className="text-red-500 rotate-180" />
                            </div>
                            <h2 className="text-2xl font-bold text-red-500 tracking-wider">PENALTY APPLIED</h2>
                            <p className="text-gray-400 text-sm font-mono mt-1">FAILURE TO COMPLETE {penaltyReport.quests.length} OBJECTIVES</p>
                        </div>

                        <div className="bg-black/40 rounded border border-red-900/30 p-4 mb-6 max-h-[200px] overflow-y-auto">
                            {penaltyReport.quests.map(q => (
                                <div key={q.id} className="flex justify-between items-center py-2 border-b border-red-900/20 last:border-0">
                                    <span className="text-gray-300 truncate max-w-[70%]">{q.title}</span>
                                    <span className="text-xs font-mono text-red-400 border border-red-900/50 px-1 rounded">{q.rank} RANK</span>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-red-950/20 border border-red-900/30 p-3 rounded text-center">
                                <div className="text-xs text-red-400 font-mono mb-1">XP LOST</div>
                                <div className="text-xl font-bold text-red-200">-{penaltyReport.split.xp}</div>
                            </div>
                            <div className="bg-red-950/20 border border-red-900/30 p-3 rounded text-center">
                                <div className="text-xs text-red-400 font-mono mb-1">GOLD LOST</div>
                                <div className="text-xl font-bold text-red-200">-{penaltyReport.split.gold}</div>
                            </div>
                        </div>

                        <button
                            onClick={clearPenaltyReport}
                            className="w-full py-3 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 text-red-100 font-bold tracking-widest rounded transition-all active:scale-95"
                        >
                            ACKNOWLEDGE
                        </button>
                    </div>
                </div>
            )}

            {/* BONUS QUEST MODAL */}
            {bonusQuestProposal && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-500">
                    <div className="bg-[linear-gradient(135deg,_#0f172a_0%,_#000_100%)] border-2 border-blue-500/50 w-full max-w-lg p-1 rounded-lg shadow-[0_0_80px_rgba(59,130,246,0.4)] relative">
                        <div className="border border-blue-500/20 rounded p-6 h-full relative overflow-hidden">
                            {/* Background Decor */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[50px] rounded-full pointer-events-none" />

                            <div className="text-center mb-6 relative z-10">
                                <div className="inline-block p-3 rounded-full bg-blue-900/20 border border-blue-500/50 mb-3 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                                    <Sparkles className="w-8 h-8 text-blue-400 animate-pulse" />
                                </div>
                                <div className="text-blue-400 text-xs font-mono tracking-[0.3em] mb-1">SYSTEM NOTIFICATION</div>
                                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-white to-blue-300 drop-shadow-[0_0_10px_rgba(59,130,246,0.8)]">
                                    BONUS QUEST
                                </h2>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div className="text-center">
                                    <h3 className="text-xl font-bold text-white mb-2">{bonusQuestProposal.title}</h3>
                                    <p className="text-blue-200/80 italic leading-relaxed">
                                        "{bonusQuestProposal.description}"
                                    </p>
                                </div>

                                <div className="flex justify-center gap-4">
                                    <div className="bg-blue-950/40 border border-blue-500/30 px-4 py-2 rounded text-center min-w-[100px]">
                                        <div className="text-[10px] text-blue-400 font-mono tracking-wider">DIFFICULTY</div>
                                        <div className={`text-2xl font-black ${bonusQuestProposal.rank === 'S' ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-yellow-400'}`}>
                                            {bonusQuestProposal.rank}-RANK
                                        </div>
                                    </div>
                                    <div className="bg-blue-950/40 border border-blue-500/30 px-4 py-2 rounded text-center min-w-[100px]">
                                        <div className="text-[10px] text-blue-400 font-mono tracking-wider">REWARDS</div>
                                        <div className="text-sm font-bold text-white">
                                            {bonusQuestProposal.rewards.xp} XP / {bonusQuestProposal.rewards.gold} G
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-8">
                                    <button
                                        onClick={rejectBonusQuest}
                                        className="py-3 px-4 bg-gray-800/50 hover:bg-gray-800/80 border border-gray-700/50 text-gray-400 font-bold tracking-wider rounded transition-all hover:text-white"
                                    >
                                        DECLINE
                                    </button>
                                    <button
                                        onClick={acceptBonusQuest}
                                        className="py-3 px-4 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500 text-blue-200 font-bold tracking-wider rounded transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] active:scale-95 flex items-center justify-center gap-2"
                                    >
                                        <span>ACCEPT</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <SystemDock onOpenApp={handleOpenApp} />

            {/* Main Grid Layout */}
            <div className="w-full">

                {/* Center/Right Column (Quests/Shop) - Now Full Width */}
                <div className="animate-in slide-in-from-bottom duration-700 delay-200 px-2 md:px-12 lg:px-32">
                    <div className="flex justify-between items-center mb-6 border-b border-blue-900/50 pb-1">
                        <div className="flex gap-6">
                            <button
                                onClick={() => handleTabChange('QUESTS')}
                                className={`text-lg font-rajdhani font-bold px-2 py-2 transition-all whitespace-nowrap ${activeTab === 'QUESTS' ? 'text-blue-400 border-b-2 border-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 'text-gray-600 hover:text-blue-300'}`}
                            >
                                MISSION BOARD
                            </button>
                            <button
                                onClick={() => handleTabChange('SHOP')}
                                className={`text-lg font-rajdhani font-bold px-2 py-2 transition-all whitespace-nowrap ${activeTab === 'SHOP' ? 'text-yellow-400 border-b-2 border-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'text-gray-600 hover:text-yellow-300'}`}
                            >
                                ITEM SHOP
                            </button>
                        </div>
                    </div>

                    {activeTab === 'QUESTS' ? (
                        <div className="space-y-4">

                            {/* Date Navigation & View Toggle */}
                            <GlassCard className="flex flex-col md:flex-row gap-4 justify-between items-center p-4 bg-blue-950/30 border-blue-500/20">
                                {/* Date Nav */}
                                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                                    <button onClick={() => shiftDate(-1)} className="p-2 hover:bg-blue-500/20 rounded-full text-blue-400 transition-colors"><ChevronLeft size={24} /></button>

                                    <div className="flex flex-col items-center mx-4 min-w-[180px]">
                                        <span className={`text-2xl md:text-3xl font-bold tracking-widest font-mono ${isToday(selectedDate) ? 'text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-white drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]' : 'text-gray-400'}`}>
                                            {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
                                        </span>
                                        <span className="text-sm text-blue-400/80 font-mono tracking-[0.2em] uppercase">
                                            {isToday(selectedDate) ? 'TODAY' : selectedDate.toLocaleDateString('en-US', { weekday: 'long' })} {selectedDate.getFullYear()}
                                        </span>
                                    </div>

                                    <button onClick={() => shiftDate(1)} className="p-2 hover:bg-blue-500/20 rounded-full text-blue-400 transition-colors"><ChevronRight size={24} /></button>

                                    {!isToday(selectedDate) && (
                                        <button onClick={goToToday} className="ml-4 text-xs border border-blue-500/50 px-3 py-1 rounded-full text-blue-300 hover:bg-blue-500/20 transition-all font-mono">
                                            JUMP TO TODAY
                                        </button>
                                    )}
                                </div>

                                {/* View Switcher */}
                                <div className="flex bg-black/40 p-1.5 rounded-lg border border-blue-900/40">
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setViewMode('DAILY'); }}
                                        className={`p-2 rounded-md transition-all ${viewMode === 'DAILY' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-500 hover:text-gray-300'}`}
                                        title="Daily View"
                                    >
                                        <List size={20} />
                                    </button>
                                    <button
                                        onClick={() => { playSystemSound('CLICK'); setViewMode('WEEKLY'); }}
                                        className={`p-2 rounded-md transition-all ${viewMode === 'WEEKLY' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-gray-500 hover:text-gray-300'}`}
                                        title="Weekly Matrix"
                                    >
                                        <CalendarDays size={20} />
                                    </button>
                                </div>
                            </GlassCard>

                            {viewMode === 'DAILY' ? (
                                <>
                                    {/* Add Quest Button (Only if Today or Future) */}
                                    {!isPast(selectedDate) && (
                                        <button
                                            onClick={() => { playSystemSound('CLICK'); setIsAdding(true); }}
                                            className="w-full py-4 border border-dashed border-blue-500/30 rounded-lg text-blue-400/50 hover:text-blue-300 hover:border-blue-400/50 hover:bg-blue-900/10 transition-all flex items-center justify-center gap-2 group"
                                        >
                                            <Plus size={20} />
                                            <span className="font-mono tracking-wider z-10">INITIATE QUEST FOR {selectedDate.toLocaleDateString()}</span>
                                        </button>
                                    )}

                                    {/* Active Objectives */}
                                    <div className="space-y-3">
                                        <h3 className="text-xs font-mono text-blue-400 tracking-widest uppercase flex items-center gap-2 border-b border-blue-900/30 pb-1">
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                                            {isPast(selectedDate) ? 'PAST OBJECTIVES' : 'ACTIVE OBJECTIVES'}
                                        </h3>

                                        {activeObjectives.length === 0 ? (
                                            <div className="text-center text-gray-600 py-8 font-mono text-sm border border-dashed border-gray-800 rounded">
                                                NO ACTIVE OBJECTIVES ASSIGNED.
                                            </div>
                                        ) : (
                                            activeObjectives.map(quest => (
                                                <QuestItem key={quest.id} quest={quest} isReadOnly={isPast(selectedDate)} />
                                            ))
                                        )}
                                    </div>

                                    {/* Logged Objectives */}
                                    {loggedObjectives.length > 0 && (
                                        <div className="space-y-3 mt-8">
                                            <h3 className="text-xs font-mono text-gray-500 tracking-widest uppercase flex items-center gap-2 border-b border-gray-800 pb-1">
                                                <div className="w-1.5 h-1.5 bg-gray-500 rounded-full" />
                                                LOGGED
                                            </h3>
                                            {loggedObjectives.map(quest => (
                                                <QuestItem key={quest.id} quest={quest} isReadOnly={true} />
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <WeeklyView quests={quests} currentDate={selectedDate} />
                            )}
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <GlassCard>
                                <h3 className="text-yellow-400 text-sm font-mono mb-4">CREATE CUSTOM REWARD (HARD MODE)</h3>
                                <form onSubmit={handleCreateReward} className="flex flex-col md:flex-row gap-3">
                                    <input
                                        type="text"
                                        value={newItemName}
                                        onChange={(e) => setNewItemName(e.target.value)}
                                        placeholder="e.g., Watch an Episode, Buy Coffee..."
                                        className="flex-1 bg-black/30 border border-yellow-900/50 rounded px-4 py-2 text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500" />
                                    <button
                                        type="submit"
                                        disabled={isAppraising}
                                        className="bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-600 text-yellow-200 px-6 py-2 rounded font-bold disabled:opacity-50 flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(202,138,4,0.2)]"
                                    >
                                        {isAppraising && <Loader2 className="animate-spin" size={16} />}
                                        APPRAISE
                                    </button>
                                </form>
                            </GlassCard>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {inventory.map(item => (
                                    <GlassCard key={item.id} className="flex flex-col justify-between border-yellow-500/20 min-h-[140px] hover:border-yellow-500/50 transition-colors group relative">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setDeleteItemTarget(item); }}
                                            className="absolute top-2 right-2 text-gray-600 hover:text-red-400 transition-colors opacity-40 hover:opacity-100"
                                            title="Remove from Shop"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                        <div>
                                            <div className="flex justify-between items-start mb-2 pr-6">
                                                <h4 className="font-bold text-white line-clamp-1 group-hover:text-yellow-100 transition-colors">{item.name}</h4>
                                                <span className="text-yellow-400 font-mono whitespace-nowrap">{item.cost} G</span>
                                            </div>
                                            <p className="text-xs text-gray-500 mb-4 line-clamp-2">{item.description}</p>
                                        </div>
                                        <button
                                            onClick={() => initiateBuy(item)}
                                            className="w-full py-2 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-200 border border-yellow-500/30 rounded flex items-center justify-center gap-2 transition-all active:scale-95"
                                        >
                                            <ShoppingBag size={16} /> PURCHASE
                                        </button>
                                    </GlassCard>
                                ))}
                            </div>
                        </div>)}
                </div>
            </div>
        </div><SystemInterface /></>
    );
};

const App = () => {
    return (
        <GameProvider>
            <GameContent />
        </GameProvider>
    );
};

export default App;
