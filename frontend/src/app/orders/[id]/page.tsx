"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { useAuthStore } from "@/store/auth-store";
import { ApiError, getOrder } from "@/lib/api";
import { ORDER_STATUS_STEPS, type Order, type OrderStatus } from "@/lib/types";
import { Skeleton } from "@/components/skeleton";
import { CenteredMessage } from "@/components/centered-message";
import { CheckIcon, LockIcon, XCircleIcon } from "@/components/icons";

const STEP_LABELS: Record<OrderStatus, string> = {
  pending: "Order placed",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Completed",
  cancelled: "Cancelled",
};

// Terminal states: once here, the order won't change again, so polling
// for fresher status would just be wasted requests.
const TERMINAL_STATUSES: OrderStatus[] = ["completed", "cancelled"];
const POLL_INTERVAL_MS = 6000;

export default function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params.id);
  const token = useAuthStore((state) => state.token);

  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!token || Number.isNaN(orderId)) return;

    let cancelled = false;

    async function poll() {
      try {
        const data = await getOrder(token!, orderId);
        if (cancelled) return;
        setOrder(data);
        setError(null);
        if (TERMINAL_STATUSES.includes(data.status) && pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiError ? err.message : "Couldn't load this order.");
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
      }
    }

    void poll();
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [token, orderId]);

  if (!token) {
    return (
      <CenteredMessage
        icon={<LockIcon />}
        title="Log in to view this order"
        action={{ href: "/login", label: "Log in" }}
      />
    );
  }

  if (error) {
    return (
      <CenteredMessage
        icon={<XCircleIcon />}
        title={error}
        action={{ href: "/profile", label: "Back to your orders" }}
      />
    );
  }

  if (!order) {
    return (
      <div className="mx-auto w-full max-w-xl flex-1 px-6 py-16">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-6 h-24 w-full" />
        <Skeleton className="mt-4 h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-6 py-16">
      <div className="mb-8 text-center">
        <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          Order #{order.id}
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {order.status === "cancelled" ? "Order cancelled" : "Tracking your order"}
        </h1>
      </div>

      {order.status === "cancelled" ? (
        <div className="rounded-2xl border border-border bg-surface p-6 text-center">
          <XCircleIcon className="mx-auto h-8 w-8 text-accent" />
          <p className="mt-2 text-sm text-muted">
            This order was cancelled. If that&apos;s unexpected, give us a
            call and we&apos;ll sort it out.
          </p>
        </div>
      ) : (
        <StatusStepper status={order.status} />
      )}

      <div className="mt-10 rounded-2xl border border-border bg-surface p-6">
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          Order details
        </h2>
        <dl className="grid grid-cols-2 gap-y-2 text-sm">
          <dt className="text-muted">Type</dt>
          <dd className="text-right text-foreground">{orderTypeLabel(order)}</dd>
          {order.orderType === "dine_in" && order.tableNumber && (
            <>
              <dt className="text-muted">Table</dt>
              <dd className="text-right text-foreground">{order.tableNumber}</dd>
            </>
          )}
          {order.orderType === "delivery" && order.deliveryAddress && (
            <>
              <dt className="text-muted">Delivering to</dt>
              <dd className="text-right text-foreground">{order.deliveryAddress}</dd>
            </>
          )}
          <dt className="text-muted">Contact</dt>
          <dd className="text-right text-foreground">{order.contactPhone}</dd>
          <dt className="text-muted">Placed</dt>
          <dd className="text-right text-foreground">
            {new Date(order.createdAt).toLocaleString("en-US", {
              month: "short",
              day: "numeric",
              hour: "numeric",
              minute: "2-digit",
            })}
          </dd>
        </dl>

        <ul className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between text-sm">
              <span className="text-muted">
                {item.quantity}&times; {item.menuItem.name}
              </span>
              <span className="text-foreground">
                ${(item.priceAtOrder * item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold text-foreground">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/profile" className="text-sm font-medium text-accent hover:text-accent-hover">
          &larr; Back to your account
        </Link>
      </div>
    </div>
  );
}

function StatusStepper({ status }: { status: OrderStatus }) {
  const currentIndex = ORDER_STATUS_STEPS.indexOf(status);

  return (
    <div className="flex items-center">
      {ORDER_STATUS_STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <motion.div
                // Keyed on the status itself so this only replays its
                // settle-in once, right when a step actually becomes
                // current (e.g. the next poll finds it "preparing") —
                // not a continuous loop the whole time it's current.
                key={isCurrent ? status : step}
                initial={isCurrent ? { scale: 1.25, opacity: 0.5 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 18 }}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-semibold ${
                  isDone
                    ? "border-accent bg-accent text-accent-foreground"
                    : isCurrent
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-surface text-muted"
                }`}
              >
                {isDone ? <CheckIcon className="h-4 w-4" /> : index + 1}
              </motion.div>
              <span
                className={`text-center text-[11px] font-medium ${
                  isDone || isCurrent ? "text-foreground" : "text-muted"
                }`}
              >
                {STEP_LABELS[step]}
              </span>
            </div>
            {index < ORDER_STATUS_STEPS.length - 1 && (
              <div className="mx-1 mb-5 h-0.5 flex-1 overflow-hidden rounded-full bg-border">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: isDone ? "100%" : "0%" }}
                  transition={{ duration: 0.5 }}
                  className="h-full bg-accent"
                />
              </div>
            )}
          </div>
        );
      })}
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
