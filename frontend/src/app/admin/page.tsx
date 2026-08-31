"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { ApiError, getAllOrders, getAllReservations, getMenuItems } from "@/lib/api";
import { StatCard } from "@/components/stat-card";
import { Skeleton } from "@/components/skeleton";

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminDashboardPage() {
  const token = useAuthStore((state) => state.token);

  const [todaysOrders, setTodaysOrders] = useState<number | null>(null);
  const [pendingReservations, setPendingReservations] = useState<number | null>(null);
  const [menuItemCount, setMenuItemCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    const today = todayIsoDate();

    Promise.all([getAllOrders(token), getAllReservations(token), getMenuItems()])
      .then(([orders, reservations, menu]) => {
        setTodaysOrders(
          orders.filter((order) => order.createdAt.slice(0, 10) === today).length,
        );
        setPendingReservations(
          reservations.filter((r) => r.status === "pending").length,
        );
        setMenuItemCount(menu.total);
      })
      .catch((err: unknown) =>
        setError(err instanceof ApiError ? err.message : "Couldn't load dashboard data."),
      );
  }, [token]);

  return (
    <div>
      <p className="mb-6 text-sm text-muted">
        A quick look at what&apos;s happening right now.
      </p>

      {error && <p className="mb-4 text-sm text-accent">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {todaysOrders === null ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <StatCard label="Today's orders" value={todaysOrders} href="/admin/orders" />
        )}
        {pendingReservations === null ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <StatCard
            label="Pending reservations"
            value={pendingReservations}
            href="/admin/reservations"
          />
        )}
        {menuItemCount === null ? (
          <Skeleton className="h-24 w-full" />
        ) : (
          <StatCard label="Menu items" value={menuItemCount} href="/admin/menu" />
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <AdminLinkCard
          href="/admin/menu"
          title="Menu management"
          body="Add, edit, or retire dishes and categories."
        />
        <AdminLinkCard
          href="/admin/orders"
          title="Order management"
          body="The kitchen view, see every order and move it along."
        />
        <AdminLinkCard
          href="/admin/reservations"
          title="Reservation management"
          body="See today's bookings, assign tables, confirm or complete."
        />
      </div>
    </div>
  );
}

function AdminLinkCard({
  href,
  title,
  body,
}: {
  href: string;
  title: string;
  body: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-accent"
    >
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <p className="mt-1 text-xs text-muted">{body}</p>
    </Link>
  );
}
