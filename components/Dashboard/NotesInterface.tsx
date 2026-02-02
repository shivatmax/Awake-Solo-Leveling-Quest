import React, { useState } from 'react';
import { useGame } from '../../context/GameContext';
import { Note } from '../../types';
import { GlassCard } from '../UI/GlassCard';
import { Plus, X, Pin, Palette, Trash2, Search, Save, RotateCcw } from 'lucide-react';
import { playSystemSound } from '../../services/soundService';

const COLORS: Note['color'][] = ['DEFAULT', 'BLUE', 'YELLOW', 'RED', 'GREEN'];

const getColorClass = (color: Note['color']) => {
    switch(color) {
        case 'BLUE': return 'bg-blue-900/20 border-blue-500/30 text-blue-100 hover:border-blue-400';
        case 'YELLOW': return 'bg-yellow-900/20 border-yellow-500/30 text-yellow-100 hover:border-yellow-400';
        case 'RED': return 'bg-red-900/20 border-red-500/30 text-red-100 hover:border-red-400';
        case 'GREEN': return 'bg-green-900/20 border-green-500/30 text-green-100 hover:border-green-400';
        default: return 'bg-black/40 border-gray-700 text-gray-200 hover:border-gray-500';
    }
};

const getColorCircle = (color: Note['color']) => {
    switch(color) {
        case 'BLUE': return 'bg-blue-500';
        case 'YELLOW': return 'bg-yellow-500';
        case 'RED': return 'bg-red-500';
        case 'GREEN': return 'bg-green-500';
        default: return 'bg-gray-600';
    }
}

export const NotesInterface = () => {
    const { notes, addNote, updateNote, deleteNote } = useGame();
    
    // Create Mode
    const [isCreating, setIsCreating] = useState(false);
    const [newNote, setNewNote] = useState({ title: '', content: '', color: 'DEFAULT' as Note['color'] });

    // Edit Mode
    const [editTarget, setEditTarget] = useState<Note | null>(null);
    const [editForm, setEditForm] = useState<{ title: string, content: string, color: Note['color'] } | null>(null);
    
    // Search
    const [searchQuery, setSearchQuery] = useState('');

    const handleCreate = async () => {
        if (!newNote.title.trim() && !newNote.content.trim()) {
            setIsCreating(false);
            return;
        }
        playSystemSound('SUCCESS');
        await addNote({
            title: newNote.title,
            content: newNote.content,
            color: newNote.color,
            isPinned: false
        });
        setNewNote({ title: '', content: '', color: 'DEFAULT' });
        setIsCreating(false);
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        playSystemSound('CONSUME');
        deleteNote(id);
        if (editTarget?.id === id) closeEdit();
    };

    const handlePin = (e: React.MouseEvent, note: Note) => {
        e.stopPropagation();
        playSystemSound('CLICK');
        updateNote(note.id, { isPinned: !note.isPinned });
    };

    const openEdit = (note: Note) => {
        playSystemSound('CLICK');
        setEditTarget(note);
        setEditForm({ title: note.title, content: note.content, color: note.color });
    };

    const saveEdit = async () => {
        if (editTarget && editForm) {
            playSystemSound('SUCCESS');
            await updateNote(editTarget.id, { 
                title: editForm.title, 
                content: editForm.content,
                color: editForm.color
            });
            setEditTarget(null);
            setEditForm(null);
        }
    };

    const closeEdit = () => {
        playSystemSound('CLICK');
        setEditTarget(null);
        setEditForm(null);
    };

    const filteredNotes = notes
        .filter(n => 
            n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
            n.content.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .sort((a, b) => {
            if (a.isPinned && !b.isPinned) return -1;
            if (!a.isPinned && b.isPinned) return 1;
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
        });

    return (
        <div className="h-full flex flex-col gap-6 relative">
            
            {/* Header Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-2">
                <div className="w-full sm:w-auto flex-1 max-w-md relative">
                    <Search className="absolute left-3 top-2.5 text-gray-500" size={16} />
                    <input 
                        type="text"
                        placeholder="Search archives..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-black/40 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:border-blue-500 outline-none placeholder-gray-600 transition-colors"
                    />
                </div>

                {!isCreating && (
                    <button 
                        onClick={() => { playSystemSound('CLICK'); setIsCreating(true); }}
                        className="w-full sm:w-auto px-6 py-2 bg-blue-600/20 hover:bg-blue-600/40 text-blue-200 border border-blue-500/30 rounded-lg flex items-center justify-center gap-2 transition-all font-mono text-sm active:scale-95"
                    >
                        <Plus size={16} /> NEW ENTRY
                    </button>
                )}
            </div>

            {/* Creation Area */}
            {isCreating && (
                 <div className="w-full max-w-2xl mx-auto bg-black/80 border border-blue-500/50 rounded-lg p-4 shadow-[0_0_20px_rgba(0,168,255,0.1)] animate-in fade-in zoom-in-95 duration-200 mb-6">
                    <input 
                        value={newNote.title}
                        onChange={e => setNewNote({...newNote, title: e.target.value})}
                        placeholder="Title"
                        className="w-full bg-transparent border-none outline-none text-white font-bold mb-2 placeholder-gray-600"
                        autoFocus
                    />
                    <textarea 
                        value={newNote.content}
                        onChange={e => setNewNote({...newNote, content: e.target.value})}
                        placeholder="System Note Content..."
                        className="w-full bg-transparent border-none outline-none text-gray-300 text-sm resize-none h-24 placeholder-gray-600 custom-scrollbar"
                    />
                    <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-800">
                        <div className="flex gap-2">
                            {COLORS.map(c => (
                                <button 
                                    key={c}
                                    onClick={() => { playSystemSound('HOVER'); setNewNote({...newNote, color: c}); }}
                                    className={`w-6 h-6 rounded-full border-2 transition-transform ${getColorCircle(c)} ${newNote.color === c ? 'border-white scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                                />
                            ))}
                        </div>
                        <div className="flex gap-2">
                             <button 
                                onClick={() => { playSystemSound('CLICK'); setIsCreating(false); }}
                                className="px-4 py-1.5 bg-transparent hover:bg-white/10 text-gray-400 hover:text-white text-sm rounded transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleCreate}
                                className="px-6 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded transition-colors font-bold flex items-center gap-2"
                            >
                                <Save size={14} /> Save
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Masonry Grid */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-1">
                <div className="columns-1 md:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
                    {filteredNotes.map(note => (
                        <div 
                            key={note.id}
                            onClick={() => openEdit(note)}
                            className={`
                                break-inside-avoid rounded-lg p-4 border transition-all cursor-pointer hover:shadow-[0_0_15px_rgba(0,0,0,0.5)] hover:scale-[1.01] group relative flex flex-col gap-2
                                ${getColorClass(note.color)}
                            `}
                        >
                            {note.isPinned && <Pin size={14} className="absolute top-2 right-2 text-white rotate-45" />}
                            
                            {note.title && <h3 className="font-bold text-sm leading-tight break-words pr-6">{note.title}</h3>}
                            
                            <p className="text-sm whitespace-pre-wrap opacity-90 line-clamp-[8] break-words font-mono text-[13px]">
                                {note.content}
                            </p>
                            
                            <div className="mt-2 pt-2 border-t border-white/5 flex justify-between items-end">
                                <div className="text-[10px] text-white/40 font-mono">
                                    {new Date(note.updatedAt).toLocaleDateString()}
                                </div>
                                
                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                     <button 
                                        onClick={(e) => handlePin(e, note)} 
                                        className={`p-1.5 rounded hover:bg-black/20 ${note.isPinned ? 'text-blue-300' : 'text-white/50'}`}
                                    >
                                        <Pin size={14} />
                                    </button>
                                    <button 
                                        onClick={(e) => handleDelete(e, note.id)}
                                        className="p-1.5 rounded hover:bg-black/20 text-white/50 hover:text-red-400"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredNotes.length === 0 && !isCreating && (
                     <div className="h-64 flex flex-col items-center justify-center text-gray-600 gap-4">
                        <div className="p-4 rounded-full border border-dashed border-gray-800 bg-gray-900/20">
                             <Palette size={32} className="opacity-50" />
                        </div>
                        <span className="font-mono text-sm tracking-widest opacity-70">
                            {searchQuery ? "NO MATCHES FOUND" : "ARCHIVES EMPTY"}
                        </span>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editTarget && editForm && (
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200" onClick={closeEdit}>
                    <div 
                        className={`
                            w-full max-w-2xl rounded-lg p-6 shadow-2xl border flex flex-col gap-4 max-h-[80vh]
                            ${getColorClass(editForm.color).replace('hover:border-blue-400', '').replace('hover:border-yellow-400', '').replace('hover:border-red-400', '').replace('hover:border-green-400', '')}
                            bg-[#0a0a12]
                        `}
                        onClick={e => e.stopPropagation()}
                    >
                         <div className="flex justify-between items-start">
                             <input 
                                value={editForm.title}
                                onChange={e => setEditForm({...editForm, title: e.target.value})}
                                placeholder="Title"
                                className="bg-transparent border-none outline-none text-white font-bold text-xl placeholder-white/20 w-full"
                            />
                            <button onClick={closeEdit} className="text-white/30 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                         </div>

                        <textarea 
                            value={editForm.content}
                            onChange={e => setEditForm({...editForm, content: e.target.value})}
                            placeholder="Start writing..."
                            className="w-full bg-transparent border-none outline-none text-white/90 text-sm resize-none flex-1 min-h-[300px] placeholder-white/20 custom-scrollbar font-mono leading-relaxed"
                        />

                        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-4 border-t border-white/10">
                            <div className="flex gap-3">
                                {COLORS.map(c => (
                                    <button 
                                        key={c}
                                        onClick={() => { playSystemSound('HOVER'); setEditForm({...editForm, color: c}); }}
                                        className={`w-6 h-6 rounded-full border-2 transition-transform ${getColorCircle(c)} ${editForm.color === c ? 'border-white scale-110' : 'border-transparent opacity-50 hover:opacity-100'}`}
                                    />
                                ))}
                            </div>
                            
                            <div className="flex gap-3 w-full sm:w-auto">
                                <button 
                                    onClick={(e) => handleDelete(e, editTarget.id)}
                                    className="px-4 py-2 hover:bg-red-900/20 text-red-400/70 hover:text-red-400 rounded transition-colors text-xs font-bold border border-transparent hover:border-red-500/30"
                                >
                                    DELETE
                                </button>
                                <button 
                                    onClick={closeEdit}
                                    className="px-4 py-2 hover:bg-white/10 text-gray-400 hover:text-white rounded transition-colors text-xs font-bold"
                                >
                                    CANCEL
                                </button>
                                <button 
                                    onClick={saveEdit}
                                    className="flex-1 sm:flex-none px-6 py-2 bg-white/10 hover:bg-white/20 text-white rounded transition-colors font-bold text-xs border border-white/20 flex items-center justify-center gap-2"
                                >
                                    <Save size={14} /> SAVE CHANGES
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};