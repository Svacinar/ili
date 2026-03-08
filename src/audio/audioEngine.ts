let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
const bufferCache = new Map<string, AudioBuffer>();

export interface MusicHandle {
  source: AudioBufferSourceNode;
  gainNode: GainNode;
  stop: () => void;
}

// --- Context Management ---

export function getAudioContext(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  return ctx;
}

function getMasterGain(): GainNode {
  if (!masterGain) {
    const audioCtx = getAudioContext();
    masterGain = audioCtx.createGain();
    masterGain.connect(audioCtx.destination);
  }
  return masterGain;
}

export async function ensureResumed(): Promise<void> {
  const audioCtx = getAudioContext();
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }
}

// --- Preloading ---

export async function preloadSound(url: string): Promise<AudioBuffer> {
  const existing = bufferCache.get(url);
  if (existing) return existing;

  const audioCtx = getAudioContext();
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch audio: ${url}`);

  const arrayBuffer = await response.arrayBuffer();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
  bufferCache.set(url, audioBuffer);
  return audioBuffer;
}

export async function preloadSounds(urls: string[]): Promise<void> {
  await Promise.all(urls.map(preloadSound));
}

// --- SFX (one-shot) ---

export function playSfx(src: string, volume: number = 1.0): AudioBufferSourceNode | null {
  const buffer = bufferCache.get(src);
  if (!buffer) {
    console.warn(`Audio not preloaded: ${src}`);
    return null;
  }

  const audioCtx = getAudioContext();
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;

  const gain = audioCtx.createGain();
  gain.gain.value = volume;

  source.connect(gain);
  gain.connect(getMasterGain());
  source.start(0);

  return source;
}

// --- Music (looping) ---

export function playMusic(src: string, volume: number = 0.5): MusicHandle | null {
  const buffer = bufferCache.get(src);
  if (!buffer) {
    console.warn(`Audio not preloaded: ${src}`);
    return null;
  }

  const audioCtx = getAudioContext();
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;

  const gainNode = audioCtx.createGain();
  gainNode.gain.value = volume;

  source.connect(gainNode);
  gainNode.connect(getMasterGain());
  source.start(0);

  return {
    source,
    gainNode,
    stop: () => {
      try { source.stop(); } catch { /* already stopped */ }
    },
  };
}

// --- Crossfade ---

export function crossfadeMusic(
  current: MusicHandle,
  nextSrc: string,
  duration: number = 2.0,
  volume: number = 0.5,
): MusicHandle | null {
  const audioCtx = getAudioContext();
  const now = audioCtx.currentTime;

  // Fade out current
  current.gainNode.gain.setValueAtTime(current.gainNode.gain.value, now);
  current.gainNode.gain.linearRampToValueAtTime(0, now + duration);
  current.source.stop(now + duration);

  // Fade in next
  const next = playMusic(nextSrc, 0);
  if (!next) return null;
  next.gainNode.gain.setValueAtTime(0, now);
  next.gainNode.gain.linearRampToValueAtTime(volume, now + duration);

  return next;
}

// --- Fade out & stop ---

export function fadeOutAndStop(handle: MusicHandle, duration: number = 1.0): void {
  const audioCtx = getAudioContext();
  const now = audioCtx.currentTime;

  handle.gainNode.gain.cancelScheduledValues(now);
  handle.gainNode.gain.setValueAtTime(handle.gainNode.gain.value, now);
  handle.gainNode.gain.linearRampToValueAtTime(0, now + duration);
  handle.source.stop(now + duration);
}
