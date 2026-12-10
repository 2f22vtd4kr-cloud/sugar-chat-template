import { useState } from "react";
import "./NsfwModal.css";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline?: () => void;
}

/** A restrained age-confirmation gate; the app's visual system is matte monochrome. */
export function NsfwModal({ onConfirm }: NsfwModalProps) {
  const [leaving, setLeaving] = useState(false);

  const handleConfirm = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      (window as any).Telegram?.WebApp?.HapticFeedback?.impactOccurred?.("medium");
    } catch { /* haptics are optional */ }
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      await onConfirm();
    } finally {
      setLeaving(false);
    }
  };

  return (
    <div className={`age-gate${leaving ? " is-leaving" : ""}`} role="dialog" aria-modal="true" aria-labelledby="age-gate-title">
      <div className="age-gate__stage">
        <h1 id="age-gate-title" className="age-gate__title">
          <span>ARE</span>
          <span>YOU</span>
          <span className="age-gate__age">18+?</span>
        </h1>
        <button type="button" className="age-gate__yes" onClick={handleConfirm} disabled={leaving}>YES</button>
      </div>
    </div>
  );
}
