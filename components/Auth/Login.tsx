import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { GlassCard } from '../UI/GlassCard';
import { Loader2, Zap, AlertTriangle } from 'lucide-react';

export const Login = () => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.substring(1));
    const errorDescription = params.get('error_description');
    const error = params.get('error');

    const queryParams = new URLSearchParams(window.location.search);
    const queryError = queryParams.get('error_description') || queryParams.get('error_description');

    if (errorDescription || queryError) {
      setErrorMsg((errorDescription || queryError)?.replace(/\+/g, ' '));
    }
  }, []);

  const handleLogin = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);

      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
            // SCOPES: Calendar (Write), Tasks (Write), Gmail (Read-only) - NO KEEP
            scope: 'email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/tasks https://www.googleapis.com/auth/gmail.readonly'
          },
        },
      });
      if (error) throw error;
    } catch (error: any) {
      console.error('Error logging in:', error);
      setErrorMsg(error.message || 'Failed to initialize login sequence.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[url('https://images.unsplash.com/photo-1518544806314-5f87afc71a3b?q=80&w=2560&auto=format&fit=crop')] bg-cover bg-center">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      <GlassCard className="w-full max-w-md p-8 flex flex-col items-center gap-8 relative z-10 border-blue-500/30 shadow-[0_0_50px_rgba(0,168,255,0.1)]" glow>
        <div className="text-center space-y-2">
          <div className="inline-block p-1 rounded-2xl bg-blue-500/10 border border-blue-400/30 mb-4 animate-system-pulse">
            <img src="/solo/logo.jpg" alt="System Logo" className="w-16 h-16 rounded-xl object-cover shadow-[0_0_30px_rgba(59,130,246,0.6)]" />
          </div>
          <h1 className="text-4xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white">
            THE SYSTEM
          </h1>
          <p className="text-blue-300/60 font-mono text-sm tracking-widest">
            PLAYER AUTHENTICATION REQUIRED
          </p>
        </div>

        {errorMsg && (
          <div className="w-full bg-red-500/10 border border-red-500/50 p-4 rounded flex items-start gap-3">
            <AlertTriangle className="text-red-400 shrink-0" size={20} />
            <div className="flex flex-col gap-1">
              <span className="text-red-400 font-bold text-xs font-mono">CONNECTION ERROR</span>
              <p className="text-red-200 text-xs">{errorMsg}</p>
              <p className="text-red-400/50 text-[10px] mt-1">
                Tip: Ensure Google Calendar, Tasks, and Gmail APIs are enabled in your Google Cloud Console.
              </p>
            </div>
          </div>
        )}

        <div className="w-full space-y-4">
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold tracking-wider rounded transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)]"
          >
            {loading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
            )}
            INITIALIZE CONNECTION
          </button>
        </div>

        <div className="text-xs text-blue-500/30 font-mono text-center max-w-[200px]">
          By connecting, you accept the terms of the System and agree to the Quest Protocol.
        </div>
      </GlassCard>
    </div>
  );
};