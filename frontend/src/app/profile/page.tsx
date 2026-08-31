"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import {
  ApiError,
  createAddress,
  deleteAddress,
  getAddresses,
  getMyOrders,
  getMyReservations,
  updateAddress,
  updateProfile,
} from "@/lib/api";
import type { AuthUser, Address, Order, Reservation } from "@/lib/types";
import type { AddressInput } from "@/lib/api";
import { TextField } from "@/components/text-field";
import { AddressForm } from "@/components/address-form";
import { StatusBadge } from "@/components/status-badge";
import { Skeleton } from "@/components/skeleton";
import { CenteredMessage } from "@/components/centered-message";
import { UserIcon } from "@/components/icons";

export default function ProfilePage() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  if (!token || !user) {
    return (
      <CenteredMessage
        icon={<UserIcon />}
        title="Log in to view your account"
        action={{ href: "/login", label: "Log in" }}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-16">
      <div className="mb-10">
        <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          My account
        </span>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          {user.name}
        </h1>
        <p className="mt-1 text-sm text-muted">{user.email}</p>
      </div>

      <div className="flex flex-col gap-14">
        <ProfileDetailsSection token={token} user={user} onSaved={updateUser} />
        <AddressesSection token={token} />
        <OrderHistorySection token={token} />
        <ReservationHistorySection token={token} />
      </div>
    </div>
  );
}

// Each section below is a sibling top-level component (not nested inside
// ProfilePage's body) on purpose — a component defined inside another
// component's render function gets a brand new identity every render,
// which makes React unmount + remount it instead of reconciling. Here
// that would wipe out whatever the customer was mid-typing the moment
// ProfilePage re-rendered for an unrelated reason (e.g. a Zustand update
// from another section entirely).

function ProfileDetailsSection({
  token,
  user,
  onSaved,
}: {
  token: string;
  user: AuthUser;
  onSaved: (patch: Partial<AuthUser>) => void;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);
    setSaved(false);
    try {
      const updated = await updateProfile(token, { name, phone });
      onSaved(updated);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">Details</h2>
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2"
      >
        <TextField
          label="Name"
          required
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
        />
        <TextField
          label="Phone"
          placeholder="+961 71 234 567"
          value={phone}
          onChange={(e) => {
            setPhone(e.target.value);
            setSaved(false);
          }}
        />
        <div className="flex items-end gap-3 sm:col-span-2">
          <button
            type="submit"
            disabled={isSaving}
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60"
          >
            {isSaving ? "Saving..." : "Save changes"}
          </button>
          {saved && <span className="text-sm text-emerald-700">Saved.</span>}
        </div>
        {error && <p className="text-sm text-accent sm:col-span-2">{error}</p>}
        {!phone && (
          <p className="text-xs text-muted sm:col-span-2">
            A phone number is required before you can place an order.
            We&apos;ll also ask at checkout if it&apos;s still missing.
          </p>
        )}
      </form>
    </section>
  );
}

function AddressesSection({ token }: { token: string }) {
  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  async function load() {
    try {
      setAddresses(await getAddresses(token));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load addresses.");
    }
  }

  useEffect(() => {
    // Fetch-on-mount is exactly the "synchronize with an external system"
    // case React's own effect guidance calls out as legitimate — the
    // setState calls happen after the awaited fetch resolves, not
    // synchronously during the effect, but the rule can't tell that apart
    // from a genuine cascading-render footgun by static analysis alone.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreate(input: AddressInput) {
    await createAddress(token, input);
    setIsAdding(false);
    await load();
  }

  async function handleUpdate(id: number, input: AddressInput) {
    await updateAddress(token, id, input);
    setEditingId(null);
    await load();
  }

  async function handleDelete(id: number) {
    await deleteAddress(token, id);
    await load();
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Saved addresses
        </h2>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="text-sm font-medium text-accent hover:text-accent-hover"
          >
            + Add address
          </button>
        )}
      </div>

      {error && <p className="mb-3 text-sm text-accent">{error}</p>}

      <div className="flex flex-col gap-3">
        {isAdding && (
          <AddressForm
            onSubmit={handleCreate}
            onCancel={() => setIsAdding(false)}
            submitLabel="Add address"
          />
        )}

        {addresses === null ? (
          <Skeleton className="h-20 w-full" />
        ) : addresses.length === 0 && !isAdding ? (
          <p className="text-sm text-muted">
            No saved addresses yet. Add one to speed up delivery checkout.
          </p>
        ) : (
          addresses.map((address) =>
            editingId === address.id ? (
              <AddressForm
                key={address.id}
                initial={address}
                onSubmit={(input) => handleUpdate(address.id, input)}
                onCancel={() => setEditingId(null)}
                submitLabel="Save changes"
              />
            ) : (
              <div
                key={address.id}
                className="flex items-start justify-between gap-4 rounded-xl border border-border bg-surface p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {address.label}
                    {address.isDefault && (
                      <span className="ml-2 rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-gold-foreground uppercase">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {address.building}
                    {address.floor ? `, ${address.floor}` : ""}, {address.street},{" "}
                    {address.area}
                    {address.landmark ? `, near ${address.landmark}` : ""}
                  </p>
                </div>
                <div className="flex shrink-0 gap-3 text-xs font-medium">
                  <button
                    onClick={() => setEditingId(address.id)}
                    className="text-muted hover:text-accent"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(address.id)}
                    className="text-muted hover:text-accent"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ),
          )
        )}
      </div>
    </section>
  );
}

function OrderHistorySection({ token }: { token: string }) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyOrders(token)
      .then(setOrders)
      .catch((err: unknown) =>
        setError(err instanceof ApiError ? err.message : "Couldn't load your orders."),
      );
  }, [token]);

  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold text-foreground">
        Past orders
      </h2>
      {error && <p className="text-sm text-accent">{error}</p>}
      {orders === null ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : orders.length === 0 ? (
        <p className="text-sm text-muted">
          No orders yet.{" "}
          <Link href="/#menu" className="text-accent hover:text-accent-hover">
            Browse the menu
          </Link>
          .
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                href={`/orders/${order.id}`}
                className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4 transition-colors hover:border-accent"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Order #{order.id} &middot; {orderTypeLabel(order.orderType)}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}{" "}
                    &middot; {order.items.length} item
                    {order.items.length === 1 ? "" : "s"} &middot; $
                    {order.total.toFixed(2)}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ReservationHistorySection({ token }: { token: string }) {
  const [reservations, setReservations] = useState<Reservation[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMyReservations(token)
      .then(setReservations)
      .catch((err: unknown) =>
        setError(err instanceof ApiError ? err.message : "Couldn't load your reservations."),
      );
  }, [token]);

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">
          Past reservations
        </h2>
        <Link
          href="/reservations"
          className="text-sm font-medium text-accent hover:text-accent-hover"
        >
          Book / manage &rarr;
        </Link>
      </div>
      {error && <p className="text-sm text-accent">{error}</p>}
      {reservations === null ? (
        <Skeleton className="h-16 w-full" />
      ) : reservations.length === 0 ? (
        <p className="text-sm text-muted">No reservations yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {reservations.map((reservation) => (
            <li
              key={reservation.id}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-4"
            >
              <div>
                <p className="text-sm font-medium text-foreground">
                  {new Date(`${reservation.date}T00:00:00`).toLocaleDateString(
                    "en-US",
                    { month: "short", day: "numeric", year: "numeric" },
                  )}{" "}
                  at {reservation.time}
                </p>
                <p className="text-xs text-muted">
                  {reservation.partySize}{" "}
                  {reservation.partySize === 1 ? "guest" : "guests"}
                </p>
              </div>
              <StatusBadge status={reservation.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function orderTypeLabel(type: Order["orderType"]): string {
  switch (type) {
    case "dine_in":
      return "Dine in";
    case "pickup":
      return "Pickup";
    case "delivery":
      return "Delivery";
  }
}
