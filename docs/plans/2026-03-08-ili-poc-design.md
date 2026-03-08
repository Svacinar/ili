# ILi POC — Design Document

## Context

Pierre (playwright, referred by Théo) is building "ILi" — an immersive reading experience syncing text, sound, and visuals. He currently demos via Figma which requires him to manually click through. He needs a self-running mobile web app he can hand to investors on his phone. Throwaway POC, not scalable. Targeting April 2026 for first pitches.

## Success Criterion

Pierre hands his phone to an investor, walks away. The experience runs itself.

## Architecture

### Stack

- React 18 + TypeScript
- Vite (build + dev server)
- GSAP + ScrollTrigger (scroll-triggered events + timelines)
- Web Audio API (audio engine)
- PWA (manifest + service worker for offline)
- CSS variables + transitions (atmosphere, theming)
- No component library — all custom
- Deploy: Vercel or Netlify (static build, free tier)

### Layer Stack (bottom to top)

1. **Atmosphere Layer** — fixed, full-screen background (color/image, CSS transitions)
2. **Text Layer** — scrollable, paragraphs with Apple Music lyrics-style highlighting
3. **Interstitial Layer** — fixed overlay, full-screen takeover between chapters

### Two App States

1. **Story Selector Screen** — clean, minimal. Cover image, title, "Start Reading" button. Doubles as audio-unlock gesture. May include "coming soon" placeholders to sell the product vision.
2. **Reading Experience** — full-screen immersive scroll.

## Interaction Model

**Primary: scroll-driven.** User scrolls through text at their own pace. Effects trigger based on which paragraph is in the viewport.

**Secondary: time-triggered.** Some effects fire N seconds after a paragraph enters the viewport. Timer cancels if user scrolls past before it fires.

### Trigger Types

- **onEnter** — paragraph enters viewport → effects fire
- **onExit** — paragraph leaves viewport → effects fire
- **timers** — paragraph enters viewport → delay → effects fire (cancelled on exit)

### Effect Types

- `playSound` — play a sound effect (one-shot)
- `stopSound` — stop a sound, optional fade out
- `changeMusic` — crossfade to a new background track
- `atmosphere` — change background color/image with CSS transition
- `textStyle` — change text styling (color, size, weight, animation)
- `haptic` — vibration feedback (light/medium/heavy)

## Data Model

Single typed data file per story. All content hardcoded — no CMS, no API.

```ts
interface Story {
  id: string;
  title: string;
  cover: string;
  theme: { src: string; loop: boolean };
  chapters: Chapter[];
}

interface Chapter {
  id: string;
  title?: string;
  atmosphere: Atmosphere;
  paragraphs: Paragraph[];
  interstitial?: Interstitial;
}

interface Paragraph {
  id: string;
  text: string;
  style?: TextStyle;
  onEnter?: Effect[];
  onExit?: Effect[];
  timers?: TimerTrigger[];
}

interface TimerTrigger {
  delay: number; // seconds
  effects: Effect[];
}

type Effect =
  | { type: "playSound"; src: string; volume?: number; once?: boolean }
  | { type: "stopSound"; src: string; fadeOut?: number }
  | { type: "changeMusic"; src: string; crossfade?: number }
  | { type: "atmosphere"; atmosphere: Atmosphere }
  | { type: "textStyle"; style: TextStyle }
  | { type: "haptic"; pattern: "light" | "medium" | "heavy" }

interface Atmosphere {
  backgroundColor?: string;
  backgroundImage?: string;
  opacity?: number;
  transition?: number; // seconds
}

interface TextStyle {
  color?: string;
  fontSize?: string;
  fontWeight?: string;
  fontStyle?: string;
  animation?: string;
}

interface Interstitial {
  type: "image" | "text" | "animated";
  content: string;
  duration?: number;
  atmosphere?: Atmosphere;
}
```

### Example Usage

```ts
{
  id: "p3",
  text: "The room was silent...",
  onEnter: [
    { type: "playSound", src: "/assets/sfx/creak.mp3", volume: 0.3 }
  ],
  timers: [
    { delay: 2, effects: [{ type: "atmosphere", atmosphere: { backgroundColor: "#0d0d1a", transition: 2 } }] }
  ]
}
```

## Audio Engine

- **Init on first user tap** (story selector screen creates AudioContext)
- **Preload all audio** on story start — decode into AudioBuffers before experience begins
- **Music channel** — one track at a time, crossfade via two GainNodes
- **SFX channel** — multiple simultaneous sounds, fire-and-forget
- **Volume control via GainNodes** — smooth fades, no clicks/pops

### Mobile Constraints

- iOS Safari blocks audio until user gesture — story selector tap solves this
- All assets bundled in build — no network requests during experience
- Service worker caches everything for offline use

## Visual Design

**Direction: Apple-native, quiet luxury.** Inspired by Apple Books, Apple Music lyrics view, Apple TV+ opening sequences.

### Typography

- `-apple-system` (SF Pro) on iOS — native font, zero load cost
- Fallback: Satoshi or General Sans on non-Apple devices
- Body text: 22-24px, line-height 1.6-1.7
- Headings: slightly tightened letter-spacing

### Color

- Reading experience: near-black backgrounds (#0A0A0A to #1C1C1E)
- Active paragraph: pure white, full opacity
- Inactive paragraphs: rgba(255,255,255,0.25)
- Atmosphere layer provides color per story/chapter
- Selector screen: clean white/light gray

### Motion

- Spring-based easing on transitions
- Paragraph opacity: 300-400ms ease-out
- Atmosphere changes: 1-2s CSS transitions
- Interstitials: scale from 0.95 + fade in (iOS modal style)
- No flashy animations — content appears confidently

### Layout

- Full-screen, edge-to-edge atmosphere
- Text: 24-32px horizontal padding
- Generous vertical padding between paragraphs — each feels like its own moment
- Minimal chrome — thin progress indicator at top, nothing else during reading
- `overscroll-behavior: none` — no browser bounce

### PWA

- `display: standalone` — hides browser chrome
- Themed status bar matching atmosphere
- `apple-mobile-web-app-capable`
- Viewport locked, no pinch zoom
- App icon + splash screen with ILi branding

## Open Questions for Scoping Call

1. **Assets delivery** — Pierre exports from Figma. Need: text (broken into paragraphs), audio files (mp3), interstitial images, color/mood annotations per chapter.
2. **Story length** — How many chapters, roughly how many paragraphs? Affects asset count and preload time.
3. **Interstitial complexity** — Static images or something more? Each level adds build time.
4. **"Coming soon" placeholders** — Multiple stories on selector to hint at a product?
5. **Branding** — Does ILi have a logo/wordmark for the PWA icon and selector screen?
6. **Pierre's storyboard handoff** — Annotated text doc: "paragraph X → play sound Y, change mood to Z." Keep it simple.

## Estimate

~3 days of work once all assets are received.
