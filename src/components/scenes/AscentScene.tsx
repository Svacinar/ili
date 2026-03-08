import { useEffect, useRef } from "react";

interface Props {
  width: number;
  height: number;
  phase: string;
}

// ── Dust particle ────────────────────────────────────────────────────────────

interface DustParticle {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speedY: number;
  speedX: number;
  distFromCenter: number;
}

function createDustParticles(width: number, height: number, cx: number, cy: number): DustParticle[] {
  const particles: DustParticle[] = [];
  const count = 120;
  for (let i = 0; i < count; i++) {
    // Concentrate particles near center (light shaft)
    const angle = Math.random() * Math.PI * 2;
    const maxRadius = Math.min(width, height) * 0.4;
    const r = Math.pow(Math.random(), 0.6) * maxRadius;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r * 1.5; // stretch vertically
    const distFromCenter = r / maxRadius;
    particles.push({
      x,
      y,
      size: 0.5 + Math.random() * 1.5,
      opacity: (1 - distFromCenter * 0.8) * (0.2 + Math.random() * 0.6),
      speedY: 0.1 + Math.random() * 0.3,
      speedX: (Math.random() - 0.5) * 0.15,
      distFromCenter,
    });
  }
  return particles;
}

// ── Scene renderer ───────────────────────────────────────────────────────────

export function AscentScene({ width, height, phase }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const dustRef = useRef<DustParticle[]>([]);
  const startTimeRef = useRef<number>(0);
  const fadeInRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const cx = width * 0.5;
    const cy = height * 0.4;

    dustRef.current = createDustParticles(width, height, cx, cy);
    startTimeRef.current = performance.now();
    fadeInRef.current = 0;

    // Staircase ring parameters
    const numRings = 14;
    const maxRadiusX = Math.min(width, height) * 0.44;
    const maxRadiusY = maxRadiusX * 0.35; // perspective foreshortening
    const ringData: Array<{
      rx: number;
      ry: number;
      brightness: number;
      lineWidth: number;
    }> = [];

    for (let i = 0; i < numRings; i++) {
      const t = i / (numRings - 1); // 0 = outermost, 1 = innermost
      const scale = 1 - t * 0.85; // rings get smaller toward center
      ringData.push({
        rx: maxRadiusX * scale,
        ry: maxRadiusY * scale,
        brightness: 20 + t * 60, // inner rings brighter
        lineWidth: 2.5 - t * 1.5,
      });
    }

    const render = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000;

      // Fade in over 1.5 seconds
      if (fadeInRef.current < 1) {
        fadeInRef.current = Math.min(1, fadeInRef.current + 0.012);
      }
      const fade = fadeInRef.current;

      // ── 1. Dark background ───────────────────────────────────────────
      ctx.globalAlpha = 1;
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(width, height) * 0.7);
      bgGrad.addColorStop(0, "#1a1510");
      bgGrad.addColorStop(0.3, "#0e0c08");
      bgGrad.addColorStop(1, "#050404");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.globalAlpha = fade;

      // ── 2. Light rays from center ────────────────────────────────────
      const numRays = 24;
      const rayPulse = 0.7 + Math.sin(elapsed * 0.8) * 0.3;
      ctx.save();
      ctx.translate(cx, cy);
      for (let i = 0; i < numRays; i++) {
        const rayAngle = (i / numRays) * Math.PI * 2 + elapsed * 0.02;
        const rayLength = Math.max(width, height) * 0.6;
        const rayWidth = 0.015 + Math.sin(elapsed * 0.5 + i * 1.3) * 0.005;

        ctx.save();
        ctx.rotate(rayAngle);

        const rayGrad = ctx.createLinearGradient(0, 0, rayLength, 0);
        rayGrad.addColorStop(0, `rgba(255, 230, 170, ${0.12 * rayPulse})`);
        rayGrad.addColorStop(0.2, `rgba(255, 220, 150, ${0.05 * rayPulse})`);
        rayGrad.addColorStop(0.6, `rgba(255, 210, 130, ${0.015 * rayPulse})`);
        rayGrad.addColorStop(1, "rgba(255, 200, 120, 0)");

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(rayLength, rayLength * rayWidth);
        ctx.lineTo(rayLength, -rayLength * rayWidth);
        ctx.closePath();
        ctx.fillStyle = rayGrad;
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // ── 3. Central light glow ────────────────────────────────────────
      const lightPulse = 0.8 + Math.sin(elapsed * 1.2) * 0.2;
      ctx.save();
      ctx.globalAlpha = fade;
      const centerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxRadiusX * 0.5);
      centerGrad.addColorStop(0, `rgba(255, 245, 220, ${0.9 * lightPulse})`);
      centerGrad.addColorStop(0.1, `rgba(255, 235, 190, ${0.5 * lightPulse})`);
      centerGrad.addColorStop(0.3, `rgba(255, 220, 160, ${0.15 * lightPulse})`);
      centerGrad.addColorStop(0.6, `rgba(255, 200, 130, ${0.04 * lightPulse})`);
      centerGrad.addColorStop(1, "rgba(255, 180, 100, 0)");
      ctx.fillStyle = centerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, maxRadiusX * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // ── 4. Concentric ellipses (staircase rings) ─────────────────────
      const rotationOffset = elapsed * 2.5; // degrees per second — slow rotation
      const rotRad = (rotationOffset * Math.PI) / 180;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);

      for (let i = 0; i < ringData.length; i++) {
        const ring = ringData[i];
        const b = ring.brightness;
        const t = i / (ringData.length - 1);

        // Main ellipse ring
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${b + 40}, ${b + 30}, ${b}, ${0.3 + t * 0.4})`;
        ctx.lineWidth = ring.lineWidth;
        ctx.stroke();

        // Iron railing spoke segments — radial lines connecting rings
        if (i < ringData.length - 1) {
          const next = ringData[i + 1];
          const numSpokes = 8;
          for (let s = 0; s < numSpokes; s++) {
            const spokeAngle = (s / numSpokes) * Math.PI * 2;
            const x1 = Math.cos(spokeAngle) * ring.rx;
            const y1 = Math.sin(spokeAngle) * ring.ry;
            const x2 = Math.cos(spokeAngle) * next.rx;
            const y2 = Math.sin(spokeAngle) * next.ry;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = `rgba(${b + 20}, ${b + 15}, ${b - 10}, ${0.15 + t * 0.2})`;
            ctx.lineWidth = Math.max(0.5, ring.lineWidth * 0.4);
            ctx.stroke();
          }
        }
      }

      // Spiral railing — a continuous spiral from outer to inner
      ctx.beginPath();
      const spiralSteps = 200;
      for (let s = 0; s <= spiralSteps; s++) {
        const st = s / spiralSteps;
        const scale = 1 - st * 0.85;
        const angle = st * Math.PI * 6; // 3 full turns
        const rx = maxRadiusX * scale;
        const ry = maxRadiusY * scale;
        const px = Math.cos(angle) * rx;
        const py = Math.sin(angle) * ry;
        if (s === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.strokeStyle = "rgba(100, 90, 70, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();

      // ── 5. Ironwork decorative patterns ──────────────────────────────
      // Cross-hatching between some rings to suggest iron lattice
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotRad);
      for (let i = 0; i < ringData.length - 2; i += 3) {
        const ring = ringData[i];
        const next = ringData[i + 2];
        const t = i / ringData.length;
        const numCross = 16;
        for (let c = 0; c < numCross; c++) {
          const a1 = (c / numCross) * Math.PI * 2;
          const a2 = ((c + 0.5) / numCross) * Math.PI * 2;

          ctx.beginPath();
          ctx.moveTo(Math.cos(a1) * ring.rx, Math.sin(a1) * ring.ry);
          ctx.lineTo(Math.cos(a2) * next.rx, Math.sin(a2) * next.ry);
          ctx.strokeStyle = `rgba(80, 70, 55, ${0.08 + t * 0.1})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
      ctx.restore();

      // ── 6. Lens flare — horizontal streak ────────────────────────────
      ctx.save();
      const flareWidth = width * 0.8;
      const flareHeight = height * 0.004;
      const flarePulse = 0.5 + Math.sin(elapsed * 0.9) * 0.5;
      ctx.globalAlpha = fade * 0.25 * flarePulse;
      const flareGrad = ctx.createLinearGradient(cx - flareWidth / 2, 0, cx + flareWidth / 2, 0);
      flareGrad.addColorStop(0, "rgba(255, 240, 200, 0)");
      flareGrad.addColorStop(0.3, "rgba(255, 240, 200, 0.3)");
      flareGrad.addColorStop(0.5, "rgba(255, 250, 230, 1)");
      flareGrad.addColorStop(0.7, "rgba(255, 240, 200, 0.3)");
      flareGrad.addColorStop(1, "rgba(255, 240, 200, 0)");
      ctx.fillStyle = flareGrad;
      ctx.fillRect(cx - flareWidth / 2, cy - flareHeight / 2, flareWidth, flareHeight);

      // Secondary wider, dimmer flare
      ctx.globalAlpha = fade * 0.08 * flarePulse;
      ctx.fillRect(cx - flareWidth / 2, cy - flareHeight * 3, flareWidth, flareHeight * 6);
      ctx.restore();

      // ── 7. Dust particles ────────────────────────────────────────────
      ctx.globalAlpha = fade;
      for (const dust of dustRef.current) {
        // Drift downward
        dust.y += dust.speedY;
        dust.x += dust.speedX;

        // Wrap around
        if (dust.y > height + 10) {
          dust.y = cy - Math.random() * height * 0.3;
          dust.x = cx + (Math.random() - 0.5) * maxRadiusX * 1.5;
        }

        // Brightness based on distance from center light
        const dx = dust.x - cx;
        const dy = dust.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = Math.max(width, height) * 0.4;
        const lightFalloff = Math.max(0, 1 - dist / maxDist);

        const dustOpacity = dust.opacity * lightFalloff * (0.7 + Math.sin(elapsed * 2 + dust.x) * 0.3);
        if (dustOpacity < 0.01) continue;

        ctx.beginPath();
        ctx.arc(dust.x, dust.y, dust.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 240, 210, ${dustOpacity})`;
        ctx.fill();

        // Bright dust gets a tiny glow
        if (dustOpacity > 0.3 && dust.size > 1) {
          ctx.beginPath();
          ctx.arc(dust.x, dust.y, dust.size * 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 235, 190, ${dustOpacity * 0.15})`;
          ctx.fill();
        }
      }

      // ── 8. Vignette ─────────────────────────────────────────────────
      ctx.save();
      ctx.globalAlpha = 1;
      const vignetteGrad = ctx.createRadialGradient(cx, cy, maxRadiusX * 0.3, cx, cy, Math.max(width, height) * 0.7);
      vignetteGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
      vignetteGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.3)");
      vignetteGrad.addColorStop(1, "rgba(0, 0, 0, 0.85)");
      ctx.fillStyle = vignetteGrad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      ctx.globalAlpha = 1;
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [width, height]);

  // Handle phase-based opacity via CSS
  const phaseIndex = ["darkness", "particles", "lightburst", "reveal", "hold", "exit"].indexOf(phase);
  const visible = phaseIndex >= 1;
  const exiting = phase === "exit";

  return (
    <canvas
      ref={canvasRef}
      className={`interstitial-scene ${visible ? "visible" : ""} ${exiting ? "exiting" : ""}`}
    />
  );
}
