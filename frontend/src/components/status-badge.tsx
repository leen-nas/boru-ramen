import type { OrderStatus, ReservationStatus } from "@/lib/types";

type Status = OrderStatus | ReservationStatus;

// Soft/muted rather than saturated badge colors, to stay in the site's
// quiet palette — these are functional (status semantics), not brand
// colors, so borrowing from Tailwind's neutral scale alongside the design
// tokens is the pragmatic choice rather than inventing bespoke tokens for
// five states that only ever appear as small pills.
const STYLES: Record<Status, string> = {
  pending: "bg-amber-100 text-amber-800",
  preparing: "bg-sky-100 text-sky-800",
  ready: "bg-emerald-100 text-emerald-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  completed: "bg-stone-200 text-stone-700",
  cancelled: "bg-red-100 text-red-700",
};

const LABELS: Record<Status, string> = {
  pending: "Pending",
  preparing: "Preparing",
  ready: "Ready",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STYLES[status]}`}
    >
      {LABELS[status]}
    </span>
  );
}
