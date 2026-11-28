/**
 * Small line icons for trust and checkout details. Decorative: always pair
 * them with visible text.
 */
const base = {
  "aria-hidden": true,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function LockIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <rect x="4" y="9" width="12" height="8" rx="1.5" />
      <path d="M7 9V6.5a3 3 0 0 1 6 0V9" />
    </svg>
  );
}

export function TruckIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M2.5 5.5h9v8h-9z" />
      <path d="M11.5 8.5h3l2.5 2.5v2.5h-5.5" />
      <circle cx="6" cy="14.5" r="1.5" />
      <circle cx="14" cy="14.5" r="1.5" />
    </svg>
  );
}

export function ShieldIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="M10 2.5 4 5v4.5c0 3.6 2.6 6.6 6 8 3.4-1.4 6-4.4 6-8V5z" />
      <path d="m7.5 10 1.8 1.8L12.8 8" />
    </svg>
  );
}

export function MailIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1.5" />
      <path d="m3 5.5 7 5 7-5" />
    </svg>
  );
}

export function CheckIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg {...base} className={className}>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" />
    </svg>
  );
}
