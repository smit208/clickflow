/**
 * ClickFlow - Advanced Web Audio Sound Studio & Ambient Music Synthesizer
 * Generates tactile UI clicks, mechanical keyboard thocks, and Apple-keynote ambient music.
 * Features studio-grade vocal mastering (warmth EQ, de-esser, broadcast compressor)
 * and intelligent conversational voice naturalization.
 */

import { SoundProfile } from '@/types/demo';

/**
 * Naturalizes raw robotic UI action labels into flowing conversational product launch narration.
 * Example inputs:
 *   "Click link 'Pricing'" -> "First, let's head over to Pricing to explore the available options."
 *   "Click button 'Done & Edit'" -> "Next, click on Done and Edit to finalize your walkthrough."
 *   "Click 'FAQ'" -> "Now, click on FAQ to view answers to common questions."
 */
export function naturalizeNarrationScript(
  rawText: string,
  stepIndex: number = 0,
  totalSteps: number = 1
): string {
  if (!rawText) return '';
  let text = rawText.trim();

  // If the user already wrote a full custom sentence (>5 words and ends with punctuation), keep it untouched!
  if (text.split(/\s+/).length >= 5 && /[.!?]$/.test(text) && !/^click\b/i.test(text)) {
    return text;
  }

  // Strip quotes and formatting
  const unquoted = text.replace(/["“”«»]/g, '').trim();

  // Pattern matches: "Click link X", "Click button X", "Click on X", "Click X", "Select X", etc.
  const clickMatch = unquoted.match(
    /^(?:click\s+(?:on\s+)?(?:link\s+|button\s+|tab\s+|icon\s+|menu\s+)?|select\s+|tap\s+|press\s+)(.+)$/i
  );
  const targetLabel = (clickMatch ? clickMatch[1] : unquoted).trim();

  const openers = [
    `First, let's click on ${targetLabel} to get started.`,
    `To begin, select ${targetLabel} from the navigation.`,
    `Let's start by navigating to ${targetLabel}.`
  ];

  const middles = [
    `Next, click on ${targetLabel} to explore the features.`,
    `Now, head over to ${targetLabel} to see the options.`,
    `From here, select ${targetLabel} to continue the walkthrough.`,
    `Click on ${targetLabel} to open the next section.`
  ];

  const closers = [
    `Finally, click on ${targetLabel} to complete the demo.`,
    `To conclude, select ${targetLabel} to finalize the tour.`,
    `Lastly, click on ${targetLabel} to wrap things up.`
  ];

  if (totalSteps <= 1) {
    return `Click on ${targetLabel} to explore the details.`;
  }

  if (stepIndex === 0) {
    return openers[stepIndex % openers.length];
  } else if (stepIndex === totalSteps - 1) {
    return closers[stepIndex % closers.length];
  } else {
    return middles[stepIndex % middles.length];
  }
}

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private activeProfile: SoundProfile = 'apple';

  // Ambient Music Synthesizer State
  private ambientInterval: NodeJS.Timeout | null = null;
  private ambientGain: GainNode | null = null;
  private isAmbientPlaying: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.isAmbientPlaying) {
      this.stopAmbientMusic();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setSoundProfile(profile: SoundProfile) {
    this.activeProfile = profile;
  }

  public getSoundProfile(): SoundProfile {
    return this.activeProfile;
  }

  /**
   * Universal Click Sound dispatcher based on selected Sound Profile
   */
  public playClick(profileOverride?: SoundProfile) {
    if (this.isMuted) return;
    const profile = profileOverride || this.activeProfile;

    switch (profile) {
      case 'mechanical':
        this.playMechanicalThock();
        break;
      case 'pop':
        this.playBubblePop();
        break;
      case 'futuristic':
        this.playSciFiBlip();
        break;
      case 'apple':
      default:
        this.playAppleSnap();
        break;
    }
  }

  /**
   * 1. Apple Tactile Snap: Crisp, high-end aluminum click
   */
  public playAppleSnap() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(180, ctx.currentTime + 0.035);

      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch {}
  }

  /**
   * 2. Mechanical Keyboard Thock: Deep Cherry MX resonance with dual-click clicky clack
   */
  public playMechanicalThock() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      // Sub-thump
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(320, ctx.currentTime);
      subOsc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.06);

      subGain.gain.setValueAtTime(0.35, ctx.currentTime);
      subGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start();
      subOsc.stop(ctx.currentTime + 0.065);

      // Clack transient
      const noiseBuffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.02), ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400, ctx.currentTime);
      filter.Q.value = 3;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.22, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      noise.start();
      noise.stop(ctx.currentTime + 0.03);
    } catch {}
  }

  /**
   * 3. Bubble Pop: Whimsical, organic droplet sound
   */
  public playBubblePop() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.04);
      osc.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.085);
    } catch {}
  }

  /**
   * 4. Futuristic Blip: Sleek cyber sci-fi chirp
   */
  public playSciFiBlip() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, ctx.currentTime);
      osc.frequency.setValueAtTime(2200, ctx.currentTime + 0.02);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.065);
    } catch {}
  }

  /**
   * Transition Whoosh Sound for step changes
   */
  public playWhoosh() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const bufferSize = Math.round(ctx.sampleRate * 0.08);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.08);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start();
      noise.stop(ctx.currentTime + 0.09);
    } catch {}
  }

  /**
   * Celebration Confetti Chime: Shimmering arpeggiated success chords
   */
  public playCelebrationChime() {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.09);

        gain.gain.setValueAtTime(0.001, ctx.currentTime + idx * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + idx * 0.09 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.09 + 0.35);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.09);
        osc.stop(ctx.currentTime + idx * 0.09 + 0.36);
      } catch {}
    });
  }

  /**
   * Keyboard keystroke sound for typing simulation
   */
  public playKeyboardTick() {
    this.playMechanicalThock();
  }

  /**
   * Success fanfare / chime for celebration and demo completion
   */
  public playSuccessFanfare() {
    this.playCelebrationChime();
  }

  /**
   * Ambient Lo-Fi Keynote Music Synthesizer
   * Plays a lush, relaxing Apple-style ambient chord progression in the background.
   */
  public startAmbientMusic() {
    if (this.isMuted || this.isAmbientPlaying) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isAmbientPlaying = true;

    // Create dedicated ambient bus gain for dynamic music ducking during voiceovers
    if (!this.ambientGain) {
      this.ambientGain = ctx.createGain();
      this.ambientGain.gain.setValueAtTime(1.0, ctx.currentTime);
      this.ambientGain.connect(ctx.destination);
    }

    // Chords: Cmaj9 -> Am9 -> Fmaj7 -> Gsus4
    const chords = [
      [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
      [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
      [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj7
      [196.0, 261.63, 293.66, 392.0, 440.0] // Gsus4
    ];

    let chordIdx = 0;

    const playChord = () => {
      if (!this.isAmbientPlaying || !this.ambientGain) return;
      const currentNotes = chords[chordIdx];
      chordIdx = (chordIdx + 1) % chords.length;

      const chordDuration = 4.0;
      const now = ctx.currentTime;

      currentNotes.forEach((freq) => {
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const filter = ctx.createBiquadFilter();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(800, now);

          gain.gain.setValueAtTime(0.0001, now);
          gain.gain.linearRampToValueAtTime(0.024, now + 1.2);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + chordDuration);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.ambientGain!);

          osc.start(now);
          osc.stop(now + chordDuration + 0.2);
        } catch {}
      });
    };

    playChord();
    this.ambientInterval = setInterval(playChord, 3800);
  }

  /**
   * Smoothly ducks ambient music down while voice speaks, then restores it
   */
  public duckAmbientMusic(durationSeconds: number) {
    if (!this.ambientGain || !this.ctx || !this.isAmbientPlaying) return;
    try {
      const now = this.ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
      // Fast smooth duck to 20%
      this.ambientGain.gain.linearRampToValueAtTime(0.2, now + 0.15);
      // Hold during speech
      this.ambientGain.gain.setValueAtTime(0.2, now + durationSeconds);
      // Gentle swell back to 100% over 600ms
      this.ambientGain.gain.linearRampToValueAtTime(1.0, now + durationSeconds + 0.6);
    } catch {}
  }

  public stopAmbientMusic() {
    this.isAmbientPlaying = false;
    if (this.ambientInterval) {
      clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
  }

  public isAmbientMusicPlaying(): boolean {
    return this.isAmbientPlaying;
  }

  /**
   * Text-to-speech Narration Preview
   */
  private currentSpeechSource: AudioBufferSourceNode | null = null;

  /**
   * Text-to-speech Narration Preview (High-Definition Neural Speech with Studio Vocal Mastering)
   */
  public async speakNarration(
    text: string,
    voiceName = 'en-US-JennyNeural'
  ): Promise<void> {
    if (typeof window === 'undefined' || !text) return;
    this.stopSpeaking();

    // 1. Try High-Definition Flowing Neural Speech Stream from /api/tts
    try {
      const audioBuffer = await fetchSpeechAudioBuffer(text, voiceName);
      const ctx = this.getContext();
      if (audioBuffer && ctx) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }

        // Automatic ambient music ducking
        this.duckAmbientMusic(audioBuffer.duration);

        return new Promise<void>((resolve) => {
          const source = ctx.createBufferSource();
          source.buffer = audioBuffer;

          // Studio Vocal Mastering Chain:
          // 1. Warmth Low-Shelf EQ (180 Hz, +2.2 dB) - gives rich radio/podcast presence
          const lowShelf = ctx.createBiquadFilter();
          lowShelf.type = 'lowshelf';
          lowShelf.frequency.setValueAtTime(180, ctx.currentTime);
          lowShelf.gain.setValueAtTime(2.2, ctx.currentTime);

          // 2. Anti-Harshness High-Shelf Filter (11.5 kHz, -1.8 dB) - softens sibilance
          const highShelf = ctx.createBiquadFilter();
          highShelf.type = 'highshelf';
          highShelf.frequency.setValueAtTime(11500, ctx.currentTime);
          highShelf.gain.setValueAtTime(-1.8, ctx.currentTime);

          // 3. Dynamic Broadcast Compressor - balances soft whispers and loud syllables
          const compressor = ctx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-20, ctx.currentTime);
          compressor.knee.setValueAtTime(30, ctx.currentTime);
          compressor.ratio.setValueAtTime(3.5, ctx.currentTime);
          compressor.attack.setValueAtTime(0.003, ctx.currentTime);
          compressor.release.setValueAtTime(0.25, ctx.currentTime);

          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(1.15, ctx.currentTime);

          source.connect(lowShelf);
          lowShelf.connect(highShelf);
          highShelf.connect(compressor);
          compressor.connect(gainNode);
          gainNode.connect(ctx.destination);

          this.currentSpeechSource = source;
          source.onended = () => {
            if (this.currentSpeechSource === source) {
              this.currentSpeechSource = null;
            }
            resolve();
          };
          source.start(0);
        });
      }
    } catch (e) {
      console.warn('Neural TTS playback fallback to OS synthesis:', e);
    }

    // 2. High-Quality OS Speech Synthesis Fallback with Natural Voice Selection
    return new Promise((resolve) => {
      if (!window.speechSynthesis) {
        resolve();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.02;
      utterance.pitch = 1.0;

      // Select most natural voice available
      const voices = window.speechSynthesis.getVoices();
      const naturalVoice =
        voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (v.name.includes('Natural') ||
              v.name.includes('Online') ||
              v.name.includes('Google') ||
              v.name.includes('Enhanced') ||
              v.name.includes('Aria') ||
              v.name.includes('Jenny'))
        ) || voices.find((v) => v.lang.startsWith('en'));

      if (naturalVoice) {
        utterance.voice = naturalVoice;
      }

      utterance.onend = () => resolve();
      utterance.onerror = () => resolve();
      window.speechSynthesis.speak(utterance);
    });
  }

  public stopSpeaking() {
    if (this.currentSpeechSource) {
      try {
        this.currentSpeechSource.stop();
        this.currentSpeechSource.disconnect();
      } catch (e) {}
      this.currentSpeechSource = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }
}

export const sound = new SoundEffectsEngine();

// In-memory audio buffer cache on client to make repeated playback and export 0ms
const clientSpeechCache = new Map<string, AudioBuffer>();

/**
 * Fetches and decodes High-Definition Neural Speech from /api/tts into an AudioBuffer
 */
export async function fetchSpeechAudioBuffer(
  text: string,
  voiceName = 'en-US-JennyNeural',
  targetSampleRate = 48000
): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined' || !text) return null;

  const key = `${voiceName}_${text.trim()}`;
  if (clientSpeechCache.has(key)) {
    return clientSpeechCache.get(key)!;
  }

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.trim(), voice: voiceName })
    });

    if (!res.ok) {
      console.warn('TTS API returned status', res.status);
      return null;
    }

    const arrayBuffer = await res.arrayBuffer();
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!AudioCtxClass) return null;

    let decodeCtx: AudioContext;
    try {
      decodeCtx = new AudioCtxClass({ sampleRate: targetSampleRate });
    } catch {
      decodeCtx = new AudioCtxClass();
    }

    const decoded = await decodeCtx.decodeAudioData(arrayBuffer);
    clientSpeechCache.set(key, decoded);
    try {
      decodeCtx.close();
    } catch (e) {}
    return decoded;
  } catch (err) {
    console.warn('Failed to fetch and decode speech audio:', err);
    return null;
  }
}

/**
 * High-Performance Multi-Track Offline Audio Renderer for Video Exports
 * Synthesizes sample-accurate AI Speech Voiceover with Studio Vocal Mastering,
 * tactile clicks, whooshes, and ambient keynote music into a single unified stereo AudioBuffer for download.
 */
export async function renderOfflineAudioTrack(params: {
  totalDuration: number;
  steps: {
    durationSec?: number;
    voiceoverText?: string;
    caption?: string;
    description?: string;
  }[];
  soundProfile: SoundProfile;
  ambientMusic: boolean;
  enableVoiceNarration?: boolean;
  voiceName?: string;
  sampleRate?: number;
}): Promise<AudioBuffer | null> {
  if (typeof window === 'undefined') return null;

  const sampleRate = params.sampleRate || 48000;
  const totalSamples = Math.max(1, Math.ceil(params.totalDuration * sampleRate));
  const voiceName = params.voiceName || 'en-US-JennyNeural';

  const OfflineCtxClass =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;

  if (!OfflineCtxClass) return null;

  try {
    // 1. Naturalize and pre-fetch all step speech voiceovers in parallel
    const shouldIncludeVoice = params.enableVoiceNarration !== false;
    const speechBuffers: (AudioBuffer | null)[] = shouldIncludeVoice
      ? await Promise.all(
          params.steps.map(async (step, idx) => {
            let raw = (step.voiceoverText || '').trim();
            if (!raw) {
              const cap = (step.caption || '').trim();
              const desc = (step.description || '').trim();
              let textForStep = '';
              if (cap && desc) {
                if (cap.toLowerCase() === desc.toLowerCase()) {
                  textForStep = cap;
                } else if (desc.toLowerCase().startsWith(cap.toLowerCase())) {
                  textForStep = desc;
                } else {
                  textForStep = `${cap}. ${desc}`;
                }
              } else {
                textForStep = cap || desc;
              }
              // Naturalize robotic UI button labels into flowing human conversational scripts
              raw = naturalizeNarrationScript(textForStep, idx, params.steps.length);
            }
            if (!raw) return null;
            return await fetchSpeechAudioBuffer(raw, voiceName, sampleRate);
          })
        )
      : [];

    const offlineCtx = new OfflineCtxClass(2, totalSamples, sampleRate);
    const masterGain = offlineCtx.createGain();
    masterGain.gain.setValueAtTime(0.95, 0);
    masterGain.connect(offlineCtx.destination);

    // Track speech active segments for dynamic ambient music ducking
    const speechIntervals: { start: number; end: number }[] = [];

    let accumulatedTime = 0;
    for (let i = 0; i < params.steps.length; i++) {
      const step = params.steps[i];
      const dur = step.durationSec || 3.5;

      // Whoosh on step boundary
      if (i > 0 && accumulatedTime > 0.1) {
        scheduleWhooshAt(offlineCtx, masterGain, accumulatedTime);
      }

      // High-Definition AI Speech Voiceover track (starts at 0.30s as establishing shot settles)
      const speechBuf = speechBuffers[i];
      if (speechBuf) {
        try {
          const speechStartTime = accumulatedTime + 0.3;
          const speechDuration = speechBuf.duration;
          speechIntervals.push({ start: speechStartTime, end: speechStartTime + speechDuration });

          const speechSource = offlineCtx.createBufferSource();
          speechSource.buffer = speechBuf;

          // Studio Vocal Mastering Chain:
          // 1. Warmth Low-Shelf EQ (180 Hz, +2.2 dB)
          const lowShelf = offlineCtx.createBiquadFilter();
          lowShelf.type = 'lowshelf';
          lowShelf.frequency.setValueAtTime(180, speechStartTime);
          lowShelf.gain.setValueAtTime(2.2, speechStartTime);

          // 2. Anti-Harshness High-Shelf Filter (11.5 kHz, -1.8 dB)
          const highShelf = offlineCtx.createBiquadFilter();
          highShelf.type = 'highshelf';
          highShelf.frequency.setValueAtTime(11500, speechStartTime);
          highShelf.gain.setValueAtTime(-1.8, speechStartTime);

          // 3. Dynamic Studio Broadcast Compressor
          const compressor = offlineCtx.createDynamicsCompressor();
          compressor.threshold.setValueAtTime(-20, speechStartTime);
          compressor.knee.setValueAtTime(30, speechStartTime);
          compressor.ratio.setValueAtTime(3.5, speechStartTime);
          compressor.attack.setValueAtTime(0.003, speechStartTime);
          compressor.release.setValueAtTime(0.25, speechStartTime);

          const speechGain = offlineCtx.createGain();
          speechGain.gain.setValueAtTime(0.0, speechStartTime);
          speechGain.gain.linearRampToValueAtTime(1.15, speechStartTime + 0.04);
          speechGain.gain.setValueAtTime(
            1.15,
            Math.max(speechStartTime + 0.04, speechStartTime + speechDuration - 0.05)
          );
          speechGain.gain.linearRampToValueAtTime(0.0, speechStartTime + speechDuration);

          speechSource.connect(lowShelf);
          lowShelf.connect(highShelf);
          highShelf.connect(compressor);
          compressor.connect(speechGain);
          speechGain.connect(masterGain);
          speechSource.start(speechStartTime);
        } catch (speechErr) {
          console.warn('Could not schedule speech buffer at step', i, speechErr);
        }
      }

      // Tactile click at 48% of step (only on action steps; skipped on dedicated scroll showcase steps)
      const isScroll = (step as { isScrollStep?: boolean; hotspot?: { style?: string } }).isScrollStep ||
        (step as { hotspot?: { style?: string } }).hotspot?.style === 'none';

      if (!isScroll) {
        const clickTime = accumulatedTime + dur * 0.48;
        if (clickTime < params.totalDuration) {
          scheduleClickAt(offlineCtx, masterGain, clickTime, params.soundProfile);
        }
      }

      accumulatedTime += dur;
    }

    // Ambient Keynote Music (with dynamic ducking during voiceover segments)
    if (params.ambientMusic) {
      scheduleAmbientMusicAcross(offlineCtx, masterGain, params.totalDuration, speechIntervals);
    }

    const renderedBuffer = await offlineCtx.startRendering();
    return renderedBuffer;
  } catch (err) {
    console.warn('Offline audio rendering failed:', err);
    return null;
  }
}

function scheduleClickAt(
  ctx: OfflineAudioContext,
  dest: GainNode,
  time: number,
  profile: SoundProfile
) {
  try {
    switch (profile) {
      case 'mechanical': {
        const subOsc = ctx.createOscillator();
        const subGain = ctx.createGain();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime(320, time);
        subOsc.frequency.exponentialRampToValueAtTime(80, time + 0.06);

        subGain.gain.setValueAtTime(0.38, time);
        subGain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);
        subOsc.connect(subGain);
        subGain.connect(dest);

        subOsc.start(time);
        subOsc.stop(time + 0.065);

        // Clack transient
        const noiseBuffer = ctx.createBuffer(1, Math.round(ctx.sampleRate * 0.02), ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2400, time);
        filter.Q.value = 3;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.24, time);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, time + 0.025);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(dest);

        noise.start(time);
        noise.stop(time + 0.03);
        break;
      }

      case 'pop': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, time);
        osc.frequency.exponentialRampToValueAtTime(880, time + 0.04);
        osc.frequency.exponentialRampToValueAtTime(320, time + 0.08);

        gain.gain.setValueAtTime(0.32, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.085);
        break;
      }

      case 'futuristic': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1480, time);
        osc.frequency.setValueAtTime(2200, time + 0.02);

        gain.gain.setValueAtTime(0.26, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.06);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.065);
        break;
      }

      case 'apple':
      default: {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, time);
        osc.frequency.exponentialRampToValueAtTime(180, time + 0.035);

        gain.gain.setValueAtTime(0.36, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(time);
        osc.stop(time + 0.04);
        break;
      }
    }
  } catch {}
}

function scheduleWhooshAt(ctx: OfflineAudioContext, dest: GainNode, time: number) {
  try {
    const bufferSize = Math.round(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(650, time);
    filter.frequency.exponentialRampToValueAtTime(220, time + 0.08);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start(time);
    noise.stop(time + 0.09);
  } catch {}
}

function scheduleAmbientMusicAcross(
  ctx: OfflineAudioContext,
  dest: GainNode,
  totalDuration: number,
  speechIntervals: { start: number; end: number }[] = []
) {
  const chords = [
    [261.63, 329.63, 392.0, 493.88, 587.33], // Cmaj9
    [220.0, 261.63, 329.63, 392.0, 493.88], // Am9
    [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj7
    [196.0, 261.63, 293.66, 392.0, 440.0] // Gsus4
  ];

  // Dedicated ambient gain node that ducks during speech intervals
  const ambientMasterGain = ctx.createGain();
  ambientMasterGain.gain.setValueAtTime(1.0, 0);

  // Apply ducking automation during voiceovers
  for (const interval of speechIntervals) {
    const duckStart = Math.max(0, interval.start - 0.1);
    const duckEnd = interval.end;
    ambientMasterGain.gain.setValueAtTime(1.0, duckStart);
    ambientMasterGain.gain.linearRampToValueAtTime(0.22, duckStart + 0.15);
    ambientMasterGain.gain.setValueAtTime(0.22, duckEnd);
    ambientMasterGain.gain.linearRampToValueAtTime(1.0, duckEnd + 0.5);
  }

  ambientMasterGain.connect(dest);

  const chordDuration = 3.8;
  let t = 0;
  let idx = 0;

  while (t < totalDuration) {
    const currentNotes = chords[idx % chords.length];
    const playLen = Math.min(chordDuration, totalDuration - t);

    currentNotes.forEach((freq) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.035, t + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + playLen);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ambientMasterGain);

        osc.start(t);
        osc.stop(t + playLen + 0.1);
      } catch {}
    });

    t += chordDuration;
    idx++;
  }
}
