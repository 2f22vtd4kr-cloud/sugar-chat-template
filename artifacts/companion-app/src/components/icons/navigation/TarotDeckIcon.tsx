import type { SVGProps } from "react";

export function TarotDeckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <g transform="rotate(7 20 15)">
        <rect x="12.2" y="3.1" width="15" height="24.8" rx="3.1" fill="currentColor" opacity=".68" />
      </g>
      <g transform="rotate(-7 12 16)">
        <rect x="4.6" y="4.2" width="15" height="24.8" rx="3.1" fill="currentColor" />
      </g>
      <path d="m12.1 10.2 1.4 3.1 3.1 1.4-3.1 1.4-1.4 3.1-1.4-3.1-3.1-1.4 3.1-1.4 1.4-3.1Z" fill="#171719" opacity=".82" />
    </svg>
  );
}
