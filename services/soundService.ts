
// Motor de Audio Sintetizado (Sin archivos externos)
class SoundEngine {
  private ctx: AudioContext | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  public play(type: 'HOVER' | 'CLICK' | 'SUCCESS' | 'STARTUP' | 'ERROR' | 'COMPLETE' | 'CASH' | 'DAMAGE' | 'BURN' | 'VICTORY' | 'POWER_UP') {
    this.init();
    if (!this.ctx) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    switch (type) {
      case 'HOVER':
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, t);
        osc.frequency.exponentialRampToValueAtTime(600, t + 0.05);
        gain.gain.setValueAtTime(0.02, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.start(t);
        osc.stop(t + 0.05);
        break;

      case 'CLICK':
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, t);
        osc.frequency.exponentialRampToValueAtTime(300, t + 0.1);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.start(t);
        osc.stop(t + 0.1);
        break;

      case 'SUCCESS':
        // Un acorde mayor arpegiado rápido
        this.playTone(523.25, t, 0.1, 'sine'); // C5
        this.playTone(659.25, t + 0.05, 0.1, 'sine'); // E5
        this.playTone(783.99, t + 0.1, 0.2, 'sine'); // G5
        break;
        
      case 'COMPLETE':
        // Level Up Sound - Short
        this.playTone(440, t, 0.1, 'square', 0.05); 
        this.playTone(554, t + 0.1, 0.1, 'square', 0.05);
        this.playTone(659, t + 0.2, 0.4, 'square', 0.05);
        break;

      case 'POWER_UP':
        // Rising synth for multiplier x2
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.linearRampToValueAtTime(880, t + 0.3);
        gain.gain.setValueAtTime(0.1, t);
        gain.gain.linearRampToValueAtTime(0, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;

      case 'VICTORY':
        // Epic Final Fantasy style arpeggio (Used for x3 Multiplier / Mission Complete)
        const now = t;
        const notes = [523.25, 659.25, 783.99, 1046.50, 783.99, 1046.50, 1318.51, 1567.98, 2093.00];
        notes.forEach((freq, i) => {
           this.playTone(freq, now + (i * 0.1), 0.6, 'triangle', 0.1);
        });
        // Final chord
        setTimeout(() => {
           this.playTone(523.25, this.ctx!.currentTime, 2, 'sine', 0.1);
           this.playTone(659.25, this.ctx!.currentTime, 2, 'sine', 0.1);
           this.playTone(783.99, this.ctx!.currentTime, 2, 'sine', 0.1);
        }, 900);
        break;

      case 'STARTUP':
        // Pleasant Major Chord Swell (C Major 7)
        this.playTone(261.63, t, 2.5, 'sine', 0.1); // C4
        this.playTone(329.63, t + 0.1, 2.4, 'sine', 0.1); // E4
        this.playTone(392.00, t + 0.2, 2.3, 'sine', 0.1); // G4
        this.playTone(493.88, t + 0.3, 2.2, 'sine', 0.1); // B4
        this.playTone(523.25, t + 0.4, 3.0, 'sine', 0.05); // C5 (Longer tail)
        break;

      case 'ERROR':
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, t);
        osc.frequency.linearRampToValueAtTime(100, t + 0.2);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.start(t);
        osc.stop(t + 0.2);
        break;

      case 'CASH': // Sonido de moneda/caja
        this.playTone(1200, t, 0.1, 'sine', 0.1);
        this.playTone(2000, t + 0.05, 0.3, 'sine', 0.05);
        break;

      case 'DAMAGE': // Golpe grave
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, t);
        osc.frequency.exponentialRampToValueAtTime(50, t + 0.3);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.start(t);
        osc.stop(t + 0.3);
        break;

      case 'BURN': // Sonido de fuego/quemar
        const bufferSize = this.ctx.sampleRate * 0.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'lowpass';
        noiseFilter.frequency.value = 1000;
        noise.connect(noiseFilter);
        noiseFilter.connect(gain);
        gain.gain.setValueAtTime(0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        noise.start(t);
        break;
    }
  }

  private playTone(freq: number, time: number, duration: number, type: OscillatorType = 'sine', vol: number = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);
    gain.gain.setValueAtTime(0, time); // Attack start
    gain.gain.linearRampToValueAtTime(vol, time + (duration * 0.1)); // Attack end
    gain.gain.exponentialRampToValueAtTime(0.001, time + duration); // Decay
    
    osc.start(time);
    osc.stop(time + duration);
  }
}

export const SoundService = new SoundEngine();
