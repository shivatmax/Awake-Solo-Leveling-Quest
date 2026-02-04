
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
import { Plus, ShoppingBag, Loader2, Coins, LogOut, RefreshCw, Video, Mail, User, LayoutGrid, ShoppingCart, Filter, ArrowUpDown, ChevronLeft, ChevronRight, CalendarDays, List, Trash2, Sparkles, ArrowRight, Activity } from 'lucide-react';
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
import { BadgeAwardModal } from './components/UI/BadgeAwardModal';

const Header = ({ onOpenDashboard, onOpenEditProfile, streak, timeLeft }: { onOpenDashboard: () => void, onOpenEditProfile: () => void, streak: number, timeLeft: string }) => {
    const { player, syncSystem } = useGame();
    const [isSyncing, setIsSyncing] = useState(false);
    const [showActions, setShowActions] = useState(false);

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
        <header className="sticky top-0 z-[60] -mx-4 md:mx-0 p-1.5 md:p-3 bg-[#050508]/90 backdrop-blur-xl border-b border-purple-500/20 shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
            <div className="max-w-[1600px] mx-auto flex flex-col gap-1.5">
                {/* Row 1: Actions & Brand */}
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                        <button
                            onClick={() => { playSystemSound('CLICK'); setShowActions(!showActions); }}
                            className={`p-2 rounded-lg transition-all ${showActions ? 'bg-purple-500/20 text-purple-400' : 'text-gray-500 hover:text-purple-400'}`}
                            title="System Menu"
                        >
                            <LayoutGrid size={18} />
                        </button>

                        {showActions && (
                            <div className="flex items-center gap-0.5 animate-in slide-in-from-left-2 duration-200">
                                <button
                                    onClick={() => { playSystemSound('CLICK'); onOpenDashboard(); }}
                                    className="p-2 rounded-lg text-purple-400 hover:bg-purple-500/10 active:scale-95 transition-all"
                                    title="Dashboard"
                                >
                                    <Activity size={18} />
                                </button>
                                <button
                                    onClick={() => { playSystemSound('CLICK'); onOpenEditProfile(); }}
                                    className="p-2 rounded-lg text-purple-400 hover:bg-purple-500/10 active:scale-95 transition-all"
                                    title="Hunter Profile"
                                >
                                    <User size={18} />
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <img src="/pwa-192x192.png" alt="System Logo" className="w-6 h-6 md:w-8 md:h-8 rounded-lg object-cover border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.5)] animate-pulse" />
                        <h1 className="text-[10px] md:text-xl font-black tracking-[0.4em] text-purple-400 uppercase drop-shadow-[0_0_10px_rgba(168,85,247,0.3)]">AWAKEN</h1>
                    </div>

                    <div className="flex items-center gap-0.5">
                        <div className="flex items-center gap-1 bg-yellow-500/10 px-2 py-0.5 rounded-full border border-yellow-500/20 mr-1">
                            <Coins className="text-yellow-400 w-3 h-3 md:w-4 md:h-4" />
                            <span className="text-[10px] md:text-sm font-mono font-bold text-yellow-100">{player.gold}</span>
                        </div>
                        <button onClick={handleSync} disabled={isSyncing} className="p-2 rounded-lg text-purple-400 hover:bg-purple-500/10 active:scale-95 disabled:opacity-50 transition-all"><RefreshCw size={16} className={isSyncing ? "animate-spin" : ""} /></button>
                        <button onClick={handleLogout} className="p-2 rounded-lg text-red-400 hover:bg-red-500/10 active:scale-95 transition-all"><LogOut size={16} /></button>
                    </div>
                </div>

                {/* Row 2: Status Bar (XP, LVL, Streak, Reset) */}
                <div className="flex items-center gap-3 px-1">
                    <div className="flex items-center gap-2 flex-1">
                        <span className="text-[9px] font-bold text-white whitespace-nowrap">LVL {player.level}</span>
                        <div className="flex-1 h-1 bg-gray-900 rounded-full overflow-hidden border border-white/5">
                            <div className="h-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)] transition-all duration-1000" style={{ width: `${xpPercentage}%` }} />
                        </div>
                    </div>
                    <div className="flex items-center gap-3 text-[9px] font-mono whitespace-nowrap">
                        <span className="text-purple-400/80 uppercase">STREAK <span className="text-white font-bold">{streak}</span></span>
                        <div className="w-px h-3 bg-white/10" />
                        <span className="text-red-400/80 uppercase">RESET <span className="text-red-200">{timeLeft}</span></span>
                    </div>
                </div>
            </div>
        </header>

    );
};

const GameContent = () => {
    const { player, quests, inventory, buyItem, addItemToShop, removeItemFromShop, session, loading, penaltyReport, clearPenaltyReport, bonusQuestProposal, acceptBonusQuest, rejectBonusQuest, newBadge, clearNewBadge } = useGame();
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
    const [questToDuplicate, setQuestToDuplicate] = useState<Quest | null>(null);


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
            <div className="min-h-screen flex items-center justify-center bg-[#050508] text-purple-500">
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
        <>
            {/* Global Background Layer */}
            <div className="fixed inset-0 z-0 bg-[#050508] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-[#050508] to-[#050508]" />

            {/* Background Symbol (Low Opacity Watermark) */}
            <div className="fixed inset-0 z-[1] pointer-events-none opacity-[0.05] overflow-hidden flex items-center justify-center">
                <img
                    src="/solo/symbol.jpeg"
                    alt="System Watermark"
                    className="w-full h-full object-contain md:object-cover scale-125 grayscale invert contrast-125"
                />
            </div>

            <div className="relative z-10 min-h-screen pb-24 md:pb-8 p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto">
                <Header
                    onOpenDashboard={() => { playSystemSound('CLICK'); setDashboardOpen(true); }}
                    onOpenEditProfile={() => { playSystemSound('CLICK'); setEditProfileOpen(true); }}
                    streak={streak}
                    timeLeft={timeLeft}
                />


                {/* Main Grid Layout */}
                <div className="w-full">
                    {/* Center/Right Column (Quests/Shop) - Now Full Width */}
                    <div className="animate-in slide-in-from-bottom duration-700 delay-200 px-0 md:px-12 lg:px-32 pb-24">
                        <div className="flex justify-between items-center mb-4 border-b border-purple-900/30 pb-1 px-4 md:px-0">
                            <div className="flex gap-4 md:gap-8">
                                <button
                                    onClick={() => handleTabChange('QUESTS')}
                                    className={`text-sm md:text-lg font-rajdhani font-bold px-1 py-2 transition-all whitespace-nowrap ${activeTab === 'QUESTS' ? 'text-purple-400 border-b-2 border-purple-400 drop-shadow-[0_0_8px_rgba(168,85,247,0.6)]' : 'text-gray-600 hover:text-purple-300'}`}
                                >
                                    MISSION BOARD
                                </button>
                                <button
                                    onClick={() => handleTabChange('SHOP')}
                                    className={`text-sm md:text-lg font-rajdhani font-bold px-1 py-2 transition-all whitespace-nowrap ${activeTab === 'SHOP' ? 'text-yellow-400 border-b-2 border-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'text-gray-600 hover:text-yellow-300'}`}
                                >
                                    ITEM SHOP
                                </button>
                            </div>
                        </div>

                        {activeTab === 'QUESTS' ? (
                            <div className="space-y-3 px-2 md:px-0">
                                {/* Compact Date Navigation Bar */}
                                <GlassCard className="flex items-center justify-between px-3 py-1.5 bg-purple-950/20 border-purple-500/10 mb-4 sticky top-[72px] md:top-[92px] z-[55] backdrop-blur-md">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => shiftDate(-1)} className="p-1 text-purple-400/60 hover:text-purple-400 transition-colors"><ChevronLeft size={16} /></button>

                                        <div className="flex items-center gap-2 min-w-[100px] justify-center">
                                            <span className={`text-[11px] md:text-xs font-bold font-mono tracking-wider ${isToday(selectedDate) ? 'text-purple-100' : 'text-gray-400'}`}>
                                                {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()}
                                            </span>
                                            {isToday(selectedDate) && (
                                                <span className="text-[7px] bg-purple-500/30 text-purple-200 px-1 rounded-sm font-bold uppercase tracking-tighter">NOW</span>
                                            )}
                                        </div>

                                        <button onClick={() => shiftDate(1)} className="p-1 text-purple-400/60 hover:text-purple-400 transition-colors"><ChevronRight size={16} /></button>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {!isToday(selectedDate) && (
                                            <button onClick={goToToday} className="text-[8px] border border-purple-500/30 px-2 py-0.5 rounded-full text-purple-400 hover:bg-purple-500/10 font-mono uppercase font-bold">
                                                JUMP
                                            </button>
                                        )}
                                        <div className="flex bg-black/40 p-0.5 rounded border border-purple-900/30">
                                            <button
                                                onClick={() => { playSystemSound('CLICK'); setViewMode('DAILY'); }}
                                                className={`p-1 rounded transition-all ${viewMode === 'DAILY' ? 'bg-purple-600/60 text-white' : 'text-gray-600 hover:text-gray-400'}`}
                                            >
                                                <List size={12} />
                                            </button>
                                            <button
                                                onClick={() => { playSystemSound('CLICK'); setViewMode('WEEKLY'); }}
                                                className={`p-1 rounded transition-all ${viewMode === 'WEEKLY' ? 'bg-purple-600/60 text-white' : 'text-gray-600 hover:text-gray-400'}`}
                                            >
                                                <CalendarDays size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </GlassCard>

                                {viewMode === 'DAILY' ? (
                                    <>
                                        {/* Add Quest Button (Only if Today or Future) */}
                                        {!isPast(selectedDate) && (
                                            <button
                                                onClick={() => { playSystemSound('CLICK'); setIsAdding(true); }}
                                                className="w-full py-3 border border-dashed border-purple-500/30 rounded-lg text-purple-400/50 hover:text-purple-300 hover:bg-purple-900/10 transition-all flex items-center justify-center gap-2"
                                            >
                                                <Plus size={18} />
                                                <span className="text-xs font-mono tracking-wider">INITIATE QUEST</span>
                                            </button>
                                        )}

                                        {/* Active Objectives */}
                                        <div className="space-y-3">
                                            <h3 className="text-xs font-mono text-purple-400 tracking-widest uppercase flex items-center gap-2 border-b border-purple-900/30 pb-1">
                                                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full animate-pulse" />
                                                {isPast(selectedDate) ? 'PAST OBJECTIVES' : 'ACTIVE OBJECTIVES'}
                                            </h3>


                                            {activeObjectives.length === 0 ? (
                                                <div className="text-center text-gray-600 py-8 font-mono text-sm border border-dashed border-gray-800 rounded">
                                                    NO ACTIVE OBJECTIVES ASSIGNED.
                                                </div>
                                            ) : (
                                                activeObjectives.map(quest => (
                                                    <QuestItem
                                                        key={quest.id}
                                                        quest={quest}
                                                        isReadOnly={isPast(selectedDate)}
                                                        onDuplicate={(q) => {
                                                            setQuestToDuplicate(q);
                                                            setIsAdding(true);
                                                        }}
                                                    />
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
                            <div className="space-y-4">
                                <GlassCard className="p-3 bg-yellow-950/10 border-yellow-500/20">
                                    <h3 className="text-yellow-400 text-[10px] font-mono mb-2 uppercase tracking-widest">APPRAISE ITEM (HARD MODE)</h3>
                                    <form onSubmit={handleCreateReward} className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newItemName}
                                            onChange={(e) => setNewItemName(e.target.value)}
                                            placeholder="What is your reward?"
                                            className="flex-1 bg-black/40 border border-yellow-900/30 rounded px-3 py-1.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-yellow-500/50" />
                                        <button
                                            type="submit"
                                            disabled={isAppraising}
                                            className="bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-600/50 text-yellow-200 px-4 py-1.5 rounded text-[10px] font-bold disabled:opacity-50 flex items-center justify-center gap-1 transition-all"
                                        >
                                            {isAppraising ? <Loader2 className="animate-spin" size={12} /> : <Sparkles size={12} />}
                                            APPRAISE
                                        </button>
                                    </form>
                                </GlassCard>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 px-1 md:px-0">
                                    {inventory.map(item => (
                                        <GlassCard key={item.id} className="flex flex-col justify-between border-yellow-500/10 min-h-[100px] hover:border-yellow-500/30 transition-all group relative p-2.5">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setDeleteItemTarget(item); }}
                                                className="absolute top-1.5 right-1.5 text-gray-700 hover:text-red-400 transition-colors opacity-40 hover:opacity-100"
                                                title="Remove"
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                            <div className="mb-2">
                                                <div className="flex justify-between items-start mb-0.5 pr-5">
                                                    <h4 className="font-bold text-white text-xs line-clamp-1">{item.name}</h4>
                                                    <div className="text-right">
                                                        <div className="text-yellow-400 font-mono text-[10px] font-bold">
                                                            {Math.floor(item.cost * (1 + player.level * 0.1))} G
                                                        </div>
                                                        <div className="text-[7px] text-gray-600 font-mono">
                                                            ({item.cost} x {(1 + player.level * 0.1).toFixed(1)})
                                                        </div>
                                                    </div>
                                                </div>
                                                <p className="text-[9px] text-gray-500 leading-tight line-clamp-1">{item.description}</p>
                                            </div>
                                            <button
                                                onClick={() => initiateBuy(item)}
                                                className="w-full py-1.5 bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-200 border border-yellow-500/20 rounded flex items-center justify-center gap-1.5 transition-all text-[10px] font-bold"
                                            >
                                                <ShoppingCart size={12} /> PURCHASE
                                            </button>
                                        </GlassCard>
                                    ))}
                                </div>
                            </div>)}
                    </div>
                </div>
            </div>

            {/* --- GLOBAL FIXED ELEMENTS (Modals, Dock, etc.) --- */}
            <SystemDock onOpenApp={handleOpenApp} />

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
                <CreateQuestModal
                    onClose={() => {
                        setIsAdding(false);
                        setQuestToDuplicate(null);
                    }}
                    initialQuest={questToDuplicate || undefined}
                />
            )}


            {buyTarget && (
                <ConfirmModal
                    title="PURCHASE ITEM"
                    message={`Spend ${Math.floor(buyTarget.cost * (1 + player.level * 0.1))} Gold (Level ${player.level} Inflation) to acquire "${buyTarget.name}"?`}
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

            {newBadge && (
                <BadgeAwardModal badge={newBadge} onClose={clearNewBadge} />
            )}

            {penaltyReport && (
                <div onClick={clearPenaltyReport} className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[450] flex items-center justify-center p-4 animate-in fade-in duration-300">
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

            {bonusQuestProposal && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-[400] flex items-center justify-center p-4 animate-in fade-in duration-500">
                    <div className="bg-[linear-gradient(135deg,_#0f172a_0%,_#000_100%)] border-2 border-purple-500/50 w-full max-w-lg p-1 rounded-lg shadow-[0_0_80px_rgba(168,85,247,0.4)] relative">
                        <div className="border border-purple-500/20 rounded p-6 h-full relative overflow-hidden">
                            {/* Background Decor */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full pointer-events-none" />

                            <div className="text-center mb-6 relative z-10">
                                <div className="inline-block p-3 rounded-full bg-purple-900/20 border border-purple-500/50 mb-3 shadow-[0_0_15px_rgba(168,85,247,0.5)]">
                                    <Sparkles className="w-8 h-8 text-purple-400 animate-pulse" />
                                </div>
                                <div className="text-purple-400 text-xs font-mono tracking-[0.3em] mb-1">SYSTEM NOTIFICATION</div>
                                <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-white to-purple-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]">
                                    BONUS QUEST
                                </h2>
                            </div>

                            <div className="space-y-6 relative z-10">
                                <div className="text-center">
                                    <h3 className="text-xl font-bold text-white mb-2">{bonusQuestProposal.title}</h3>
                                    <p className="text-purple-200/80 italic leading-relaxed">
                                        "{bonusQuestProposal.description}"
                                    </p>
                                </div>

                                <div className="flex justify-center gap-4">
                                    <div className="bg-purple-950/40 border border-purple-500/30 px-4 py-2 rounded text-center min-w-[100px]">
                                        <div className="text-[10px] text-purple-400 font-mono tracking-wider">DIFFICULTY</div>
                                        <div className={`text-2xl font-black ${bonusQuestProposal.rank === 'S' ? 'text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-yellow-400'}`}>
                                            {bonusQuestProposal.rank}-RANK
                                        </div>
                                    </div>
                                    <div className="bg-purple-950/40 border border-purple-500/30 px-4 py-2 rounded text-center min-w-[100px]">
                                        <div className="text-[10px] text-purple-400 font-mono tracking-wider">REWARDS</div>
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
                                        className="py-3 px-4 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500 text-purple-200 font-bold tracking-wider rounded transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] active:scale-95 flex items-center justify-center gap-2"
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


            <SystemInterface />
        </>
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
