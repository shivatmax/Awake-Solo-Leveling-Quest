// A procedural audio service using Web Audio API to generate sci-fi UI sounds
// No external assets required.

let audioCtx: AudioContext | null = null;

const getCtx = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

type SoundType = 'CLICK' | 'HOVER' | 'SUCCESS' | 'ERROR' | 'LEVEL_UP' | 'OPEN_SHOP' | 'EQUIP' | 'CONSUME';

export const playSystemSound = (type: SoundType) => {
    try {
        const ctx = getCtx();
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        const now = ctx.currentTime;

        switch (type) {
            case 'CLICK':
                // Sharp, high-tech click
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(800, now);
                oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
                gainNode.gain.setValueAtTime(0.1, now);
                gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
                oscillator.start(now);
                oscillator.stop(now + 0.05);
                break;

            case 'HOVER':
                // Very subtle high frequency blip
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(400, now);
                gainNode.gain.setValueAtTime(0.02, now);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.03);
                oscillator.start(now);
                oscillator.stop(now + 0.03);
                break;

            case 'SUCCESS':
                // Major chord arpeggio (C5 - E5 - G5)
                playNote(ctx, 523.25, now, 0.1, 'sine');
                playNote(ctx, 659.25, now + 0.05, 0.1, 'sine');
                playNote(ctx, 783.99, now + 0.1, 0.3, 'square');
                break;

            case 'ERROR':
                // Low buzz saw
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(150, now);
                oscillator.frequency.linearRampToValueAtTime(100, now + 0.2);
                gainNode.gain.setValueAtTime(0.2, now);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.3);
                oscillator.start(now);
                oscillator.stop(now + 0.3);
                break;

            case 'EQUIP':
                // Mechanical slide sound
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(200, now);
                oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.2);
                gainNode.gain.setValueAtTime(0.1, now);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.2);
                oscillator.start(now);
                oscillator.stop(now + 0.2);
                break;
            
            case 'CONSUME':
                // Magical shimmering dissipation
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(600, now);
                oscillator.frequency.linearRampToValueAtTime(100, now + 0.5);
                gainNode.gain.setValueAtTime(0.1, now);
                gainNode.gain.linearRampToValueAtTime(0, now + 0.5);
                oscillator.start(now);
                oscillator.stop(now + 0.5);
                break;

            case 'LEVEL_UP':
                // Epic sweep
                // 1. Bass thud
                playNote(ctx, 100, now, 1.5, 'sine', 0.5);
                
                // 2. Rising shimmer
                const shimmmerOsc = ctx.createOscillator();
                const shimmerGain = ctx.createGain();
                shimmmerOsc.type = 'sawtooth';
                shimmmerOsc.connect(shimmerGain);
                shimmerGain.connect(ctx.destination);
                
                shimmmerOsc.frequency.setValueAtTime(200, now);
                shimmmerOsc.frequency.exponentialRampToValueAtTime(2000, now + 1.5);
                
                shimmerGain.gain.setValueAtTime(0.05, now);
                shimmerGain.gain.linearRampToValueAtTime(0, now + 1.5);
                
                shimmmerOsc.start(now);
                shimmmerOsc.stop(now + 1.5);

                // 3. High ping
                setTimeout(() => playSystemSound('SUCCESS'), 500);
                break;
                
             case 'OPEN_SHOP':
                 playNote(ctx, 1200, now, 0.1, 'sine');
                 playNote(ctx, 2000, now + 0.1, 0.2, 'sine');
                 break;
        }

    } catch (e) {
        console.error("Audio Engine Error", e);
    }
};

const playNote = (ctx: AudioContext, freq: number, time: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.1) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);
    
    osc.start(time);
    osc.stop(time + duration);
};