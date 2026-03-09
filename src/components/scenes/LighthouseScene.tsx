import { useEffect, useRef } from "react";

interface Props {
  width: number;
  height: number;
  phase: string;
}

// ── Pre-computed star data ────────────────────────────────────────────────────

interface Star {
  x: number;
  y: number;
  size: number;
  baseOpacity: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface FogLayer {
  y: number;
  height: number;
  speed: number;
  opacity: number;
  offset: number;
}

function createStars(width: number, height: number): Star[] {
  const stars: Star[] = [];
  const count = 200;
  for (let i = 0; i < count; i++) {
    const isBright = Math.random() < 0.1;
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.6,
      size: isBright ? 1.2 + Math.random() * 1.0 : 0.5 + Math.random() * 0.8,
      baseOpacity: isBright ? 0.6 + Math.random() * 0.4 : 0.15 + Math.random() * 0.3,
      twinkleSpeed: 0.5 + Math.random() * 2.0,
      twinkleOffset: Math.random() * Math.PI * 2,
    });
  }
  return stars;
}

function createFogLayers(width: number, height: number): FogLayer[] {
  return [
    { y: height * 0.55, height: height * 0.15, speed: 8, opacity: 0.04, offset: 0 },
    { y: height * 0.62, height: height * 0.12, speed: 12, opacity: 0.06, offset: width * 0.3 },
    { y: height * 0.50, height: height * 0.18, speed: 15, opacity: 0.03, offset: width * 0.6 },
    { y: height * 0.45, height: height * 0.10, speed: 20, opacity: 0.025, offset: width * 0.15 },
  ];
}

// ── Scene renderer ───────────────────────────────────────────────────────────

export function LighthouseScene({ width, height, phase }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const starsRef = useRef<Star[]>([]);
  const fogRef = useRef<FogLayer[]>([]);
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

    starsRef.current = createStars(width, height);
    fogRef.current = createFogLayers(width, height);
    startTimeRef.current = performance.now();
    fadeInRef.current = 0;

    // Lighthouse geometry — stocky, realistic coastal lighthouse
    const lhCenterX = width * 0.68;
    const lhBaseWidth = width * 0.18;
    const lhTopWidth = width * 0.10;
    const lhBaseX = lhCenterX - lhBaseWidth * 0.5;
    const lhTopX = lhCenterX - lhTopWidth * 0.5;
    const lhBottom = height * 0.68;
    const lhTop = height * 0.25;
    const galleryWidth = lhTopWidth * 1.5;
    const galleryX = lhCenterX - galleryWidth * 0.5;
    const galleryHeight = height * 0.018;
    const lanternWidth = lhTopWidth * 0.7;
    const lanternX = lhCenterX - lanternWidth * 0.5;
    const lanternTop = lhTop - height * 0.05;
    const lhLightY = lanternTop + height * 0.015;
    const lhLightX = lhCenterX;

    // Cliff geometry
    const cliffY = height * 0.70;

    // Ocean line
    const oceanTop = height * 0.70;

    const render = (now: number) => {
      const elapsed = (now - startTimeRef.current) / 1000;

      // Fade in over 1.5 seconds
      if (fadeInRef.current < 1) {
        fadeInRef.current = Math.min(1, fadeInRef.current + 0.012);
      }
      const fade = fadeInRef.current;

      ctx.globalAlpha = fade;

      // ── 1. Sky gradient ──────────────────────────────────────────────
      const skyGrad = ctx.createLinearGradient(0, 0, 0, oceanTop);
      skyGrad.addColorStop(0, "#04060c");
      skyGrad.addColorStop(0.5, "#080e1a");
      skyGrad.addColorStop(1, "#0c1020");
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, oceanTop);

      // ── 2. Aurora / color shifts ─────────────────────────────────────
      const auroraPhase = elapsed * 0.15;
      const auroraX = width * 0.3 + Math.sin(auroraPhase) * width * 0.2;
      const auroraY = height * 0.15 + Math.cos(auroraPhase * 0.7) * height * 0.05;

      ctx.save();
      ctx.globalAlpha = fade * (0.03 + Math.sin(elapsed * 0.3) * 0.015);
      const auroraGrad = ctx.createRadialGradient(
        auroraX, auroraY, 0,
        auroraX, auroraY, width * 0.4
      );
      auroraGrad.addColorStop(0, "rgba(80, 200, 120, 0.5)");
      auroraGrad.addColorStop(0.4, "rgba(100, 120, 200, 0.3)");
      auroraGrad.addColorStop(0.7, "rgba(140, 80, 180, 0.2)");
      auroraGrad.addColorStop(1, "transparent");
      ctx.fillStyle = auroraGrad;
      ctx.fillRect(0, 0, width, oceanTop);
      ctx.restore();

      // Second aurora band
      ctx.save();
      const aurora2X = width * 0.6 + Math.sin(auroraPhase * 0.8 + 2) * width * 0.15;
      const aurora2Y = height * 0.25 + Math.cos(auroraPhase * 0.5 + 1) * height * 0.04;
      ctx.globalAlpha = fade * (0.02 + Math.sin(elapsed * 0.25 + 1) * 0.01);
      const aurora2Grad = ctx.createRadialGradient(
        aurora2X, aurora2Y, 0,
        aurora2X, aurora2Y, width * 0.3
      );
      aurora2Grad.addColorStop(0, "rgba(60, 180, 160, 0.4)");
      aurora2Grad.addColorStop(0.5, "rgba(120, 80, 200, 0.2)");
      aurora2Grad.addColorStop(1, "transparent");
      ctx.fillStyle = aurora2Grad;
      ctx.fillRect(0, 0, width, oceanTop);
      ctx.restore();

      // ── 3. Stars ─────────────────────────────────────────────────────
      ctx.globalAlpha = fade;
      for (const star of starsRef.current) {
        const twinkle = Math.sin(elapsed * star.twinkleSpeed + star.twinkleOffset);
        const opacity = star.baseOpacity * (0.5 + twinkle * 0.5);
        if (opacity < 0.02) continue;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 230, 255, ${opacity})`;
        ctx.fill();
      }

      // ── 4. Ocean ─────────────────────────────────────────────────────
      const oceanGrad = ctx.createLinearGradient(0, oceanTop, 0, height);
      oceanGrad.addColorStop(0, "#0a0e18");
      oceanGrad.addColorStop(0.3, "#080c16");
      oceanGrad.addColorStop(1, "#050810");
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, oceanTop, width, height - oceanTop);

      // Wave lines
      ctx.globalAlpha = fade;
      for (let w = 0; w < 8; w++) {
        const waveY = oceanTop + (height - oceanTop) * (0.1 + w * 0.12);
        const waveAmplitude = 2 + w * 0.5;
        const waveFreq = 0.008 - w * 0.0003;
        const waveSpeed = elapsed * (0.3 + w * 0.05);
        ctx.beginPath();
        ctx.moveTo(0, waveY);
        for (let x = 0; x <= width; x += 3) {
          const y = waveY + Math.sin(x * waveFreq + waveSpeed) * waveAmplitude
            + Math.sin(x * waveFreq * 2.3 + waveSpeed * 1.3) * waveAmplitude * 0.3;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(140, 160, 200, ${0.04 + w * 0.008})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // ── 5. Lighthouse beam (rotating) ────────────────────────────────
      const beamAngle = (elapsed / 8) * Math.PI * 2; // one rotation per 8 seconds
      const beamLength = Math.max(width, height) * 1.2;
      const beamSpread = 0.12; // half-angle in radians

      // Scene brightness based on beam facing viewer (toward left/center)
      const viewerAngle = Math.PI; // beam pointing left = toward viewer
      let angleDiff = Math.abs(beamAngle % (Math.PI * 2) - viewerAngle);
      if (angleDiff > Math.PI) angleDiff = Math.PI * 2 - angleDiff;
      const sceneBrightness = Math.max(0, 1 - angleDiff / 0.8) * 0.08;

      if (sceneBrightness > 0.001) {
        ctx.save();
        ctx.globalAlpha = fade * sceneBrightness;
        ctx.fillStyle = "rgba(255, 240, 200, 1)";
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // Draw the beam
      ctx.save();
      ctx.translate(lhLightX, lhLightY);
      ctx.rotate(beamAngle);

      const beamGrad = ctx.createLinearGradient(0, 0, beamLength, 0);
      beamGrad.addColorStop(0, "rgba(255, 240, 200, 0.35)");
      beamGrad.addColorStop(0.1, "rgba(255, 235, 180, 0.2)");
      beamGrad.addColorStop(0.4, "rgba(255, 230, 160, 0.06)");
      beamGrad.addColorStop(1, "rgba(255, 220, 140, 0)");

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(beamLength, Math.tan(beamSpread) * beamLength);
      ctx.lineTo(beamLength, -Math.tan(beamSpread) * beamLength);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.globalAlpha = fade;
      ctx.fill();
      ctx.restore();

      // ── 6. Light reflection on water ─────────────────────────────────
      // Map beam angle to a horizontal position on the water
      const reflAngle = beamAngle % (Math.PI * 2);
      // Only show reflection when beam points somewhat downward toward water
      const showReflection =
        (reflAngle > Math.PI * 0.3 && reflAngle < Math.PI * 0.9) ||
        (reflAngle > Math.PI * 1.1 && reflAngle < Math.PI * 1.7);

      if (showReflection) {
        const reflX = lhLightX + Math.cos(reflAngle) * width * 0.3;
        const reflOpacity = 0.12;
        const reflWidth = width * 0.03;

        ctx.save();
        ctx.globalAlpha = fade * reflOpacity;
        const reflGrad = ctx.createLinearGradient(0, oceanTop, 0, height);
        reflGrad.addColorStop(0, "rgba(255, 240, 200, 0.8)");
        reflGrad.addColorStop(0.3, "rgba(255, 230, 180, 0.4)");
        reflGrad.addColorStop(1, "rgba(255, 220, 160, 0)");
        ctx.fillStyle = reflGrad;

        // Shimmering reflection — wavy vertical stripe
        ctx.beginPath();
        ctx.moveTo(reflX - reflWidth, oceanTop);
        for (let y = oceanTop; y <= height; y += 2) {
          const shimmer = Math.sin(y * 0.05 + elapsed * 2) * reflWidth * 0.5;
          ctx.lineTo(reflX - reflWidth + shimmer, y);
        }
        for (let y = height; y >= oceanTop; y -= 2) {
          const shimmer = Math.sin(y * 0.05 + elapsed * 2) * reflWidth * 0.5;
          ctx.lineTo(reflX + reflWidth + shimmer, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ── 7. Cliff / headland ──────────────────────────────────────────
      ctx.globalAlpha = fade;
      ctx.fillStyle = "#0a0c12";
      ctx.beginPath();
      ctx.moveTo(width * 0.52, height);
      ctx.lineTo(width * 0.52, cliffY + height * 0.02);
      // Rocky cliff profile
      ctx.quadraticCurveTo(width * 0.54, cliffY - height * 0.01, width * 0.57, cliffY - height * 0.02);
      ctx.lineTo(width * 0.60, cliffY - height * 0.03);
      ctx.quadraticCurveTo(width * 0.62, cliffY - height * 0.03, width * 0.63, cliffY - height * 0.02);
      ctx.lineTo(width * 0.78, cliffY + height * 0.01);
      ctx.quadraticCurveTo(width * 0.82, cliffY + height * 0.02, width * 0.85, cliffY + height * 0.015);
      ctx.lineTo(width, cliffY + height * 0.03);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // ── 8. Lighthouse silhouette ─────────────────────────────────────
      const lhColor = "#0a0c12";
      ctx.fillStyle = lhColor;

      // Main tower — slightly curved taper
      ctx.beginPath();
      ctx.moveTo(lhBaseX, lhBottom);
      // Left side — subtle inward curve
      ctx.quadraticCurveTo(
        lhBaseX + (lhTopX - lhBaseX) * 0.3, lhBottom + (lhTop - lhBottom) * 0.5,
        lhTopX, lhTop
      );
      ctx.lineTo(lhTopX + lhTopWidth, lhTop);
      // Right side — subtle inward curve
      ctx.quadraticCurveTo(
        lhBaseX + lhBaseWidth - (lhTopX - lhBaseX) * 0.3, lhBottom + (lhTop - lhBottom) * 0.5,
        lhBaseX + lhBaseWidth, lhBottom
      );
      ctx.closePath();
      ctx.fill();

      // Gallery / observation deck (wider than tower top)
      ctx.fillStyle = lhColor;
      ctx.fillRect(galleryX, lhTop - galleryHeight, galleryWidth, galleryHeight);
      // Gallery railing posts
      const railingHeight = height * 0.012;
      ctx.fillRect(galleryX, lhTop - galleryHeight - railingHeight, galleryWidth, height * 0.003);
      // Railing vertical posts
      for (let i = 0; i <= 6; i++) {
        const postX = galleryX + (galleryWidth / 6) * i;
        ctx.fillRect(postX - 0.5, lhTop - galleryHeight - railingHeight, 1, railingHeight);
      }

      // Lantern room (glass enclosure)
      ctx.fillStyle = "#10131c";
      ctx.beginPath();
      ctx.moveTo(lanternX, lhTop - galleryHeight);
      ctx.lineTo(lanternX, lanternTop + height * 0.01);
      ctx.lineTo(lanternX + lanternWidth, lanternTop + height * 0.01);
      ctx.lineTo(lanternX + lanternWidth, lhTop - galleryHeight);
      ctx.closePath();
      ctx.fill();

      // Dome / roof
      ctx.fillStyle = lhColor;
      ctx.beginPath();
      ctx.moveTo(lanternX - width * 0.005, lanternTop + height * 0.01);
      ctx.quadraticCurveTo(
        lhCenterX, lanternTop - height * 0.015,
        lanternX + lanternWidth + width * 0.005, lanternTop + height * 0.01
      );
      ctx.closePath();
      ctx.fill();

      // Finial / lightning rod
      ctx.strokeStyle = lhColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lhCenterX, lanternTop - height * 0.005);
      ctx.lineTo(lhCenterX, lanternTop - height * 0.025);
      ctx.stroke();

      // Horizontal stripes on tower (painted bands)
      ctx.fillStyle = "rgba(20, 24, 35, 0.4)";
      const stripeCount = 3;
      for (let i = 0; i < stripeCount; i++) {
        const t = (i + 1) / (stripeCount + 1);
        const stripeY = lhBottom + (lhTop - lhBottom) * t;
        const stripeLeftX = lhBaseX + (lhTopX - lhBaseX) * t;
        const stripeW = (lhBaseWidth - (lhBaseWidth - lhTopWidth) * t);
        const stripeH = height * 0.015;
        ctx.fillRect(stripeLeftX, stripeY - stripeH / 2, stripeW, stripeH);
      }

      // ── 9. Beam glow at source ───────────────────────────────────────
      ctx.save();
      const glowPulse = 0.7 + Math.sin(elapsed * 1.5) * 0.3;
      const glowGrad = ctx.createRadialGradient(
        lhLightX, lhLightY, 0,
        lhLightX, lhLightY, width * 0.08
      );
      glowGrad.addColorStop(0, `rgba(255, 245, 210, ${0.9 * glowPulse})`);
      glowGrad.addColorStop(0.2, `rgba(255, 235, 180, ${0.4 * glowPulse})`);
      glowGrad.addColorStop(0.5, `rgba(255, 220, 150, ${0.1 * glowPulse})`);
      glowGrad.addColorStop(1, "rgba(255, 210, 130, 0)");
      ctx.globalAlpha = fade;
      ctx.fillStyle = glowGrad;
      ctx.fillRect(lhLightX - width * 0.08, lhLightY - width * 0.08, width * 0.16, width * 0.16);
      ctx.restore();

      // ── 10. Fog layers ───────────────────────────────────────────────
      for (const fog of fogRef.current) {
        ctx.save();
        const fogX = -width + ((elapsed * fog.speed + fog.offset) % (width * 2));
        ctx.globalAlpha = fade * fog.opacity;
        const fogGrad = ctx.createLinearGradient(fogX, 0, fogX + width * 1.5, 0);
        fogGrad.addColorStop(0, "rgba(180, 195, 220, 0)");
        fogGrad.addColorStop(0.2, "rgba(180, 195, 220, 0.5)");
        fogGrad.addColorStop(0.5, "rgba(180, 195, 220, 1)");
        fogGrad.addColorStop(0.8, "rgba(180, 195, 220, 0.5)");
        fogGrad.addColorStop(1, "rgba(180, 195, 220, 0)");
        ctx.fillStyle = fogGrad;
        ctx.fillRect(0, fog.y, width, fog.height);
        ctx.restore();
      }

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
