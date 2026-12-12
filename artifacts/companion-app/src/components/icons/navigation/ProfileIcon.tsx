import type { SVGProps } from "react";

export function ProfileIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" {...props}>
      <circle cx="16" cy="9" r="6.2" fill="currentColor" />
      <path d="M3.8 28.5c.6-6.8 5.1-10.8 12.2-10.8s11.6 4 12.2 10.8H3.8Z" fill="currentColor" />
    </svg>
  );
}
