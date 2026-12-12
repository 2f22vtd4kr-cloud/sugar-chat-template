import type { SVGProps } from "react";

export function ArchiveIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <path d="M7 4.5h18M9 8.5h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M5 12.5h22v13.8a3.2 3.2 0 0 1-3.2 3.2H8.2A3.2 3.2 0 0 1 5 26.3V12.5Z" fill="currentColor" />
      <path d="M11 17.2h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
