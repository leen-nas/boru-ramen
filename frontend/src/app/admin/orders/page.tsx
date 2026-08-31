"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { ApiError, getAllOrders, updateOrderStatus } from "@/lib/api";
import type { Order, OrderStatus } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/skeleton";

const STATUS_OPTIONS: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "completed",
  "cancelled",
];

const TABS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const token = useAuthStore((state) => state.token);

  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<OrderStatus | "all">("all");
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function load() {
    if (!token) return;
    try {
      const data = await getAllOrders(token);
      setOrders(
        [...data].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        ),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load orders.");
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see profile/page.tsx for why this is fine
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleStatusChange(order: Order, status: OrderStatus) {
    if (!token) return;
    setUpdatingId(order.id);
    // Optimistic update — this page is meant to be fast during a shift,
    // waiting a full round trip before the dropdown visibly changes would
    // feel laggy for something staff will do dozens of times an hour.
    setOrders((prev) =>
      prev ? prev.map((o) => (o.id === order.id ? { ...o, status } : o)) : prev,
    );
    try {
      await updateOrderStatus(token, order.id, status);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update that order.");
      await load(); // revert on failure
    } finally {
      setUpdatingId(null);
    }
  }

  const counts = useMemo(() => {
    const map = new Map<OrderStatus, number>();
    for (const order of orders ?? []) {
      map.set(order.status, (map.get(order.status) ?? 0) + 1);
    }
    return map;
  }, [orders]);

  const filtered = orders?.filter((order) => tab === "all" || order.status === tab);

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground">Orders</h2>
        <p className="text-sm text-muted">
          Newest first. Change the status dropdown to move an order along.
        </p>
      </div>

      {error && <p className="mb-4 text-sm text-accent">{error}</p>}

      <div className="mb-6 flex gap-1 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              tab === t.value
                ? "border-accent bg-accent text-accent-foreground"
                : "border-border bg-surface text-muted hover:border-accent hover:text-accent"
            }`}
          >
            {t.label}
            {t.value !== "all" && counts.get(t.value) ? ` (${counts.get(t.value)})` : ""}
          </button>
        ))}
      </div>

      {filtered === undefined ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted">No orders in this view.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {filtered.map((order) => (
            <li
              key={order.id}
              className="rounded-xl border border-border bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    Order #{order.id} &middot; {order.user?.name ?? "Unknown customer"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {orderTypeLabel(order)}
                    {order.orderType === "dine_in" && order.tableNumber
                      ? ` · Table ${order.tableNumber}`
                      : ""}
                    {order.orderType === "delivery" && order.deliveryAddress
                      ? ` · ${order.deliveryAddress}`
                      : ""}
                    {" · "}
                    {new Date(order.createdAt).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {order.items
                      .map((item) => `${item.quantity}× ${item.menuItem.name}`)
                      .join(", ")}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    ${order.total.toFixed(2)}
                  </span>
                  <StatusBadge status={order.status} />
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                <span className="text-xs font-medium text-muted">Set status:</span>
                <select
                  value={order.status}
                  disabled={updatingId === order.id}
                  onChange={(e) =>
                    handleStatusChange(order, e.target.value as OrderStatus)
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
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function orderTypeLabel(order: Order): string {
  switch (order.orderType) {
    case "dine_in":
      return "Dine in";
    case "pickup":
      return "Pickup";
    case "delivery":
      return "Delivery";
  }
}
