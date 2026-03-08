# ILi POC Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a working immersive reading PWA with dummy content that Pierre can experience on a phone during the scoping call.

**Architecture:** React + Vite SPA. GSAP ScrollTrigger drives scroll-based events. Web Audio API handles all sound. PWA for offline/app-like experience. Single hardcoded dummy story with placeholder assets.

**Tech Stack:** React 18, TypeScript, Vite, GSAP + ScrollTrigger + @gsap/react, Web Audio API, vite-plugin-pwa, CSS custom properties

---

### Task 1: Project Scaffolding

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`

**Step 1: Scaffold Vite + React + TypeScript project**

Run:
```bash
npm create vite@latest . -- --template react-ts
```

Note: Run in the existing `/Users/patrik/development/ili` directory. Say yes to overwrite if prompted.

**Step 2: Install dependencies**

```bash
npm install gsap @gsap/react
npm install -D vite-plugin-pwa
```

**Step 3: Register GSAP plugin globally**

In `src/main.tsx`, add at the top (before React render):

```tsx
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
```

**Step 4: Configure PWA in vite.config.ts**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "ILi — Immersive Reading",
        short_name: "ILi",
        description: "Immersive reading experiences",
        theme_color: "#0A0A0A",
        background_color: "#0A0A0A",
        display: "standalone",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,jpg,svg,mp3,wav,woff2}"],
      },
    }),
  ],
});
```

**Step 5: Update index.html with PWA meta tags**

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#0A0A0A" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
    <meta name="apple-mobile-web-app-title" content="ILi" />
    <link rel="icon" href="/favicon.ico" />
    <title>ILi</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 6: Add PWA registration to src/vite-env.d.ts**

```ts
/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />
```

**Step 7: Verify it runs**

Run: `npm run dev`
Expected: App opens in browser, no errors in console.

**Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Vite + React + TS with GSAP and PWA"
```

---

### Task 2: Data Model & Dummy Story

**Files:**
- Create: `src/types.ts`
- Create: `src/data/dummy-story.ts`

**Step 1: Define TypeScript types**

Create `src/types.ts`:

```ts
export interface Story {
  id: string;
  title: string;
  author: string;
  cover: string;
  theme: { src: string; loop: boolean };
  chapters: Chapter[];
}

export interface Chapter {
  id: string;
  title?: string;
  atmosphere: Atmosphere;
  paragraphs: Paragraph[];
  interstitial?: Interstitial;
}

export interface Paragraph {
  id: string;
  text: string;
  style?: TextStyle;
  onEnter?: Effect[];
  onExit?: Effect[];
  timers?: TimerTrigger[];
}

export interface TimerTrigger {
  delay: number;
  effects: Effect[];
}

export type Effect =
  | { type: "playSound"; src: string; volume?: number; once?: boolean }
  | { type: "stopSound"; src: string; fadeOut?: number }
  | { type: "changeMusic"; src: string; crossfade?: number }
  | { type: "atmosphere"; atmosphere: Atmosphere }
  | { type: "textStyle"; style: TextStyle }
  | { type: "haptic"; pattern: "light" | "medium" | "heavy" };

export interface Atmosphere {
  backgroundColor?: string;
  backgroundImage?: string;
  opacity?: number;
  transition?: number;
}

export interface TextStyle {
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  animation?: string;
}

export interface Interstitial {
  type: "image" | "text" | "animated";
  content: string;
  duration?: number;
  atmosphere?: Atmosphere;
}
```

**Step 2: Create dummy story data**

Create `src/data/dummy-story.ts` with a short atmospheric story (3 chapters, ~5 paragraphs each) that exercises all effect types:

- Chapter 1: Dark/moody atmosphere, sound effects on key paragraphs, a timed atmosphere shift
- Chapter 2: Music changes, text style effects, different color palette
- Chapter 3: Builds to a climax with layered effects
- Interstitials between chapters

Use placeholder audio paths (`/assets/audio/theme-1.mp3`, etc.) — we'll create actual files in Task 8.

The story text can be anything atmospheric — a short scene about exploring a lighthouse, a forest, etc. Keep it evocative but short (entire story readable in 2-3 minutes).

**Step 3: Commit**

```bash
git add src/types.ts src/data/dummy-story.ts
git commit -m "feat: add data model types and dummy story"
```

---

### Task 3: Audio Engine

**Files:**
- Create: `src/audio/audioEngine.ts`

**Step 1: Implement the audio engine**

Create `src/audio/audioEngine.ts`:

```ts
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
```

**Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

**Step 3: Commit**

```bash
git add src/audio/audioEngine.ts
git commit -m "feat: add Web Audio API engine with preload, SFX, music, crossfade"
```

---

### Task 4: Effect Runner

**Files:**
- Create: `src/effects/effectRunner.ts`

**Step 1: Implement the effect runner**

This is the central dispatcher that takes an `Effect` and executes it. It needs access to the audio engine and a way to update React state (atmosphere, text styles).

```ts
import { Effect, Atmosphere, TextStyle } from "../types";
import { playSfx, playMusic, crossfadeMusic, fadeOutAndStop, MusicHandle } from "../audio/audioEngine";

interface EffectContext {
  setAtmosphere: (atm: Atmosphere) => void;
  setParagraphStyle: (paragraphId: string, style: TextStyle) => void;
  currentMusic: MusicHandle | null;
  setCurrentMusic: (handle: MusicHandle | null) => void;
}

const firedOnce = new Set<string>();

export function runEffect(effect: Effect, context: EffectContext, effectKey?: string): void {
  // Handle once flag
  if (effect.type === "playSound" && effect.once && effectKey) {
    if (firedOnce.has(effectKey)) return;
    firedOnce.add(effectKey);
  }

  switch (effect.type) {
    case "playSound":
      playSfx(effect.src, effect.volume ?? 1.0);
      break;

    case "stopSound":
      // For simplicity in the POC, stopSound fades out current music
      if (context.currentMusic) {
        fadeOutAndStop(context.currentMusic, effect.fadeOut ?? 1.0);
        context.setCurrentMusic(null);
      }
      break;

    case "changeMusic": {
      if (context.currentMusic) {
        const next = crossfadeMusic(context.currentMusic, effect.src, effect.crossfade ?? 2.0);
        context.setCurrentMusic(next);
      } else {
        const handle = playMusic(effect.src, 0.5);
        context.setCurrentMusic(handle);
      }
      break;
    }

    case "atmosphere":
      context.setAtmosphere(effect.atmosphere);
      break;

    case "textStyle":
      // Handled at the paragraph component level via props
      break;

    case "haptic":
      if (navigator.vibrate) {
        const patterns = { light: [10], medium: [30], heavy: [50, 30, 50] };
        navigator.vibrate(patterns[effect.pattern]);
      }
      break;
  }
}

export function runEffects(effects: Effect[], context: EffectContext, keyPrefix?: string): void {
  effects.forEach((effect, i) => {
    runEffect(effect, context, keyPrefix ? `${keyPrefix}-${i}` : undefined);
  });
}

export function resetFiredOnce(): void {
  firedOnce.clear();
}
```

**Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

**Step 3: Commit**

```bash
git add src/effects/effectRunner.ts
git commit -m "feat: add effect runner dispatcher"
```

---

### Task 5: Atmosphere Layer Component

**Files:**
- Create: `src/components/AtmosphereLayer.tsx`
- Create: `src/components/AtmosphereLayer.css`

**Step 1: Implement AtmosphereLayer**

A fixed full-screen div that renders the current atmosphere (background color, image, opacity) with CSS transitions.

```tsx
import { Atmosphere } from "../types";
import "./AtmosphereLayer.css";

interface Props {
  atmosphere: Atmosphere;
}

export function AtmosphereLayer({ atmosphere }: Props) {
  return (
    <div
      className="atmosphere-layer"
      style={{
        backgroundColor: atmosphere.backgroundColor ?? "#0A0A0A",
        backgroundImage: atmosphere.backgroundImage
          ? `url(${atmosphere.backgroundImage})`
          : undefined,
        opacity: atmosphere.opacity ?? 1,
        transition: `all ${atmosphere.transition ?? 1}s ease`,
      }}
    />
  );
}
```

```css
/* AtmosphereLayer.css */
.atmosphere-layer {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-size: cover;
  background-position: center;
}
```

**Step 2: Verify it renders**

Temporarily render `<AtmosphereLayer atmosphere={{ backgroundColor: "#1a1a2e" }} />` in App.tsx. Run `npm run dev`, confirm a dark blue full-screen background.

**Step 3: Commit**

```bash
git add src/components/AtmosphereLayer.tsx src/components/AtmosphereLayer.css
git commit -m "feat: add atmosphere layer component"
```

---

### Task 6: Reading Experience — Paragraph Component with ScrollTrigger

**Files:**
- Create: `src/components/ParagraphBlock.tsx`
- Create: `src/components/ParagraphBlock.css`

**Step 1: Implement ParagraphBlock**

Each paragraph registers a GSAP ScrollTrigger. When it enters the center viewport zone, it becomes "active" (full opacity). It fires onEnter/onExit effects and manages timers.

```tsx
import { useRef, useCallback } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Paragraph, Effect } from "../types";
import "./ParagraphBlock.css";

interface Props {
  paragraph: Paragraph;
  isActive: boolean;
  onEnterViewport: (id: string) => void;
  onExitViewport: (id: string) => void;
  onEffects: (effects: Effect[], keyPrefix: string) => void;
}

export function ParagraphBlock({ paragraph, isActive, onEnterViewport, onExitViewport, onEffects }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const timersRef = useRef<gsap.core.Tween[]>([]);

  const killTimers = useCallback(() => {
    timersRef.current.forEach((t) => t.kill());
    timersRef.current = [];
  }, []);

  useGSAP(() => {
    if (!ref.current) return;

    ScrollTrigger.create({
      trigger: ref.current,
      start: "top 60%",
      end: "bottom 40%",
      onEnter: () => {
        onEnterViewport(paragraph.id);
        if (paragraph.onEnter) {
          onEffects(paragraph.onEnter, `${paragraph.id}-enter`);
        }
        // Start timers
        paragraph.timers?.forEach((timer, i) => {
          const dc = gsap.delayedCall(timer.delay, () => {
            onEffects(timer.effects, `${paragraph.id}-timer-${i}`);
          });
          timersRef.current.push(dc);
        });
      },
      onLeave: () => {
        onExitViewport(paragraph.id);
        killTimers();
        if (paragraph.onExit) {
          onEffects(paragraph.onExit, `${paragraph.id}-exit`);
        }
      },
      onEnterBack: () => {
        onEnterViewport(paragraph.id);
        if (paragraph.onEnter) {
          onEffects(paragraph.onEnter, `${paragraph.id}-enter`);
        }
      },
      onLeaveBack: () => {
        onExitViewport(paragraph.id);
        killTimers();
        if (paragraph.onExit) {
          onEffects(paragraph.onExit, `${paragraph.id}-exit`);
        }
      },
    });
  }, { scope: ref, dependencies: [paragraph] });

  return (
    <div
      ref={ref}
      className={`paragraph-block ${isActive ? "active" : ""}`}
      style={paragraph.style ? {
        color: paragraph.style.color,
        fontSize: paragraph.style.fontSize,
        fontWeight: paragraph.style.fontWeight,
        fontStyle: paragraph.style.fontStyle,
      } : undefined}
    >
      {paragraph.text}
    </div>
  );
}
```

```css
/* ParagraphBlock.css */
.paragraph-block {
  padding: 2rem 1.5rem;
  font-size: 1.375rem;
  line-height: 1.65;
  color: rgba(255, 255, 255, 0.25);
  transition: color 0.4s ease, opacity 0.4s ease;
  min-height: 30vh;
  display: flex;
  align-items: center;
}

.paragraph-block.active {
  color: rgba(255, 255, 255, 0.95);
}
```

**Step 2: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: No errors.

**Step 3: Commit**

```bash
git add src/components/ParagraphBlock.tsx src/components/ParagraphBlock.css
git commit -m "feat: add paragraph component with ScrollTrigger and timer support"
```

---

### Task 7: Interstitial Component

**Files:**
- Create: `src/components/InterstitialOverlay.tsx`
- Create: `src/components/InterstitialOverlay.css`

**Step 1: Implement InterstitialOverlay**

Full-screen overlay that appears between chapters. Tap to dismiss, or auto-dismiss after duration.

```tsx
import { useEffect, useState } from "react";
import { Interstitial } from "../types";
import "./InterstitialOverlay.css";

interface Props {
  interstitial: Interstitial;
  onDismiss: () => void;
}

export function InterstitialOverlay({ interstitial, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    requestAnimationFrame(() => setVisible(true));

    // Auto-dismiss timer
    if (interstitial.duration) {
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(onDismiss, 500); // wait for exit animation
      }, interstitial.duration * 1000);
      return () => clearTimeout(timer);
    }
  }, [interstitial, onDismiss]);

  const handleTap = () => {
    if (!interstitial.duration) {
      setVisible(false);
      setTimeout(onDismiss, 500);
    }
  };

  return (
    <div
      className={`interstitial-overlay ${visible ? "visible" : ""}`}
      onClick={handleTap}
      style={interstitial.atmosphere ? {
        backgroundColor: interstitial.atmosphere.backgroundColor,
      } : undefined}
    >
      {interstitial.type === "image" && (
        <img src={interstitial.content} alt="" className="interstitial-image" />
      )}
      {interstitial.type === "text" && (
        <p className="interstitial-text">{interstitial.content}</p>
      )}
      {!interstitial.duration && (
        <span className="interstitial-hint">Tap to continue</span>
      )}
    </div>
  );
}
```

```css
/* InterstitialOverlay.css */
.interstitial-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #0A0A0A;
  opacity: 0;
  transform: scale(0.95);
  transition: opacity 0.5s ease, transform 0.5s ease;
  pointer-events: none;
}

.interstitial-overlay.visible {
  opacity: 1;
  transform: scale(1);
  pointer-events: auto;
}

.interstitial-image {
  max-width: 90%;
  max-height: 70vh;
  object-fit: contain;
}

.interstitial-text {
  font-size: 1.75rem;
  font-weight: 300;
  color: rgba(255, 255, 255, 0.9);
  text-align: center;
  padding: 2rem;
  line-height: 1.6;
}

.interstitial-hint {
  position: absolute;
  bottom: 3rem;
  font-size: 0.875rem;
  color: rgba(255, 255, 255, 0.3);
  letter-spacing: 0.05em;
}
```

**Step 2: Verify it compiles**

Run: `npx tsc --noEmit`

**Step 3: Commit**

```bash
git add src/components/InterstitialOverlay.tsx src/components/InterstitialOverlay.css
git commit -m "feat: add interstitial overlay component"
```

---

### Task 8: Dummy Audio Assets

**Files:**
- Create: `public/assets/audio/` directory with placeholder audio files

**Step 1: Generate placeholder audio files**

We need minimal audio files that won't break the experience. Use the Web Audio API offline or ffmpeg to generate simple tones and ambient sounds.

```bash
# Install ffmpeg if not present
brew install ffmpeg

# Generate a 30-second ambient drone (background music)
ffmpeg -f lavfi -i "sine=frequency=120:duration=30" -af "volume=0.3,lowpass=f=200" -t 30 public/assets/audio/theme-dark.mp3

# Generate a second ambient track (warmer)
ffmpeg -f lavfi -i "sine=frequency=200:duration=30" -af "volume=0.2,lowpass=f=300" -t 30 public/assets/audio/theme-warm.mp3

# Generate short SFX: a low thud
ffmpeg -f lavfi -i "sine=frequency=60:duration=1" -af "volume=0.5,afade=t=out:st=0.3:d=0.7" public/assets/audio/sfx-thud.mp3

# Generate short SFX: a high chime
ffmpeg -f lavfi -i "sine=frequency=800:duration=0.5" -af "volume=0.3,afade=t=out:st=0.1:d=0.4" public/assets/audio/sfx-chime.mp3

# Generate short SFX: wind-like noise
ffmpeg -f lavfi -i "anoisesrc=d=3:c=pink" -af "volume=0.2,afade=t=in:d=1,afade=t=out:st=1.5:d=1.5" public/assets/audio/sfx-wind.mp3

# Generate a tension build
ffmpeg -f lavfi -i "sine=frequency=80:duration=2" -af "volume=0.4,afade=t=in:d=1.5,afade=t=out:st=1.5:d=0.5" public/assets/audio/sfx-tension.mp3
```

**Step 2: Create placeholder interstitial images**

Create simple dark gradient images or use solid color PNGs. These are placeholders — Pierre will provide real assets.

```bash
mkdir -p public/assets/images

# Generate simple dark placeholder images with ImageMagick (or create manually)
# If ImageMagick is available:
convert -size 1080x1920 gradient:'#1a1a2e'-'#0A0A0A' public/assets/images/interstitial-1.jpg
convert -size 1080x1920 gradient:'#2d1b3d'-'#0A0A0A' public/assets/images/interstitial-2.jpg

# If ImageMagick is not available, create simple HTML-generated screenshots or skip images
# and use text-only interstitials in the dummy story
```

Note: If ImageMagick is not installed, update the dummy story to use `type: "text"` interstitials instead — this is a POC, text interstitials work fine.

**Step 3: Commit**

```bash
git add public/assets/
git commit -m "feat: add placeholder audio and image assets"
```

---

### Task 9: Story Selector Screen

**Files:**
- Create: `src/components/StorySelector.tsx`
- Create: `src/components/StorySelector.css`

**Step 1: Implement StorySelector**

Clean, Apple-native selector screen. Shows the story cover, title, and a "Begin" button. This tap initializes the AudioContext.

```tsx
import { Story } from "../types";
import { ensureResumed, preloadSounds } from "../audio/audioEngine";
import { useState } from "react";
import "./StorySelector.css";

interface Props {
  stories: Story[];
  onSelectStory: (story: Story) => void;
}

export function StorySelector({ stories, onSelectStory }: Props) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelect = async (story: Story) => {
    setLoading(story.id);

    // Unlock audio on this user gesture
    await ensureResumed();

    // Collect all audio URLs from the story and preload
    const audioUrls = collectAudioUrls(story);
    await preloadSounds(audioUrls);

    onSelectStory(story);
  };

  return (
    <div className="story-selector">
      <header className="selector-header">
        <h1 className="selector-logo">ILi</h1>
        <p className="selector-subtitle">Immersive Reading</p>
      </header>

      <div className="story-list">
        {stories.map((story) => (
          <button
            key={story.id}
            className="story-card"
            onClick={() => handleSelect(story)}
            disabled={loading !== null}
          >
            <div className="story-cover" style={{ backgroundImage: `url(${story.cover})` }} />
            <div className="story-info">
              <h2 className="story-title">{story.title}</h2>
              <p className="story-author">{story.author}</p>
            </div>
            {loading === story.id && (
              <div className="story-loading">Loading...</div>
            )}
          </button>
        ))}

        {/* Coming soon placeholder */}
        <div className="story-card coming-soon">
          <div className="story-cover placeholder" />
          <div className="story-info">
            <h2 className="story-title">More stories</h2>
            <p className="story-author">Coming soon</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function collectAudioUrls(story: Story): string[] {
  const urls = new Set<string>();
  if (story.theme?.src) urls.add(story.theme.src);

  for (const chapter of story.chapters) {
    for (const paragraph of chapter.paragraphs) {
      const allEffects = [
        ...(paragraph.onEnter ?? []),
        ...(paragraph.onExit ?? []),
        ...(paragraph.timers?.flatMap((t) => t.effects) ?? []),
      ];
      for (const effect of allEffects) {
        if (effect.type === "playSound" || effect.type === "changeMusic") {
          urls.add(effect.src);
        }
      }
    }
  }

  return Array.from(urls);
}
```

Style it with Apple-native aesthetics: `-apple-system` font, generous spacing, subtle shadows, clean white/light gray palette. The CSS should make the story card feel tappable with a subtle scale transform on `:active`.

**Step 2: Verify it renders**

Temporarily wire it up in App.tsx with the dummy story. Run `npm run dev`, confirm the selector screen renders with story card.

**Step 3: Commit**

```bash
git add src/components/StorySelector.tsx src/components/StorySelector.css
git commit -m "feat: add story selector screen with audio preloading"
```

---

### Task 10: Reading Experience — Main Container

**Files:**
- Create: `src/components/ReadingExperience.tsx`
- Create: `src/components/ReadingExperience.css`

**Step 1: Implement ReadingExperience**

This is the main reading container that orchestrates chapters, paragraphs, atmosphere, interstitials, and the effect system.

It should:
- Render all chapters sequentially in a scrollable container
- Track which paragraph is currently active
- Manage atmosphere state (updated by effects)
- Show interstitials between chapters when the user scrolls past the last paragraph of a chapter
- Start background music when the experience begins
- Show a thin progress bar at the top
- Provide a way to exit back to the selector (small back arrow, top-left)

Key state:
```ts
const [atmosphere, setAtmosphere] = useState<Atmosphere>(story.chapters[0].atmosphere);
const [activeParagraph, setActiveParagraph] = useState<string | null>(null);
const [currentInterstitial, setCurrentInterstitial] = useState<Interstitial | null>(null);
const [currentMusic, setCurrentMusic] = useState<MusicHandle | null>(null);
```

Wire up the effect context and pass `runEffects` callback to ParagraphBlock components.

Start the story's theme music on mount.

**Step 2: Implement progress bar**

A thin line at the top that fills based on scroll position (scrollTop / scrollHeight). Use a scroll event listener, throttled with requestAnimationFrame.

**Step 3: Verify the full reading flow works**

Run `npm run dev`, select the dummy story, scroll through. Verify:
- Paragraphs highlight as you scroll
- Atmosphere changes when effects fire
- Audio plays (background music + SFX)
- Interstitials appear between chapters
- Progress bar fills as you scroll

**Step 4: Commit**

```bash
git add src/components/ReadingExperience.tsx src/components/ReadingExperience.css
git commit -m "feat: add reading experience container with effect orchestration"
```

---

### Task 11: App Shell — Wire Everything Together

**Files:**
- Modify: `src/App.tsx`
- Create: `src/App.css`
- Create: `src/index.css`

**Step 1: Implement App shell**

Simple two-state app: selector or reading experience.

```tsx
import { useState } from "react";
import { Story } from "./types";
import { dummyStory } from "./data/dummy-story";
import { StorySelector } from "./components/StorySelector";
import { ReadingExperience } from "./components/ReadingExperience";
import { resetFiredOnce } from "./effects/effectRunner";
import "./App.css";

function App() {
  const [activeStory, setActiveStory] = useState<Story | null>(null);

  const handleBack = () => {
    resetFiredOnce();
    setActiveStory(null);
  };

  if (activeStory) {
    return <ReadingExperience story={activeStory} onBack={handleBack} />;
  }

  return <StorySelector stories={[dummyStory]} onSelectStory={setActiveStory} />;
}

export default App;
```

**Step 2: Add global styles in index.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #root {
  height: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Satoshi", "SF Pro Display", "Helvetica Neue", sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background: #0A0A0A;
  color: white;
  overscroll-behavior: none;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
  -webkit-user-select: none;
}
```

**Step 3: Register PWA service worker**

In `src/main.tsx`, add after the React render:

```ts
import { registerSW } from "virtual:pwa-register";
registerSW();
```

**Step 4: Full end-to-end test**

Run: `npm run dev`

Test flow:
1. Selector screen shows with ILi branding and dummy story card
2. Tap story → loading indicator → transitions to reading experience
3. Background music starts
4. Scroll through paragraphs — active one highlights, others dim
5. Sound effects trigger on specific paragraphs
6. Atmosphere shifts on cued paragraphs
7. Interstitials appear between chapters, tap to dismiss
8. Progress bar fills
9. Back button returns to selector

**Step 5: Commit**

```bash
git add src/App.tsx src/App.css src/index.css src/main.tsx
git commit -m "feat: wire up app shell with selector → reading flow"
```

---

### Task 12: Visual Polish — Apple-Native Feel

**Files:**
- Modify: `src/components/StorySelector.css`
- Modify: `src/components/ParagraphBlock.css`
- Modify: `src/components/ReadingExperience.css`
- Modify: `src/components/InterstitialOverlay.css`
- Modify: `src/index.css`

**Step 1: Polish the story selector**

- Large, bold title (34px, weight 700 — like iOS section headers)
- Story card with rounded corners (16px), subtle shadow, cover image
- `:active` state: scale(0.97) with 150ms transition — feels like pressing a real button
- Spacing between cards: 16px
- Safe area padding for notch devices: `env(safe-area-inset-top)`, etc.

**Step 2: Polish the reading experience**

- Paragraph transitions: fade in/out with slight Y translate (10px) for a breathing feel
- Add a subtle gradient at top and bottom of the text area so paragraphs fade at the edges
- Progress bar: 2px height, white with 0.3 opacity, smooth width transition
- Back button: SF Symbol-style chevron, 44x44px tap target, semi-transparent

**Step 3: Polish interstitials**

- iOS modal spring animation (slightly bouncy scale)
- "Tap to continue" text pulses with a slow opacity animation

**Step 4: Add safe area support**

In `index.html`, ensure viewport meta has `viewport-fit=cover`.
In CSS, use `env(safe-area-inset-*)` for padding on notched devices.

**Step 5: Test on mobile viewport**

Run `npm run dev`, open Chrome DevTools, toggle device toolbar to iPhone 14 Pro. Verify everything looks native.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: visual polish — Apple-native typography, spacing, animations"
```

---

### Task 13: Build & Deploy Verification

**Files:**
- No new files

**Step 1: Run production build**

```bash
npm run build
```

Expected: Clean build, no errors. Output in `dist/`.

**Step 2: Preview production build locally**

```bash
npm run preview
```

Open on phone (same network) via `http://<local-ip>:4173`. Verify:
- Full experience works
- Audio plays on mobile
- No loading delays (assets are bundled)

**Step 3: Verify PWA installability**

In Chrome DevTools > Application > Manifest, confirm:
- Manifest is valid
- Service worker is registered
- "Add to Home Screen" criteria met

**Step 4: Deploy to Vercel (optional, for sharing URL with Pierre)**

```bash
npx vercel --prod
```

Or connect the git repo to Vercel for auto-deploys.

**Step 5: Final commit with any deploy config**

```bash
git add -A
git commit -m "chore: production build verification"
```

---

## Summary

| Task | What | Estimated Time |
|------|------|----------------|
| 1 | Project scaffolding | 15 min |
| 2 | Data model + dummy story | 20 min |
| 3 | Audio engine | 20 min |
| 4 | Effect runner | 10 min |
| 5 | Atmosphere layer | 10 min |
| 6 | Paragraph + ScrollTrigger | 25 min |
| 7 | Interstitial overlay | 15 min |
| 8 | Dummy audio assets | 10 min |
| 9 | Story selector screen | 20 min |
| 10 | Reading experience container | 30 min |
| 11 | App shell wiring | 15 min |
| 12 | Visual polish | 30 min |
| 13 | Build & deploy | 15 min |
| **Total** | | **~4 hours** |
