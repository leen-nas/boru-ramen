"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import {
  ApiError,
  assignTable,
  getAllReservations,
  updateReservationStatus,
} from "@/lib/api";
import type { Reservation, ReservationStatus } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/skeleton";

const STATUS_OPTIONS: ReservationStatus[] = [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
];

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminReservationsPage() {
  const token = useAuthStore((state) => state.token);

  const [date, setDate] = useState(todayIsoDate());
  const [showAllDates, setShowAllDates] = useState(false);
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tableDrafts, setTableDrafts] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  async function load() {
    if (!token) return;
    setError(null);
    try {
      const data = await getAllReservations(token, showAllDates ? undefined : date);
      setReservations(
        [...data].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load reservations.");
    }
  }

  useEffect(() => {
    // Reset to a loading state immediately when the filter changes (date
    // or the "show all" toggle), then re-fetch — see profile/page.tsx for
    // why fetch-on-mount/dep-change tripping this rule is a false positive.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReservations(null);
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, date, showAllDates]);

  async function handleAssignTable(reservation: Reservation) {
    if (!token) return;
    const raw = tableDrafts[reservation.id] ?? String(reservation.tableNumber ?? "");
    const tableNumber = Number(raw);
    if (!raw || Number.isNaN(tableNumber) || tableNumber < 1) {
      setError("Enter a valid table number first.");
      return;
    }
    setSavingId(reservation.id);
    try {
      await assignTable(token, reservation.id, tableNumber);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't assign that table.");
    } finally {
      setSavingId(null);
    }
  }

  async function handleStatusChange(reservation: Reservation, status: ReservationStatus) {
    if (!token) return;
    setSavingId(reservation.id);
    setReservations((prev) =>
      prev
        ? prev.map((r) => (r.id === reservation.id ? { ...r, status } : r))
        : prev,
    );
    try {
      await updateReservationStatus(token, reservation.id, status);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update that reservation.");
      await load();
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Reservations</h2>
        <p className="text-sm text-muted">
          Assign tables and confirm bookings as they come in.
        </p>
      </div>

      {error && <p className="mb-4 text-sm text-accent">{error}</p>}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <span className="font-medium text-foreground">Date</span>
          <input
            type="date"
            value={date}
            disabled={showAllDates}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-50"
          />
        </label>
        <button
          onClick={() => setDate(todayIsoDate())}
          disabled={showAllDates}
          className="text-xs font-medium text-accent hover:text-accent-hover disabled:opacity-50"
        >
          Today
        </button>
        <label className="ml-auto flex items-center gap-2 text-xs text-muted">
          <input
            type="checkbox"
            checked={showAllDates}
            onChange={(e) => setShowAllDates(e.target.checked)}
            className="h-4 w-4 rounded border-border accent-accent"
          />
          Show all dates
        </label>
      </div>

      {reservations === null ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : reservations.length === 0 ? (
        <p className="text-sm text-muted">
          No reservations {showAllDates ? "" : "for this date"}.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reservations.map((reservation) => (
            <li
              key={reservation.id}
              className="rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {formatDate(reservation.date)} at {reservation.time} &middot;{" "}
                    {reservation.user?.name ?? "Unknown customer"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {reservation.partySize}{" "}
                    {reservation.partySize === 1 ? "guest" : "guests"}
                    {reservation.notes ? ` · ${reservation.notes}` : ""}
                  </p>
                </div>
                <StatusBadge status={reservation.status} />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 border-t border-border pt-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted">Table:</span>
                  <input
                    type="number"
                    min={1}
                    placeholder={reservation.tableNumber ? undefined : "Table #"}
                    value={
                      tableDrafts[reservation.id] ??
                      (reservation.tableNumber ? String(reservation.tableNumber) : "")
                    }
                    onChange={(e) =>
                      setTableDrafts((prev) => ({
                        ...prev,
                        [reservation.id]: e.target.value,
                      }))
                    }
                    className="w-16 rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-foreground outline-none focus:border-accent"
                  />
                  <button
                    onClick={() => handleAssignTable(reservation)}
                    disabled={savingId === reservation.id}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent hover:text-accent disabled:opacity-50"
                  >
                    Assign
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted">Status:</span>
                  <select
                    value={reservation.status}
                    disabled={savingId === reservation.id}
                    onChange={(e) =>
                      handleStatusChange(reservation, e.target.value as ReservationStatus)
                    }
                    className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-accent disabled:opacity-50"
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
