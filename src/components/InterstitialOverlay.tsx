import { useEffect, useState, useCallback } from "react";
import type { Interstitial } from "../types";
import "./InterstitialOverlay.css";

interface Props {
  interstitial: Interstitial;
  onDismiss: () => void;
}

export function InterstitialOverlay({ interstitial, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  const dismiss = useCallback(() => {
    setExiting(true);
    setTimeout(onDismiss, 500); // wait for exit animation
  }, [onDismiss]);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));

    if (interstitial.duration) {
      const timer = setTimeout(dismiss, interstitial.duration * 1000);
      return () => clearTimeout(timer);
    }
  }, [interstitial, dismiss]);

  const handleTap = () => {
    if (!interstitial.duration) {
      dismiss();
    }
  };

  const overlayClass = [
    "interstitial-overlay",
    visible ? "visible" : "",
    exiting ? "exiting" : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={overlayClass} onClick={handleTap}>
      <div
        className="interstitial-bg"
        style={interstitial.atmosphere ? {
          backgroundColor: interstitial.atmosphere.backgroundColor,
        } : undefined}
      />
      <div className="interstitial-glow" />
      <div className="interstitial-content">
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
    </div>
  );
}
