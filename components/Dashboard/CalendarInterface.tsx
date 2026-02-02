import React, { useEffect, useState } from 'react';
import { useGame } from '../../context/GameContext';
import { fetchCalendarEvents, createCalendarEvent, updateCalendarEvent, deleteCalendarEvent } from '../../services/googleService';
import { GoogleEvent } from '../../types';
import { Calendar as CalendarIcon, Plus, Clock, MapPin, Trash2, Edit, Save, X, RefreshCw, ChevronLeft, ChevronRight, AlignLeft, Bell, AlertCircle } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';
import { ConfirmModal } from '../UI/ConfirmModal';

export const CalendarInterface = () => {
    const { session } = useGame();
    const [events, setEvents] = useState<GoogleEvent[]>([]);
    const [loading, setLoading] = useState(false);
    
    // Calendar View State
    const [currentDate, setCurrentDate] = useState(new Date());

    // Editor/Detail State
    const [isEditing, setIsEditing] = useState(false);
    const [isReadOnly, setIsReadOnly] = useState(false); 
    const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
    const [form, setForm] = useState({
        summary: '',
        description: '',
        location: '',
        start: '',
        end: '',
        hasReminder: false
    });
    
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

    useEffect(() => {
        loadEvents();
    }, [currentDate]);

    const loadEvents = async () => {
        if (!session?.provider_token) return;
        setLoading(true);
        const data = await fetchCalendarEvents(session.provider_token);
        setEvents(data);
        setLoading(false);
    };

    const handleSync = () => {
        playSystemSound('CLICK');
        loadEvents();
    }

    const prevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const toLocalISO = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const initCreate = (date?: Date) => {
        playSystemSound('CLICK');
        setIsEditing(true);
        setIsReadOnly(false);
        setSelectedEventId(null);
        
        const now = date ? new Date(date) : new Date();
        if (date) {
            now.setHours(9, 0, 0, 0); 
        } else {
            now.setMinutes(0, 0, 0);
            now.setHours(now.getHours() + 1);
        }
        
        const end = new Date(now);
        end.setHours(end.getHours() + 1);

        setForm({
            summary: '',
            description: '',
            location: '',
            start: toLocalISO(now),
            end: toLocalISO(end),
            hasReminder: true
        });
    };

    const initView = (e: GoogleEvent) => {
        playSystemSound('CLICK');
        setIsEditing(true);
        setIsReadOnly(true); 
        setSelectedEventId(e.id);
        
        // Check if reminders exist
        const hasReminders = (e as any).reminders?.useDefault || ((e as any).reminders?.overrides && (e as any).reminders?.overrides.length > 0);

        setForm({
            summary: e.summary,
            description: e.description || '',
            location: e.location || '',
            start: e.start.dateTime ? toLocalISO(new Date(e.start.dateTime)) : '',
            end: e.end.dateTime ? toLocalISO(new Date(e.end.dateTime)) : '',
            hasReminder: !!hasReminders
        });
    };

    const handleSave = async () => {
        // 1. Validation
        if (!session?.provider_token) {
             alert("System Alert: Google Session Token missing. Please reconnect.");
             return;
        }
        if (!form.summary.trim()) {
            alert("Input Error: Event Title is required.");
            return;
        }
        if (!form.start || !form.end) {
            alert("Input Error: Start and End times are required.");
            return;
        }

        setLoading(true);
        playSystemSound('CLICK');

        try {
            // 2. Date Parsing
            const startDate = new Date(form.start);
            const endDate = new Date(form.end);

            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
                throw new Error("Invalid date format detected.");
            }
            
            if (startDate > endDate) {
                alert("Temporal Paradox: Start time cannot be after End time.");
                setLoading(false);
                return;
            }

            // 3. Payload Construction
            const payload = {
                summary: form.summary,
                description: form.description,
                location: form.location,
                start: { dateTime: startDate.toISOString() },
                end: { dateTime: endDate.toISOString() },
                reminders: {
                    useDefault: false,
                    overrides: form.hasReminder ? [{ method: 'popup' as const, minutes: 15 }] : []
                }
            };

            // 4. API Call
            let success = false;
            let resultEvent: GoogleEvent | null = null;

            if (selectedEventId) {
                resultEvent = await updateCalendarEvent(session.provider_token, selectedEventId, payload);
                if (resultEvent) {
                    setEvents(prev => prev.map(e => e.id === selectedEventId ? resultEvent! : e));
                    success = true;
                }
            } else {
                resultEvent = await createCalendarEvent(session.provider_token, payload);
                if (resultEvent) {
                    setEvents(prev => [...prev, resultEvent!]);
                    success = true;
                }
            }

            // 5. Feedback
            if (success) {
                playSystemSound('SUCCESS');
                setIsEditing(false);
            } else {
                playSystemSound('ERROR');
                alert("Sync Failure: Google API rejected the request. Check permissions.");
            }

        } catch (e: any) {
            console.error("Calendar Save Error:", e);
            playSystemSound('ERROR');
            alert(`Critical Error: ${e.message || "Unknown error during save sequence."}`);
        } finally {
            setLoading(false);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget || !session?.provider_token) return;
        playSystemSound('CONSUME');
        const success = await deleteCalendarEvent(session.provider_token, deleteTarget);
        if (success) {
            setEvents(prev => prev.filter(e => e.id !== deleteTarget));
        } else {
            alert("Deletion Failed: Could not remove event from Google Calendar.");
        }
        setDeleteTarget(null);
        setIsEditing(false);
    };

    const renderCalendarGrid = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const firstDayOfMonth = new Date(year, month, 1);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const startingDayOfWeek = firstDayOfMonth.getDay(); 

        const days = [];
        for (let i = 0; i < startingDayOfWeek; i++) {
            days.push(<div key={`empty-${i}`} className="h-24 bg-black/20 border border-gray-800/30"></div>);
        }

        for (let d = 1; d <= daysInMonth; d++) {
            const dateObj = new Date(year, month, d);
            const isToday = dateObj.toDateString() === new Date().toDateString();
            
            const dayEvents = events.filter(e => {
                if(!e.start.dateTime) return false;
                const eDate = new Date(e.start.dateTime);
                return eDate.toDateString() === dateObj.toDateString();
            });

            days.push(
                <div 
                    key={d} 
                    onClick={() => initCreate(dateObj)}
                    className={`h-24 border border-gray-800/50 p-1 relative hover:bg-white/5 transition-colors cursor-pointer group ${isToday ? 'bg-blue-900/20 border-blue-500/50' : ''}`}
                >
                    <span className={`text-xs font-mono font-bold ${isToday ? 'text-blue-400' : 'text-gray-500'}`}>{d}</span>
                    <div className="mt-1 space-y-1 overflow-y-auto max-h-[80%] custom-scrollbar">
                        {dayEvents.map(ev => (
                            <div 
                                key={ev.id}
                                onClick={(e) => { e.stopPropagation(); initView(ev); }}
                                className="text-[10px] bg-blue-600/20 text-blue-200 px-1 py-0.5 rounded truncate border border-blue-500/20 hover:bg-blue-600 hover:text-white"
                                title={ev.summary}
                            >
                                {ev.summary}
                            </div>
                        ))}
                    </div>
                    <div className="absolute bottom-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                         <Plus size={10} className="text-gray-400" />
                    </div>
                </div>
            );
        }
        return days;
    };

    const weekDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

    return (
        <div className="h-full flex flex-col relative">
            {deleteTarget && (
                <ConfirmModal 
                    title="DELETE EVENT"
                    message="Remove this event from the timeline? This action is irreversible."
                    onConfirm={confirmDelete}
                    onCancel={() => setDeleteTarget(null)}
                />
            )}

            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4">
                    <h2 className="text-blue-400 text-lg font-bold font-mono tracking-widest flex items-center gap-2">
                        <CalendarIcon size={20} /> 
                        {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()}
                    </h2>
                    <div className="flex gap-1">
                        <button onClick={prevMonth} className="p-1 bg-black/40 border border-gray-700 rounded hover:text-white text-gray-400"><ChevronLeft size={16}/></button>
                        <button onClick={nextMonth} className="p-1 bg-black/40 border border-gray-700 rounded hover:text-white text-gray-400"><ChevronRight size={16}/></button>
                    </div>
                </div>
                <div className="flex gap-2">
                     <button onClick={handleSync} className="p-2 text-blue-400 hover:text-white transition-colors" title="Sync">
                         <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                     </button>
                     <button 
                        onClick={() => initCreate()}
                        className="flex items-center gap-2 px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded"
                    >
                         <Plus size={14} /> NEW
                     </button>
                 </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                <div className="grid grid-cols-7 mb-1">
                    {weekDays.map(d => (
                        <div key={d} className="text-center text-[10px] text-gray-500 font-mono tracking-widest">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 bg-black/40 border border-gray-800">
                    {renderCalendarGrid()}
                </div>
            </div>

             {isEditing && (
                <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-20 flex flex-col p-4 animate-in fade-in duration-200 border border-blue-500/30 rounded-lg">
                    <div className="flex justify-between items-center mb-4 border-b border-gray-800 pb-2">
                        <h3 className="text-lg font-bold text-white font-mono uppercase truncate pr-4">
                            {isReadOnly ? form.summary : (selectedEventId ? 'EDIT EVENT' : 'NEW EVENT')}
                        </h3>
                        <div className="flex items-center gap-2 shrink-0">
                            {isReadOnly && selectedEventId ? (
                                <>
                                    <button onClick={() => setIsReadOnly(false)} className="p-2 text-blue-400 hover:text-white" title="Edit">
                                        <Edit size={18} />
                                    </button>
                                    <button onClick={() => setDeleteTarget(selectedEventId)} className="p-2 text-red-500 hover:text-red-400" title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                </>
                            ) : (
                                selectedEventId && (
                                    <button onClick={() => setDeleteTarget(selectedEventId)} className="p-2 text-red-500 hover:text-red-400" title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                )
                            )}
                            <button onClick={() => setIsEditing(false)} className="text-gray-500 hover:text-white p-2"><X size={20}/></button>
                        </div>
                    </div>
                    
                    <div className="flex-1 space-y-4 overflow-y-auto custom-scrollbar">
                        <div>
                            <label className="text-[10px] text-blue-400 font-bold uppercase block mb-1">Title</label>
                            {isReadOnly ? (
                                <div className="text-white text-lg font-bold">{form.summary}</div>
                            ) : (
                                <input 
                                    value={form.summary}
                                    onChange={e => setForm({...form, summary: e.target.value})}
                                    className="w-full bg-blue-900/10 border border-blue-500/30 rounded p-2 text-white text-sm focus:border-blue-400 outline-none"
                                    placeholder="Event Title"
                                />
                            )}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-1"><Clock size={10}/> Start</label>
                                {isReadOnly ? (
                                    <div className="text-gray-300 text-sm font-mono">{new Date(form.start).toLocaleString()}</div>
                                ) : (
                                    <input 
                                        type="datetime-local"
                                        value={form.start}
                                        onChange={e => setForm({...form, start: e.target.value})}
                                        className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white text-xs focus:border-blue-400 outline-none"
                                    />
                                )}
                            </div>
                            <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-1"><Clock size={10}/> End</label>
                                {isReadOnly ? (
                                    <div className="text-gray-300 text-sm font-mono">{new Date(form.end).toLocaleString()}</div>
                                ) : (
                                    <input 
                                        type="datetime-local"
                                        value={form.end}
                                        onChange={e => setForm({...form, end: e.target.value})}
                                        className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white text-xs focus:border-blue-400 outline-none"
                                    />
                                )}
                            </div>
                        </div>

                        {/* Reminder Toggle */}
                        <div>
                             <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-1"><Bell size={10}/> Notifications</label>
                             {isReadOnly ? (
                                 <div className={`text-sm ${form.hasReminder ? 'text-blue-300' : 'text-gray-500'}`}>
                                     {form.hasReminder ? 'Reminder Active (15 min)' : 'No Reminders'}
                                 </div>
                             ) : (
                                <div 
                                    onClick={() => setForm({...form, hasReminder: !form.hasReminder})}
                                    className={`
                                        cursor-pointer border rounded p-2 flex items-center gap-2 transition-all
                                        ${form.hasReminder ? 'bg-blue-600/20 border-blue-500/50 text-blue-200' : 'bg-black/40 border-gray-700 text-gray-500'}
                                    `}
                                >
                                    <Bell size={14} />
                                    <span className="text-xs">{form.hasReminder ? 'Reminder: 15 minutes before' : 'No Reminder'}</span>
                                </div>
                             )}
                        </div>

                        {(form.location || !isReadOnly) && (
                            <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-1"><MapPin size={10}/> Location</label>
                                {isReadOnly ? (
                                    <div className="text-gray-300 text-sm">{form.location || 'N/A'}</div>
                                ) : (
                                    <input 
                                        value={form.location}
                                        onChange={e => setForm({...form, location: e.target.value})}
                                        className="w-full bg-black/40 border border-gray-700 rounded p-2 text-white text-sm focus:border-blue-400 outline-none"
                                        placeholder="Add location"
                                    />
                                )}
                            </div>
                        )}

                        {(form.description || !isReadOnly) && (
                             <div>
                                <label className="text-[10px] text-gray-500 uppercase block mb-1 flex items-center gap-1"><AlignLeft size={10}/> Description</label>
                                {isReadOnly ? (
                                    <div className="text-gray-300 text-sm whitespace-pre-wrap p-2 bg-white/5 rounded min-h-[60px]">
                                        {form.description || 'No description provided.'}
                                    </div>
                                ) : (
                                    <textarea 
                                        value={form.description}
                                        onChange={e => setForm({...form, description: e.target.value})}
                                        className="w-full h-32 bg-black/40 border border-gray-700 rounded p-2 text-white text-sm resize-none focus:border-blue-400 outline-none"
                                        placeholder="Add details..."
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    {!isReadOnly && (
                        <div className="pt-4 mt-auto">
                            <button 
                                onClick={handleSave}
                                disabled={loading}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? <RefreshCw className="animate-spin"/> : <Save size={16} />}
                                {selectedEventId ? 'UPDATE TIMELINE' : 'CONFIRM EVENT'}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};