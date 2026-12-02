import type { ReactNode } from "react";

/** Sticky white header bar with a hairline border. */
export function HeaderShell({ children }: { children: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/85">
      {children}
    </header>
  );
}
