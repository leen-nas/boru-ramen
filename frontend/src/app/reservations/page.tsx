"use client";

import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import {
  ApiError,
  cancelReservation,
  createReservation,
  getMyReservations,
} from "@/lib/api";
import type { Reservation } from "@/lib/types";
import { TextField } from "@/components/text-field";
import { Skeleton } from "@/components/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { CenteredMessage } from "@/components/centered-message";
import { CalendarIcon, CheckCircleIcon } from "@/components/icons";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function ReservationsPage() {
  const token = useAuthStore((state) => state.token);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [justBooked, setJustBooked] = useState<Reservation | null>(null);

  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [listError, setListError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  async function loadReservations(currentToken: string) {
    try {
      const data = await getMyReservations(currentToken);
      // Soonest upcoming first; the backend already sorts by date/time,
      // this just makes that explicit for anyone reading the component.
      setReservations(
        [...data].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
      );
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : "Couldn't load your reservations.");
    }
  }

  useEffect(() => {
    // See the matching comment in profile/page.tsx: this is the standard
    // fetch-on-mount effect pattern, not the synchronous-setState footgun
    // this rule is meant to catch.
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void loadReservations(token);
    }
  }, [token]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setIsSubmitting(true);
    try {
      const reservation = await createReservation(token, {
        date,
        time,
        partySize: Number(partySize),
        notes: notes || undefined,
      });
      setJustBooked(reservation);
      setNotes("");
      await loadReservations(token);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCancel(id: number) {
    if (!token) return;
    setCancellingId(id);
    try {
      await cancelReservation(token, id);
      await loadReservations(token);
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : "Couldn't cancel that reservation.");
    } finally {
      setCancellingId(null);
    }
  }

  if (!token) {
    return (
      <CenteredMessage
        icon={<CalendarIcon />}
        title="Log in to book a table"
        body="We'll need an account so we can confirm it's really you if plans change."
        action={{ href: "/login", label: "Log in" }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-2xl flex-1 px-6 py-16">
      <div className="mb-10 text-center">
        <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Reservations
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Book a table
        </h1>
        <p className="mt-2 text-muted">
          Dine in and let us handle the rest.
        </p>
      </div>

      {justBooked ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-surface p-6 text-center"
        >
          <CheckCircleIcon className="mx-auto h-8 w-8 text-accent" />
          <h2 className="mt-2 text-lg font-semibold text-foreground">
            You&apos;re booked
          </h2>
          <p className="mt-1 text-sm text-muted">
            {formatDate(justBooked.date)} at {justBooked.time} for{" "}
            {justBooked.partySize} {justBooked.partySize === 1 ? "guest" : "guests"}.
            We&apos;ll confirm shortly. You can track it below.
          </p>
          <button
            onClick={() => setJustBooked(null)}
            className="mt-4 rounded-full border border-border px-5 py-2 text-sm font-medium text-foreground hover:border-accent hover:text-accent active:scale-95"
          >
            Book another table
          </button>
        </motion.div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-border bg-surface p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Date"
              type="date"
              min={todayIsoDate()}
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <TextField
              label="Time"
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
            <TextField
              label="Party size"
              type="number"
              min={1}
              max={20}
              required
              value={partySize}
              onChange={(e) => setPartySize(e.target.value)}
            />
          </div>
          <label className="mt-4 flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-foreground">
              Notes <span className="font-normal text-muted">(optional)</span>
            </span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Window seat, birthday, allergies…"
              rows={2}
              className="resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
            />
          </label>

          {error && <p className="mt-3 text-sm text-accent">{error}</p>}

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.98 }}
            className="mt-5 w-full rounded-full bg-accent py-3 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {isSubmitting ? "Booking..." : "Book table"}
          </motion.button>
        </form>
      )}

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Your reservations
        </h2>
        {listError && <p className="text-sm text-accent">{listError}</p>}
        {reservations === null ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : reservations.length === 0 ? (
          <p className="text-sm text-muted">No reservations yet. Book your first table above.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {reservations.map((reservation) => (
              <li
                key={reservation.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {formatDate(reservation.date)} at {reservation.time}
                  </p>
                  <p className="text-xs text-muted">
                    {reservation.partySize}{" "}
                    {reservation.partySize === 1 ? "guest" : "guests"}
                    {reservation.tableNumber
                      ? ` · Table ${reservation.tableNumber}`
                      : ""}
                    {reservation.notes ? ` · ${reservation.notes}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={reservation.status} />
                  {reservation.status === "pending" && (
                    <button
                      onClick={() => handleCancel(reservation.id)}
                      disabled={cancellingId === reservation.id}
                      className="text-xs font-medium text-muted hover:text-accent disabled:opacity-50"
                    >
                      {cancellingId === reservation.id ? "Cancelling…" : "Cancel"}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function formatDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  // Constructed from parts (not `new Date(isoDate)`) so this reads as the
  // literal calendar date typed in, with no UTC/local timezone shifting.
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}
