import { useState, type PointerEvent } from "react";
import ageGateScene from "@/assets/age-gate-scene.svg";
import "./NsfwModal.css";

interface NsfwModalProps {
  onConfirm: () => Promise<void>;
  onDecline?: () => void;
}

export function NsfwModal({ onConfirm }: NsfwModalProps) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch" && event.pointerType !== "pen") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--depth-x", `${x * 5}px`);
    event.currentTarget.style.setProperty("--depth-y", `${y * 5}px`);
  };

  const resetDepth = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--depth-x", "0px");
    event.currentTarget.style.setProperty("--depth-y", "0px");
  };

  return (
    <main
      className="age-gate-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Age confirmation"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetDepth}
    >
      <svg className="age-gate-filter-defs" aria-hidden="true" focusable="false">
        <filter id="age-gate-liquid" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.018" numOctaves="2" seed="13" result="liquidNoise">
            <animate attributeName="baseFrequency" values="0.006 0.018;0.008 0.022;0.006 0.018" dur="18s" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="liquidNoise" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <img className="age-gate-scene" src={ageGateScene} alt="" aria-hidden="true" draggable="false" />
      <div className="age-gate-glass" aria-hidden="true" />
      <div className="age-gate-vignette" aria-hidden="true" />

      <h1 className="age-gate-heading">
        <span>ARE</span>
        <span>YOU</span>
        <strong>18+?</strong>
      </h1>

      <button
        className="age-gate-confirm"
        type="button"
        onClick={handleConfirm}
        disabled={loading}
        aria-busy={loading}
        aria-label="Yes, I am 18 or older"
      >
        Yes
      </button>
    </main>
  );
}
