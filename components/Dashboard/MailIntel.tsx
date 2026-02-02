import React, { useEffect, useState } from 'react';
import { GlassCard } from '../UI/GlassCard';
import { Mail, RefreshCw, ExternalLink, ShieldAlert, Star, Filter, Eye, X, Loader2 } from 'lucide-react';
import { useGame } from '../../context/GameContext';
import { fetchRecentEmails, RawEmail, fetchEmailBody } from '../../services/googleService';
import { batchAnalyzeEmails } from '../../services/geminiService';
import { supabase } from '../../lib/supabaseClient';
import { EmailIntel } from '../../types';
import { playSystemSound } from '../../services/soundService';

export const MailIntel = () => {
    const { session } = useGame();
    const [emails, setEmails] = useState<EmailIntel[]>([]);
    const [loading, setLoading] = useState(false);
    const [filterImportant, setFilterImportant] = useState(true);

    // Preview State
    const [previewEmail, setPreviewEmail] = useState<EmailIntel | null>(null);
    const [emailContent, setEmailContent] = useState<string>('');
    const [loadingContent, setLoadingContent] = useState(false);

    useEffect(() => {
        loadFromCache();
    }, []);

    const loadFromCache = async () => {
        if (!session) return;
        
        const d = new Date();
        d.setDate(d.getDate() - 3);

        const { data } = await supabase
            .from('processed_emails')
            .select('*')
            .eq('user_id', session.user.id)
            .gte('received_at', d.toISOString())
            .order('received_at', { ascending: false });

        if (data) {
            setEmails(data.map(e => ({
                id: e.id,
                subject: e.subject,
                sender: e.sender,
                snippet: e.snippet,
                isImportant: e.is_important,
                summary: e.summary,
                receivedAt: e.received_at
            })));
        }
    };

    const handleSync = async () => {
        if (!session?.provider_token) return;
        playSystemSound('CLICK');
        setLoading(true);

        try {
            const rawEmails: RawEmail[] = await fetchRecentEmails(session.provider_token);
            if (rawEmails.length === 0) {
                setLoading(false);
                return;
            }

            const existingIds = new Set(emails.map(e => e.id));
            const newEmails = rawEmails.filter(e => !existingIds.has(e.id));

            if (newEmails.length > 0) {
                const toAnalyze = newEmails.map(e => {
                    const subject = e.headers.find(h => h.name === 'Subject')?.value || 'No Subject';
                    const sender = e.headers.find(h => h.name === 'From')?.value || 'Unknown';
                    return { id: e.id, subject, sender, snippet: e.snippet };
                });

                const chunkSize = 10;
                let results: any[] = [];
                for (let i = 0; i < toAnalyze.length; i += chunkSize) {
                    const chunk = toAnalyze.slice(i, i + chunkSize);
                    const analyzed = await batchAnalyzeEmails(chunk);
                    results = [...results, ...analyzed];
                }

                const dbInserts = results.map(r => {
                    const original = toAnalyze.find(o => o.id === r.id);
                    const raw = newEmails.find(n => n.id === r.id);
                    if (!original || !raw) return null;

                    return {
                        id: r.id,
                        user_id: session.user.id,
                        subject: original.subject,
                        sender: original.sender,
                        snippet: original.snippet,
                        is_important: r.isImportant,
                        summary: r.summary,
                        received_at: new Date(parseInt(raw.internalDate)).toISOString()
                    };
                }).filter(Boolean);

                if (dbInserts.length > 0) {
                    await supabase.from('processed_emails').insert(dbInserts);
                    playSystemSound('SUCCESS');
                }
            }
            await loadFromCache();
        } catch (e) {
            console.error("Intel Sync Failed", e);
            playSystemSound('ERROR');
        } finally {
            setLoading(false);
        }
    };

    const handleViewEmail = async (email: EmailIntel) => {
        if (!session?.provider_token) return;
        playSystemSound('CLICK');
        setPreviewEmail(email);
        setLoadingContent(true);
        setEmailContent('');

        const body = await fetchEmailBody(session.provider_token, email.id);
        setEmailContent(body);
        setLoadingContent(false);
    };

    const closePreview = () => {
        setPreviewEmail(null);
        setEmailContent('');
    };

    const displayedEmails = filterImportant 
        ? emails.filter(e => e.isImportant) 
        : emails;

    return (
        <div className="h-full flex flex-col gap-4 relative">
             {/* Header */}
             <div className="flex justify-between items-center">
                 <h2 className="text-blue-400 text-sm font-mono tracking-widest flex items-center gap-2">
                    <ShieldAlert size={16} /> SIGNAL INTELLIGENCE
                 </h2>
                 <div className="flex gap-2">
                     <button 
                        onClick={() => setFilterImportant(!filterImportant)}
                        className={`p-2 rounded border transition-colors ${filterImportant ? 'bg-yellow-500/20 border-yellow-500 text-yellow-200' : 'bg-transparent border-gray-700 text-gray-500'}`}
                        title="Toggle Filter: Important Only"
                    >
                        <Filter size={16} />
                    </button>
                     <button 
                        onClick={handleSync}
                        disabled={loading}
                        className="p-2 bg-blue-600/20 hover:bg-blue-600/40 border border-blue-500/50 rounded text-blue-300 disabled:opacity-50 transition-all"
                        title="Refresh Intelligence"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    </button>
                 </div>
             </div>

             {/* List */}
             <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                {displayedEmails.length === 0 && (
                    <div className="text-center text-gray-600 py-10 font-mono text-sm border border-dashed border-gray-800 rounded">
                        {loading ? "DECRYPTING SIGNALS..." : "NO INTEL FOUND"}
                    </div>
                )}
                
                {displayedEmails.map(email => (
                    <GlassCard key={email.id} className={`p-3 border-l-2 ${email.isImportant ? 'border-l-yellow-500 bg-yellow-900/5' : 'border-l-gray-700 bg-black/20'} hover:bg-blue-900/10 transition-colors group relative`}>
                         <div className="flex justify-between items-start mb-1">
                             <div className="flex items-center gap-2 max-w-[80%]">
                                 {email.isImportant && <Star size={12} className="text-yellow-500 fill-yellow-500 shrink-0" />}
                                 <h4 className={`text-sm font-bold truncate ${email.isImportant ? 'text-white' : 'text-gray-400'}`}>
                                     {email.subject}
                                 </h4>
                             </div>
                             <span className="text-[10px] text-gray-600 font-mono">
                                 {new Date(email.receivedAt).toLocaleDateString()}
                             </span>
                         </div>
                         
                         <div className="text-xs text-blue-400 mb-2 font-mono truncate">{email.sender}</div>
                         
                         <p className="text-xs text-gray-300 leading-relaxed border-l border-blue-900/50 pl-2 mb-2">
                             {email.summary || email.snippet}
                         </p>

                         {/* Actions */}
                         <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                             <button 
                                onClick={() => handleViewEmail(email)}
                                className="p-1.5 bg-blue-600/20 hover:bg-blue-500 text-blue-200 hover:text-white rounded border border-blue-500/30"
                                title="Quick Preview"
                             >
                                 <Eye size={14} />
                             </button>
                             <a 
                                href={`https://mail.google.com/mail/u/0/#inbox/${email.id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded"
                                title="Open in Gmail"
                             >
                                 <ExternalLink size={14} />
                             </a>
                         </div>
                    </GlassCard>
                ))}
             </div>

             {/* Preview Modal */}
             {previewEmail && (
                 <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-20 flex flex-col animate-in fade-in duration-200 rounded-lg overflow-hidden border border-blue-500/50">
                     <div className="flex justify-between items-center p-4 border-b border-blue-900/50 bg-blue-900/10">
                         <div className="overflow-hidden">
                             <h3 className="text-white font-bold truncate">{previewEmail.subject}</h3>
                             <p className="text-xs text-blue-300 truncate">{previewEmail.sender}</p>
                         </div>
                         <button onClick={closePreview} className="text-gray-500 hover:text-white p-2">
                             <X size={20} />
                         </button>
                     </div>
                     <div className="flex-1 overflow-y-auto p-4 bg-white/5 custom-scrollbar">
                         {loadingContent ? (
                             <div className="flex flex-col items-center justify-center h-full text-blue-400 gap-2">
                                 <Loader2 className="animate-spin" />
                                 <span className="text-xs font-mono tracking-widest">DOWNLOADING DATA PACKET...</span>
                             </div>
                         ) : (
                             <div 
                                className="prose prose-invert prose-sm max-w-none text-gray-300"
                                dangerouslySetInnerHTML={{ __html: emailContent }}
                             />
                         )}
                     </div>
                     <div className="p-3 border-t border-blue-900/50 bg-blue-900/10 flex justify-end">
                        <a 
                            href={`https://mail.google.com/mail/u/0/#inbox/${previewEmail.id}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-xs font-mono text-blue-400 hover:text-white flex items-center gap-2"
                        >
                            OPEN SOURCE TERMINAL (GMAIL) <ExternalLink size={12} />
                        </a>
                     </div>
                 </div>
             )}
        </div>
    );
};