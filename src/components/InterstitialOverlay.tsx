import { useEffect, useState, useCallback } from "react";
import type { Interstitial } from "../types";
import "./InterstitialOverlay.css";

interface Props {
  interstitial: Interstitial;
  onDismiss: () => void;
}

export function InterstitialOverlay({ interstitial, onDismiss }: Props) {
  const [visible, setVisible] = useState(false);

  const dismiss = useCallback(() => {
    setVisible(false);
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
