import type { SVGProps } from "react";

export function ProfileIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <circle cx="16" cy="9" r="6.2" fill="currentColor" />
      <path d="M3.8 28.5v-2.2c0-5.1 4.1-9.2 9.2-9.2h6c5.1 0 9.2 4.1 9.2 9.2v2.2H3.8Z" fill="currentColor" />
    </svg>
  );
}
