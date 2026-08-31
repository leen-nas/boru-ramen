import Link from "next/link";
import type { ReactNode } from "react";

// Shared "nothing to show here yet" panel — used wherever a page needs to
// explain why it can't render its normal content (not logged in, empty
// cart, order not found, ...) with a single action to resolve it.
export function CenteredMessage({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body?: string;
  action: { href: string; label: string };
}) {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-3 px-6 py-20 text-center">
      <span className="text-accent">{icon}</span>
      <h1 className="text-xl font-semibold text-foreground">{title}</h1>
      {body && <p className="text-sm text-muted">{body}</p>}
      <Link
        href={action.href}
        className="mt-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover"
      >
        {action.label}
      </Link>
    </div>
  );
}
