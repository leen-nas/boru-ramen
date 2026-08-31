"use client"; // error.tsx must be a Client Component (Next.js requirement)

import { BowlMark } from "@/components/icons";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <BowlMark className="h-9 w-9 text-accent" />
      <h1 className="text-xl font-semibold text-foreground">
        Something went wrong
      </h1>
      <p className="text-sm text-muted">
        We couldn&apos;t reach the kitchen. Make sure the backend server is
        running at{" "}
        <code className="rounded bg-surface px-1 py-0.5">localhost:3000</code>
        , then try again.
      </p>
      <button
        onClick={reset}
        className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover"
      >
        Try again
      </button>
    </div>
  );
}
