import { useEffect, useState, useCallback, useRef } from "react";
import type { Interstitial } from "../types";
import { LighthouseScene } from "./scenes/LighthouseScene";
import { AscentScene } from "./scenes/AscentScene";
import "./InterstitialOverlay.css";

// ── Particle System ──────────────────────────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  brightness: number;
  drift: number;
}

function createParticles(width: number, height: number): Particle[] {
  const particles: Particle[] = [];
  const count = 150;
  for (let i = 0; i < count; i++) {
    const isBright = Math.random() < 0.12;
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: isBright ? 1.5 + Math.random() * 1.5 : 0.8 + Math.random() * 1.2,
      speed: 0.15 + Math.random() * 0.4,
      opacity: isBright ? 0.7 + Math.random() * 0.3 : 0.15 + Math.random() * 0.35,
      brightness: isBright ? 255 : 180 + Math.floor(Math.random() * 55),
      drift: (Math.random() - 0.5) * 0.3,
    });
  }
  return particles;
}

function renderParticles(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);
  for (const p of particles) {
    // Drift upward
    p.y -= p.speed;
    p.x += p.drift;

    // Wrap around
    if (p.y < -10) {
      p.y = height + 10;
      p.x = Math.random() * width;
    }
    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;

    const b = p.brightness;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${b}, ${b}, ${Math.min(255, b + 20)}, ${p.opacity})`;
    ctx.fill();
  }
}

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  interstitial: Interstitial;
  onDismiss: () => void;
}

type Phase = "darkness" | "particles" | "lightburst" | "reveal" | "hold" | "exit";

export function InterstitialOverlay({ interstitial, onDismiss }: Props) {
  const [phase, setPhase] = useState<Phase>("darkness");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const particlesRef = useRef<Particle[]>([]);
  const dismissedRef = useRef(false);

  // Minimum visible time — the animation needs time to breathe
  const MIN_VISIBLE = 4000;
  // Total animation intro time before "hold" phase
  const INTRO_DURATION = 3000;
  // Exit animation total time
  const EXIT_DURATION = 1200;

  // ── Start particle canvas ──────────────────────────────────────────────
  const startParticleLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    particlesRef.current = createParticles(width, height);

    const loop = () => {
      renderParticles(ctx, particlesRef.current, width, height);
      animFrameRef.current = requestAnimationFrame(loop);
    };
    animFrameRef.current = requestAnimationFrame(loop);
  }, []);

  // ── Dismiss handler ────────────────────────────────────────────────────
  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase("exit");
    setTimeout(() => {
      onDismiss();
    }, EXIT_DURATION);
  }, [onDismiss]);

  // ── Choreography timeline ──────────────────────────────────────────────
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const animated = interstitial.type === "animated";

    if (animated) {
      // Animated scenes: start scene early, skip lightburst, delay text reveal
      // Phase 2: Scene starts at 300ms
      timers.push(setTimeout(() => setPhase("particles"), 300));

      // Phase 4: Text reveal at 2000ms (scene handles its own lighting)
      timers.push(setTimeout(() => setPhase("reveal"), 2000));

      // Phase 5: Hold at 3500ms
      timers.push(setTimeout(() => setPhase("hold"), 3500));
    } else {
      // Phase 1: Darkness — already set as initial state
      // Phase 2: Particles emerge at 500ms
      timers.push(setTimeout(() => {
        setPhase("particles");
        startParticleLoop();
      }, 500));

      // Phase 3: Light burst at 1000ms
      timers.push(setTimeout(() => setPhase("lightburst"), 1000));

      // Phase 4: Text/content reveal at 1500ms
      timers.push(setTimeout(() => setPhase("reveal"), 1500));

      // Phase 5: Hold at 3000ms
      timers.push(setTimeout(() => setPhase("hold"), 3000));
    }

    // Auto-dismiss logic
    if (interstitial.duration) {
      const requestedMs = interstitial.duration * 1000;
      const totalVisible = Math.max(requestedMs, MIN_VISIBLE);
      // Auto-dismiss after hold period
      timers.push(setTimeout(() => {
        dismiss();
      }, INTRO_DURATION + Math.max(totalVisible - INTRO_DURATION, 1500)));
    }

    return () => {
      timers.forEach(clearTimeout);
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [interstitial, dismiss, startParticleLoop]);

  // ── Cleanup on unmount ─────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  // ── Tap handler ────────────────────────────────────────────────────────
  const handleTap = () => {
    // Only allow tap-to-dismiss once we've reached at least the hold phase
    if (phase === "hold") {
      dismiss();
    }
  };

  // ── Determine phase-based classes ──────────────────────────────────────
  const phaseIndex = ["darkness", "particles", "lightburst", "reveal", "hold", "exit"].indexOf(phase);
  const showParticles = phaseIndex >= 1 && phase !== "exit";
  const showLightBurst = phaseIndex >= 2;
  const showContent = phaseIndex >= 3;
  const showHint = phase === "hold" && !interstitial.duration;
  const isExiting = phase === "exit";

  // ── Parse animated scene ID and text from content ─────────────────────
  const isAnimated = interstitial.type === "animated";
  let sceneId = "";
  let displayText = "";
  if (isAnimated) {
    const parts = interstitial.content.split("|");
    sceneId = parts[0];
    displayText = parts.slice(1).join("|");
  } else if (interstitial.type === "text") {
    displayText = interstitial.content;
  }

  // ── Split text into words for staggered reveal ─────────────────────────
  const words = displayText ? displayText.split(" ") : [];

  // ── Viewport dimensions for scene components ──────────────────────────
  const [viewportSize, setViewportSize] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const onResize = () => setViewportSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Render the appropriate scene component ────────────────────────────
  const renderScene = () => {
    switch (sceneId) {
      case "lighthouse":
        return <LighthouseScene width={viewportSize.w} height={viewportSize.h} phase={phase} />;
      case "ascent":
        return <AscentScene width={viewportSize.w} height={viewportSize.h} phase={phase} />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`interstitial-overlay ${phase !== "darkness" ? "visible" : ""} ${isExiting ? "exiting" : ""}`}
      onClick={handleTap}
    >
      {/* Black background */}
      <div className="interstitial-bg" />

      {isAnimated ? (
        /* Animated scene replaces particles + light burst */
        renderScene()
      ) : (
        <>
          {/* Particle canvas */}
          <canvas
            ref={canvasRef}
            className={`interstitial-particles ${showParticles ? "visible" : ""} ${isExiting ? "exiting" : ""}`}
          />

          {/* Light burst */}
          <div className={`interstitial-lightburst ${showLightBurst ? "visible" : ""} ${isExiting ? "exiting" : ""}`}>
            <div className="lightburst-core" />
            <div className="lightburst-ring" />
          </div>
        </>
      )}

      {/* Content — text overlay on top of scene or particles */}
      <div className={`interstitial-content ${showContent ? "visible" : ""} ${isExiting ? "exiting" : ""} ${isAnimated ? "interstitial-content--scene" : ""}`}>
        {interstitial.type === "image" && (
          <div className="interstitial-image-wrap">
            <img src={interstitial.content} alt="" className="interstitial-image" />
          </div>
        )}
        {words.length > 0 && (
          <p className="interstitial-text">
            {words.map((word, i) => (
              <span
                key={i}
                className="interstitial-word"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                {word}
              </span>
            ))}
          </p>
        )}
      </div>

      {/* Tap hint */}
      {showHint && (
        <span className="interstitial-hint">Tap to continue</span>
      )}
    </div>
  );
}
