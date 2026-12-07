import type { ReactNode } from "react";

const paths = {
  pause: <path d="M8 5v14M16 5v14" strokeWidth="2.5" />,
  play: <path d="m8 5 10 7-10 7Z" fill="currentColor" strokeWidth="0" />,
  filter: <><path d="M3 7h6m4 0h8M3 17h10m4 0h4" /><circle cx="11" cy="7" r="2" /><circle cx="15" cy="17" r="2" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.15" /><path d="m15.2 15.2 4.3 4.3" /></>,
  heart: <path d="M20.7 8.5c0 4.2-8.7 9.4-8.7 9.4s-8.7-5.2-8.7-9.4a4.5 4.5 0 0 1 8.7-1.5 4.5 4.5 0 0 1 8.7 1.5Z" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  down: <path d="m6 9 6 6 6-6" />,
  right: <path d="m9 6 6 6-6 6" />,
  left: <path d="m15 6-6 6 6 6" />,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
} satisfies Record<string, ReactNode>;

export function Icon({ name, className = "size-5" }: { name: keyof typeof paths; className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}
