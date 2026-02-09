
import React, { createContext, useContext, useState, useEffect, PropsWithChildren, useRef } from 'react';
import { PlayerStats, Quest, Rank, StatType, RewardItem, PlayerDetails, PlayerClass, PurchasedItem, Subtask, Note, RecurrenceConfig } from '../types';
import { INITIAL_STATS, LEVEL_CALC_CONSTANT, LEVEL_EXPONENT, RANK_REWARDS, BADGE_THRESHOLDS } from '../constants';
import { supabase } from '../lib/supabaseClient';
import { Session } from '@supabase/supabase-js';
import { nanoid } from 'nanoid';
import {
    fetchCalendarEvents,
    fetchGmailSignals,
    fetchGoogleTasks,
    createGoogleTask,
    batchCreateGoogleTasks,
    completeGoogleTask,
    updateGoogleTask,
    deleteGoogleTask,
    SystemSignal
} from '../services/googleService';
import { generateBonusQuest } from '../services/geminiService';

interface GameContextType {
    player: PlayerStats;
    quests: Quest[];
    inventory: RewardItem[];
    playerBag: PurchasedItem[];
    session: Session | null;
    googleToken: string | null;
    loading: boolean;
    signals: SystemSignal[];
    notes: Note[];
    penaltyReport: { quests: Quest[], split: { xp: number, gold: number } } | null;
    addQuest: (quest: Quest, syncToGoogle?: boolean) => Promise<void>;
    editQuest: (id: string, updates: Partial<Quest>) => Promise<void>;
    deleteQuest: (id: string) => Promise<void>;
    completeQuest: (id: string) => Promise<void>;
    failQuest: (id: string) => Promise<void>;
    buyItem: (item: RewardItem) => Promise<boolean>;
    redeemItem: (itemId: string) => Promise<void>;
    addItemToShop: (item: RewardItem) => Promise<void>;
    removeItemFromShop: (itemId: string) => Promise<void>;
    syncSystem: () => Promise<void>;
    updateProfile: (details: Partial<PlayerDetails>, playerClass?: PlayerClass, stats?: Record<StatType, number>) => Promise<void>;
    toggleSubtask: (questId: string, subtaskId: string) => Promise<void>;
    addNote: (note: Omit<Note, 'id' | 'updatedAt'>) => Promise<void>;
    updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
    deleteNote: (id: string) => Promise<void>;
    clearPenaltyReport: () => void;
    bonusQuestProposal: Quest | null;
    acceptBonusQuest: () => Promise<void>;
    rejectBonusQuest: () => Promise<void>;
    newBadge: { image: string; title: string; level: number } | null;
    clearNewBadge: () => void;
}


const GameContext = createContext<GameContextType | undefined>(undefined);

const calculateNextLevelXp = (level: number) => {
    return Math.floor(LEVEL_CALC_CONSTANT * Math.pow(level, LEVEL_EXPONENT));
};

export const GameProvider = ({ children }: PropsWithChildren) => {
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);
    const [player, setPlayer] = useState<PlayerStats>({
        level: 1, xp: 0, xpToNextLevel: 100, gold: 0,
        attributes: INITIAL_STATS, title: 'The Awakened', class: 'NONE', username: 'Player'
    });
    const [quests, setQuests] = useState<Quest[]>([]);
    const [inventory, setInventory] = useState<RewardItem[]>([]);
    const [playerBag, setPlayerBag] = useState<PurchasedItem[]>([]);
    const [signals, setSignals] = useState<SystemSignal[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [penaltyReport, setPenaltyReport] = useState<{ quests: Quest[], split: { xp: number, gold: number } } | null>(null);
    const [bonusQuestProposal, setBonusQuestProposal] = useState<Quest | null>(null);
    const [newBadge, setNewBadge] = useState<{ image: string; title: string; level: number } | null>(null);
    
    // Separate Google Token State to persist across Supabase session refreshes
    const [googleToken, setGoogleToken] = useState<string | null>(localStorage.getItem('google_access_token'));
    
    const isInitialized = useRef(false);


    // --- Auth & Data Fetching ---
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) {
                fetchGameData(session.user.id);
            } else {
                setLoading(false);
                isInitialized.current = true;
            }
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            setSession(session);

            // Persist Google Token if present in the new session (signin)
            if (session?.provider_token) {
                setGoogleToken(session.provider_token);
                localStorage.setItem('google_access_token', session.provider_token);
            }
            // If session exists but no provider_token (e.g. TOKEN_REFRESHED), keep existing googleToken
            // If signed out, clear it
            if (event === 'SIGNED_OUT') {
                setGoogleToken(null);
                localStorage.removeItem('google_access_token');
            }

            if (session) {
                if (!isInitialized.current || (player.username === 'Player' && event === 'SIGNED_IN')) {
                    fetchGameData(session.user.id);
                }
            } else {
                setLoading(false);
                isInitialized.current = true;
            }
        });


        return () => subscription.unsubscribe();
    }, []);

    const processOverdueQuests = async (currentQuests: Quest[], currentPlayer: PlayerStats, userId: string) => {
        const now = new Date();
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const overdue = currentQuests.filter(q => {
            if (q.status !== 'PENDING' || !q.dueDate) return false;
            const due = new Date(q.dueDate);
            // Check if strictly before today (meaning it was due yesterday or earlier)
            return due < today;
        });

        if (overdue.length === 0) return;

        let penaltyXP = 0;
        let penaltyGold = 0;
        const failedAt = now.toISOString();

        overdue.forEach(q => {
            const rankData = RANK_REWARDS[q.rank];
            penaltyXP += Math.floor(rankData.xp * 0.3);
            penaltyGold += Math.floor(rankData.gold * 0.3);
        });

        const newXP = Math.max(0, currentPlayer.xp - penaltyXP);
        const newGold = Math.max(0, currentPlayer.gold - penaltyGold);

        // 1. Update Local State
        const updatedQuests = currentQuests.map(q =>
            overdue.find(o => o.id === q.id)
                ? { ...q, status: 'FAILED' as const, completedAt: failedAt }
                : q
        );

        setQuests(updatedQuests);
        setPlayer(prev => ({ ...prev, xp: newXP, gold: newGold }));
        setPenaltyReport({ quests: overdue, split: { xp: penaltyXP, gold: penaltyGold } });

        // 2. Update DB
        // Batch update quests
        const updates = overdue.map(q => ({
            id: q.id,
            status: 'FAILED',
            completed_at: failedAt
        }));

        for (const update of updates) {
            await supabase.from('quests').update(update).eq('id', update.id);
        }

        // Update Profile
        await supabase.from('profiles').update({
            xp: newXP,
            gold: newGold
        }).eq('id', userId);
    };

    const fetchGameData = async (userId: string) => {
        if (!isInitialized.current) setLoading(true);

        try {
            // 1. Fetch Profile
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            let loadedPlayer = player;

            if (profileError && profileError.code === 'PGRST116') {
                // ... (creation logic same as before)
                const newProfile = {
                    id: userId,
                    username: session?.user?.email?.split('@')[0] || 'Player',
                    level: 1,
                    xp: 0,
                    gold: 0,
                    attributes: INITIAL_STATS,
                    badges: []
                };
                await supabase.from('profiles').insert([newProfile]);
                loadedPlayer = {
                    username: newProfile.username as string,
                    level: newProfile.level,
                    xp: newProfile.xp,
                    xpToNextLevel: calculateNextLevelXp(newProfile.level),
                    gold: newProfile.gold,
                    attributes: newProfile.attributes as unknown as Record<StatType, number>,
                    title: 'The Awakened',
                    class: 'NONE',
                    badges: []
                };
                setPlayer(loadedPlayer);
            } else if (profile) {
                loadedPlayer = {
                    username: profile.username,
                    level: profile.level,
                    xp: profile.xp,
                    xpToNextLevel: calculateNextLevelXp(profile.level),
                    gold: profile.gold,
                    attributes: profile.attributes as unknown as Record<StatType, number>,
                    title: profile.title,
                    class: (profile.player_class as PlayerClass) || 'NONE',
                    details: {
                        age: profile.age,
                        height: profile.height,
                        weight: profile.weight,
                        occupation: profile.occupation,
                        story: profile.story,
                        strength: profile.strength,
                        weakness: profile.weakness,
                        mainGoal: profile.main_goal
                    },
                    badges: profile.badges || [],
                    lastBonusDate: profile.last_bonus_date
                };
                // Don't set yet, wait for overdue/bonus checks
            }

            // 2. Fetch Quests
            const { data: questsData } = await supabase
                .from('quests')
                .select('*')
                .eq('user_id', userId)
                .order('due_date', { ascending: false });

            let loadedQuests: Quest[] = [];

            if (questsData) {
                loadedQuests = questsData.map(q => ({
                    id: q.id,
                    title: q.title,
                    description: q.description,
                    rank: q.rank,
                    status: q.status,
                    dueDate: q.due_date,
                    completedAt: q.completed_at,
                    type: q.type || 'DAILY',
                    rewards: {
                        xp: 0,
                        gold: 0,
                        attributes: (q.attribute_rewards as any) || []
                    },
                    source: (q as any).source || 'SYSTEM',
                    externalId: (q as any).external_id,
                    priority: q.priority || 'MEDIUM',
                    recurrenceConfig: (q.recurrence_config as RecurrenceConfig) || undefined,
                    subtasks: (q.subtasks as any) || []
                }));
                setQuests(loadedQuests);
            }

            // ... (fetch inventory, bag, notes same as before)
            const { data: invData } = await supabase.from('inventory').select('*').eq('user_id', userId);
            if (invData) {
                setInventory(invData.map(i => ({
                    id: i.id,
                    name: i.item_name || i.name,
                    cost: i.cost,
                    type: i.type,
                    description: i.description || 'No description'
                })));
            }

            const { data: bagData } = await supabase.from('purchased_items').select('*').eq('user_id', userId).order('purchased_at', { ascending: false });
            if (bagData) {
                setPlayerBag(bagData);
            }

            const { data: notesData } = await supabase.from('notes').select('*').eq('user_id', userId).order('updated_at', { ascending: false });
            if (notesData) {
                setNotes(notesData.map(n => ({
                    id: n.id,
                    title: n.title,
                    content: n.content,
                    color: n.color,
                    isPinned: n.is_pinned,
                    updatedAt: n.updated_at
                })));
            }

            // CHECK FOR PENALTIES
            if (loadedQuests.length > 0) {
                await processOverdueQuests(loadedQuests, loadedPlayer, userId);
            }

            // CHECK FOR BONUS QUEST
            const today = new Date().toDateString();
            const lastBonus = loadedPlayer.lastBonusDate ? new Date(loadedPlayer.lastBonusDate).toDateString() : null;

            console.log("Checking Bonus Quest:", { today, lastBonus });

            if (lastBonus !== today) {
                // Double check if a BONUS quest already exists for today (in case profile update failed)
                const existingBonus = loadedQuests.find(q =>
                    q.type === 'BONUS' &&
                    q.dueDate &&
                    new Date(q.dueDate).toDateString() === today
                );

                if (existingBonus) {
                    console.log("Bonus Quest already exists for today:", existingBonus);
                    // Self-healing: Update profile and local ref to say we saw it
                    const now = new Date().toISOString();
                    if (loadedPlayer) loadedPlayer.lastBonusDate = now;
                    await supabase.from('profiles').update({ last_bonus_date: now }).eq('id', userId);
                } else {
                    console.log("Generating New Bonus Quest...");
                    // Generate New Bonus Quest
                    const failures = loadedQuests
                        .filter(q => q.status === 'FAILED')
                        .slice(0, 3)
                        .map(q => q.title);

                    const generated = await generateBonusQuest(loadedPlayer, failures);
                    console.log("Generated Quest Result:", generated);

                    if (generated) {
                        const bonusQuest: Quest = {
                            id: nanoid(),
                            ...generated,
                            type: 'BONUS',
                            status: 'PENDING',
                            dueDate: new Date().toISOString(),
                            priority: 'CRITICAL',
                            source: 'SYSTEM',
                            subtasks: []
                        };
                        setBonusQuestProposal(bonusQuest);
                    }
                }
            } else {
                console.log("Bonus Quest already handled for today.");
            }

            // 3. Final State Update (Atomic)
            setPlayer(loadedPlayer);
            setLoading(false);
            isInitialized.current = true;
        } catch (e) {
            console.error("Error fetching game data:", e);
        }
    };


    const syncProfile = async (newPlayerState: PlayerStats) => {
        if (!session) return;
        try {
            await supabase.from('profiles').update({
                level: newPlayerState.level,
                xp: newPlayerState.xp,
                gold: newPlayerState.gold,
                attributes: newPlayerState.attributes,
                badges: newPlayerState.badges || []
            }).eq('id', session.user.id);
        } catch (e) { console.error("Exception syncing profile:", e); }
    };

    const updateProfile = async (details: Partial<PlayerDetails>, playerClass?: PlayerClass, stats?: Record<StatType, number>) => {
        if (!session) return;

        const updates: any = {};
        if (details.age) updates.age = details.age;
        if (details.height) updates.height = details.height;
        if (details.weight) updates.weight = details.weight;
        if (details.occupation) updates.occupation = details.occupation;
        if (details.story) updates.story = details.story;
        if (details.strength) updates.strength = details.strength;
        if (details.weakness) updates.weakness = details.weakness;
        if (details.mainGoal) updates.main_goal = details.mainGoal;
        if (playerClass) updates.player_class = playerClass;
        if (stats) updates.attributes = stats;

        setPlayer(prev => ({
            ...prev,
            class: playerClass || prev.class,
            attributes: stats || prev.attributes,
            details: { ...prev.details, ...details } as PlayerDetails
        }));

        await supabase.from('profiles').update(updates).eq('id', session.user.id);
    };

    const syncSystem = async () => {
        if (!googleToken) return;
        const token = googleToken;


        const gmailSignal = await fetchGmailSignals(token);
        if (gmailSignal) setSignals([gmailSignal]);

        const [events, tasks] = await Promise.all([
            fetchCalendarEvents(token, true),
            fetchGoogleTasks(token)
        ]);

        const existingExternalIds = new Set(quests.filter(q => q.externalId).map(q => q.externalId));

        const newQuests: Quest[] = [];

        const convertToQuest = (item: any, type: 'CALENDAR' | 'TASK'): Quest => {
            const rank = type === 'CALENDAR' ? 'C' : 'E';
            return {
                id: nanoid(),
                title: item.title,
                description: item.description,
                rank: rank,
                status: 'PENDING',
                type: 'DAILY',
                dueDate: item.date,
                rewards: {
                    xp: 0, gold: 0,
                    attributes: [{ stat: 'Discipline', value: 1 }]
                },
                source: type,
                externalId: item.id,
                priority: 'MEDIUM',
                subtasks: []
            };
        };

        events.forEach(e => {
            if (!existingExternalIds.has(e.id)) newQuests.push(convertToQuest(e, 'CALENDAR'));
        });

        tasks.forEach(t => {
            if (!existingExternalIds.has(t.id)) newQuests.push(convertToQuest(t, 'TASK'));
        });

        if (newQuests.length > 0) {
            setQuests(prev => [...newQuests, ...prev]);
            newQuests.forEach(q => addQuest(q, false));
        }
    };

    const addQuest = async (quest: Quest, syncToGoogle = true) => {
        if (!session) return;


        // --- Recurrence & Generation Logic ---
        const isRecurring = quest.recurrenceConfig && quest.recurrenceConfig.frequency !== 'NONE';
        const generatedQuests: Quest[] = [];
        const googlePayloads: { title: string; notes: string; dueDate: string }[] = [];

        if (isRecurring) {
            // Helper to get date string YYYY-MM-DD for comparison
            const toDateStr = (d: Date) => d.toISOString().split('T')[0];

            // Determine loop limits
            const start = new Date(quest.dueDate || new Date());
            start.setHours(0, 0, 0, 0); // Strip time

            // Max 20 days safety limit
            const absoluteLimit = new Date();
            absoluteLimit.setDate(absoluteLimit.getDate() + 20);
            absoluteLimit.setHours(23, 59, 59, 999);

            const userEndDate = quest.recurrenceConfig?.endDate ? new Date(quest.recurrenceConfig.endDate) : absoluteLimit;
            userEndDate.setHours(23, 59, 59, 999); // Ensure end of day is included

            const finalEndDate = userEndDate < absoluteLimit ? userEndDate : absoluteLimit;

            const current = new Date(start);

            // Loop Day by Day
            while (current <= finalEndDate) {
                let shouldCreate = false;
                let thisTaskDueDate = new Date(current);

                if (quest.recurrenceConfig?.frequency === 'DAILY') {
                    shouldCreate = true;
                } else if (quest.recurrenceConfig?.frequency === 'WEEKLY') {
                    const day = current.getDay();
                    if (quest.recurrenceConfig.weekDays?.includes(day)) {
                        shouldCreate = true;
                        if (quest.recurrenceConfig.isWeekLong) {
                            // If week long, set due date to next Sunday
                            const daysUntilSunday = (7 - day) % 7;
                            thisTaskDueDate.setDate(thisTaskDueDate.getDate() + daysUntilSunday);
                            thisTaskDueDate.setHours(23, 59, 0, 0);
                        }
                    }
                }

                if (shouldCreate) {
                    const isoDue = thisTaskDueDate.toISOString();

                    // If Google Sync is enabled and we have a token, prepare payload
                    if (syncToGoogle && googleToken) {
                        googlePayloads.push({

                            title: quest.title,
                            notes: quest.description,
                            dueDate: isoDue
                        });
                    }

                    generatedQuests.push({
                        ...quest,
                        id: nanoid(),
                        dueDate: isoDue,
                        status: 'PENDING',
                        recurrenceConfig: undefined
                    });
                }

                current.setDate(current.getDate() + 1);
            }

            if (generatedQuests.length > 0) {
                let googleIds: (string | null)[] = [];
                if (googlePayloads.length > 0 && googleToken) {
                    googleIds = await batchCreateGoogleTasks(googleToken, googlePayloads);
                }


                // Batch Save
                const dbInserts = generatedQuests.map((q, idx) => ({
                    id: q.id,
                    user_id: session.user.id,
                    title: q.title,
                    description: q.description,
                    rank: q.rank,
                    status: q.status,
                    attribute_rewards: q.rewards.attributes,
                    due_date: q.dueDate,
                    type: q.type,
                    source: q.source || 'SYSTEM',
                    external_id: googleIds[idx] || undefined,
                    priority: q.priority,
                    subtasks: q.subtasks
                }));

                const questsWithExt = generatedQuests.map((q, i) => ({
                    ...q,
                    externalId: googleIds[i] || undefined
                }));

                setQuests(prev => [...questsWithExt, ...prev]);
                await supabase.from('quests').upsert(dbInserts, { onConflict: 'id' });
                return;
            }
        }

        // --- Standard Single Quest Creation ---
        let externalId = quest.externalId;

        if (syncToGoogle && quest.source === 'SYSTEM' && googleToken) {
            const gTaskId = await createGoogleTask(
                googleToken,

                quest.title,
                quest.description,
                quest.dueDate // Pass due date now
            );
            if (gTaskId) externalId = gTaskId;
        }

        const finalQuest = { ...quest, externalId };

        setQuests(prev => {
            if (prev.find(q => q.id === quest.id)) return prev;
            return [finalQuest, ...prev]
        });

        await supabase.from('quests').upsert([{
            id: finalQuest.id,
            user_id: session.user.id,
            title: finalQuest.title,
            description: finalQuest.description,
            rank: finalQuest.rank,
            status: finalQuest.status,
            attribute_rewards: finalQuest.rewards.attributes,
            due_date: finalQuest.dueDate,
            type: finalQuest.type,
            source: finalQuest.source || 'SYSTEM',
            external_id: externalId,
            priority: finalQuest.priority,
            recurrence_config: finalQuest.recurrenceConfig, // Save config if single
            subtasks: finalQuest.subtasks
        }], { onConflict: 'id' });
    };

    const editQuest = async (id: string, updates: Partial<Quest>) => {
        if (!session) return;
        const quest = quests.find(q => q.id === id);
        if (!quest) return;

        setQuests(prev => prev.map(q => q.id === id ? { ...q, ...updates } : q));

        await supabase.from('quests').update({
            title: updates.title,
            description: updates.description,
            due_date: updates.dueDate,
            priority: updates.priority,
            recurrence_config: updates.recurrenceConfig
        }).eq('id', id);

        if ((quest.source === 'TASK' || quest.source === 'SYSTEM') && quest.externalId && googleToken) {
            await updateGoogleTask(googleToken, quest.externalId, {
                title: updates.title,

                notes: updates.description
            });
        }
    };

    const deleteQuest = async (id: string) => {
        if (!session) return;
        const quest = quests.find(q => q.id === id);

        setQuests(prev => prev.filter(q => q.id !== id));
        await supabase.from('quests').delete().eq('id', id);

        if ((quest.source === 'TASK' || quest.source === 'SYSTEM') && quest?.externalId && googleToken) {
            await deleteGoogleTask(googleToken, quest.externalId);
        }

    };


    const completeQuest = async (id: string) => {
        const quest = quests.find(q => q.id === id);
        if (!quest || quest.status !== 'PENDING' || !session) return;

        // 1. Sync Completion
        if ((quest.source === 'TASK' || quest.source === 'SYSTEM') && quest.externalId && googleToken) {
            await completeGoogleTask(googleToken, quest.externalId);
        }


        // 2. Stats Update
        const rankData = RANK_REWARDS[quest.rank];

        // HARD MODE: Diminishing Returns
        // If high level, trivial tasks yield less XP
        let earnedXp = rankData.xp;
        if (player.level > 5 && (quest.rank === 'E' || quest.rank === 'D')) {
            earnedXp = Math.floor(earnedXp * 0.5);
        }

        let currentXp = player.xp + earnedXp;
        let currentLevel = player.level;
        let xpNeeded = player.xpToNextLevel;

        while (currentXp >= xpNeeded) {
            currentXp -= xpNeeded;
            currentLevel++;
            xpNeeded = calculateNextLevelXp(currentLevel);
        }

        const newAttributes = { ...player.attributes };
        quest.rewards.attributes.forEach(buff => newAttributes[buff.stat] += buff.value);

        const newPlayerState: PlayerStats = {
            ...player,
            level: currentLevel,
            xp: currentXp,
            xpToNextLevel: xpNeeded,
            gold: player.gold + rankData.gold,
            attributes: newAttributes
        };

        const completedAt = new Date().toISOString();

        // --- BADGE LOGIC ---
        let badgeAwarded = null;
        const currentBadges = player.badges || [];
        const possibleBadge = BADGE_THRESHOLDS.find(b => b.level === currentLevel);

        if (possibleBadge && !currentBadges.includes(possibleBadge.id)) {
            newPlayerState.badges = [...currentBadges, possibleBadge.id];
            badgeAwarded = { image: possibleBadge.image, title: possibleBadge.title, level: possibleBadge.level };
        }

        setPlayer(newPlayerState);
        if (badgeAwarded) setNewBadge(badgeAwarded);

        // Mark Current as Completed
        setQuests(prev => prev.map(q => q.id === id ? { ...q, status: 'COMPLETED', completedAt } : q));
        await supabase.from('quests').update({ status: 'COMPLETED', completed_at: completedAt }).eq('id', id);
        await syncProfile(newPlayerState);
    };

    const failQuest = async (id: string) => {
        if (!session) return;
        const completedAt = new Date().toISOString();
        setQuests(prev => prev.map(q => q.id === id ? { ...q, status: 'FAILED', completedAt } : q));
        await supabase.from('quests').update({ status: 'FAILED', completed_at: completedAt }).eq('id', id);
    };

    const acceptBonusQuest = async () => {
        if (!bonusQuestProposal || !session) return;

        await addQuest(bonusQuestProposal, false);
        setBonusQuestProposal(null);

        const now = new Date().toISOString();
        setPlayer(prev => ({ ...prev, lastBonusDate: now }));
        await supabase.from('profiles').update({ last_bonus_date: now }).eq('id', session.user.id);
    };

    const rejectBonusQuest = async () => {
        if (!session) return;
        setBonusQuestProposal(null);

        const now = new Date().toISOString();
        setPlayer(prev => ({ ...prev, lastBonusDate: now }));
        await supabase.from('profiles').update({ last_bonus_date: now }).eq('id', session.user.id);
    };

    const toggleSubtask = async (questId: string, subtaskId: string) => {
        const quest = quests.find(q => q.id === questId);
        if (!quest || !session) return;

        const newSubtasks = quest.subtasks.map(s =>
            s.id === subtaskId ? { ...s, completed: !s.completed } : s
        );

        setQuests(prev => prev.map(q => q.id === questId ? { ...q, subtasks: newSubtasks } : q));
        await supabase.from('quests').update({ subtasks: newSubtasks }).eq('id', questId);
    };

    const buyItem = async (item: RewardItem): Promise<boolean> => {
        const multiplier = 1 + (player.level * 0.1);
        const adjustedCost = Math.floor(item.cost * multiplier);

        if (player.gold >= adjustedCost) {
            const newPlayerState = { ...player, gold: player.gold - adjustedCost };
            setPlayer(newPlayerState);
            await syncProfile(newPlayerState);

            const { data, error } = await supabase.from('purchased_items').insert([{
                user_id: session?.user.id,
                item_name: item.name,
                cost: adjustedCost,
                status: 'AVAILABLE'
            }]).select().single();

            if (!error && data) {
                setPlayerBag(prev => [data, ...prev]);
            }
            return true;
        }
        return false;
    };

    const redeemItem = async (itemId: string) => {
        if (!session) return;
        const now = new Date().toISOString();
        setPlayerBag(prev => prev.map(item => item.id === itemId ? { ...item, status: 'USED', used_at: now } : item));
        await supabase.from('purchased_items').update({ status: 'USED', used_at: now }).eq('id', itemId);
    };

    const addItemToShop = async (item: RewardItem) => {
        if (!session) return;
        setInventory(prev => [...prev, item]);
        await supabase.from('inventory').insert([{
            id: item.id,
            user_id: session.user.id,
            item_name: item.name,
            cost: item.cost,
            description: item.description,
            type: item.type
        }]);
    };

    const removeItemFromShop = async (itemId: string) => {
        if (!session) return;
        setInventory(prev => prev.filter(i => i.id !== itemId));
        await supabase.from('inventory').delete().eq('id', itemId);
    };

    const addNote = async (noteData: Omit<Note, 'id' | 'updatedAt'>) => {
        if (!session) return;
        const note: Note = { id: nanoid(), updatedAt: new Date().toISOString(), ...noteData };
        setNotes(prev => [note, ...prev]);
        await supabase.from('notes').insert([{
            id: note.id, user_id: session.user.id, title: note.title, content: note.content, color: note.color, is_pinned: note.isPinned, updated_at: note.updatedAt
        }]);
    };

    const updateNote = async (id: string, updates: Partial<Note>) => {
        if (!session) return;
        const updatedAt = new Date().toISOString();
        setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates, updatedAt } : n));
        await supabase.from('notes').update({ ...updates, updated_at: updatedAt }).eq('id', id);
    };

    const deleteNote = async (id: string) => {
        if (!session) return;
        setNotes(prev => prev.filter(n => n.id !== id));
        await supabase.from('notes').delete().eq('id', id);
    };

    const clearPenaltyReport = () => {
        setPenaltyReport(null);
    };

    const clearNewBadge = () => {
        setNewBadge(null);
    };

    return (
        <GameContext.Provider value={{
            player, quests, inventory, playerBag, session, loading, signals, notes, penaltyReport,
            addQuest, editQuest, deleteQuest, completeQuest, failQuest, buyItem, redeemItem, addItemToShop, removeItemFromShop, syncSystem, updateProfile, toggleSubtask,
            addNote, updateNote, deleteNote, clearPenaltyReport, bonusQuestProposal, acceptBonusQuest, rejectBonusQuest,
            newBadge, clearNewBadge, googleToken
        }}>



            {children}
        </GameContext.Provider>
    );
};

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) throw new Error("useGame must be used within GameProvider");
    return context;
};
