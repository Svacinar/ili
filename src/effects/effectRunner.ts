import type { Effect, Atmosphere, TextStyle } from "../types";
import { playSfx, playMusic, crossfadeMusic, fadeOutAndStop } from "../audio/audioEngine";
import type { MusicHandle } from "../audio/audioEngine";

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
