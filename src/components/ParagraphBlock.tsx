import { useRef, useCallback } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Paragraph, Effect } from "../types";
import "./ParagraphBlock.css";

interface Props {
  paragraph: Paragraph;
  isActive: boolean;
  scroller: HTMLElement | null;
  onEnterViewport: (id: string) => void;
  onExitViewport: (id: string) => void;
  onEffects: (effects: Effect[], keyPrefix: string) => void;
}

export function ParagraphBlock({ paragraph, isActive, scroller, onEnterViewport, onExitViewport, onEffects }: Props) {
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
      scroller: scroller || undefined,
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
  }, { scope: ref, dependencies: [paragraph, scroller] });

  return (
    <div
      ref={ref}
      data-paragraph-id={paragraph.id}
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
