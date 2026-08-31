"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, createAddress, createOrder, getAddresses } from "@/lib/api";
import type { AddressInput } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore, cartTotal } from "@/store/cart-store";
import { TextField } from "@/components/text-field";
import { AddressForm } from "@/components/address-form";
import { CenteredMessage } from "@/components/centered-message";
import { LockIcon, CartBagIcon } from "@/components/icons";
import type { Address, OrderType } from "@/lib/types";

const ORDER_TYPES: {
  value: OrderType;
  label: string;
  estimate: string;
}[] = [
  { value: "dine_in", label: "Dine in", estimate: "Table service, right away" },
  { value: "pickup", label: "Pickup", estimate: "Ready in about 20 min" },
  { value: "delivery", label: "Delivery", estimate: "Arrives in about 35–45 min" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const lines = useCartStore((state) => state.lines);
  const clearCart = useCartStore((state) => state.clear);

  const [orderType, setOrderType] = useState<OrderType>("dine_in");
  const [tableNumber, setTableNumber] = useState("");
  const [phone, setPhone] = useState("");

  const [addresses, setAddresses] = useState<Address[] | null>(null);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = cartTotal(lines);
  const needsPhone = !user?.phone;

  useEffect(() => {
    if (!token) return;
    getAddresses(token)
      .then((data) => {
        setAddresses(data);
        const preferred = data.find((a) => a.isDefault) ?? data[0];
        if (preferred) setSelectedAddressId(preferred.id);
      })
      .catch(() => setAddresses([]));
  }, [token]);

  async function handleAddAddress(input: AddressInput) {
    if (!token) return;
    const created = await createAddress(token, input);
    setAddresses((prev) => [...(prev ?? []), created]);
    setSelectedAddressId(created.id);
    setIsAddingAddress(false);
  }

  // Not a <form onSubmit>: the "add a new address" section below renders
  // its own <AddressForm>, which is a real <form> — nesting it inside
  // another <form> here would be invalid HTML (and React logs exactly
  // that warning), so this whole page's submission is just a button
  // click instead of native form submission.
  async function handleSubmit() {
    if (!token) return;
    setError(null);

    // These fields' `required` attribute only enforces anything inside a
    // real <form>+submit — since this button isn't one (see the comment
    // above), that validation has to happen here instead.
    if (orderType === "dine_in" && !tableNumber) {
      setError("Enter a table number before placing the order.");
      return;
    }
    if (orderType === "delivery" && !selectedAddressId) {
      setError("Choose a delivery address, or add a new one, before placing the order.");
      return;
    }
    if (needsPhone && !phone) {
      setError("A phone number is required so the kitchen can reach you about this order.");
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await createOrder(token, {
        orderType,
        tableNumber:
          orderType === "dine_in" && tableNumber ? Number(tableNumber) : undefined,
        addressId: orderType === "delivery" ? (selectedAddressId ?? undefined) : undefined,
        contactPhone: needsPhone ? phone : undefined,
        items: lines.map((line) => ({
          menuItemId: line.menuItem.id,
          quantity: line.quantity,
        })),
      });
      if (needsPhone) {
        updateUser({ phone: order.contactPhone });
      }
      clearCart();
      // A real tracking page, not an inline "success!" message — the
      // order's actual current status lives at this URL and keeps
      // updating as the kitchen works through it.
      router.push(`/orders/${order.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!token) {
    return (
      <CenteredMessage
        icon={<LockIcon />}
        title="Log in to check out"
        body="You'll need an account so you (and the kitchen) can track this order."
        action={{ href: "/login", label: "Log in" }}
      />
    );
  }

  if (lines.length === 0) {
    return (
      <CenteredMessage
        icon={<CartBagIcon />}
        title="Your cart is empty"
        body="Add something from the menu before checking out."
        action={{ href: "/#menu", label: "Browse the menu" }}
      />
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col px-6 py-16">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        Checkout
      </h1>

      <div className="mt-8 flex flex-col gap-6">
        <div>
          <span className="text-sm font-medium text-foreground">
            How would you like your order?
          </span>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ORDER_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setOrderType(type.value)}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  orderType === type.value
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-border bg-surface text-foreground hover:border-accent"
                }`}
              >
                <span className="block text-sm font-medium">{type.label}</span>
                <span
                  className={`block text-xs ${
                    orderType === type.value ? "text-accent-foreground/80" : "text-muted"
                  }`}
                >
                  {type.estimate}
                </span>
              </button>
            ))}
          </div>
        </div>

        {orderType === "dine_in" && (
          <TextField
            label="Table number"
            type="number"
            min={1}
            required
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
          />
        )}

        {orderType === "delivery" && (
          <div>
            <span className="text-sm font-medium text-foreground">
              Delivery address
            </span>
            <div className="mt-2 flex flex-col gap-2">
              {addresses === null ? (
                <p className="text-sm text-muted">Loading your addresses…</p>
              ) : (
                addresses.map((address) => (
                  <label
                    key={address.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${
                      selectedAddressId === address.id
                        ? "border-accent bg-accent/5"
                        : "border-border bg-surface hover:border-accent"
                    }`}
                  >
                    <input
                      type="radio"
                      name="addressId"
                      className="mt-1 accent-accent"
                      checked={selectedAddressId === address.id}
                      onChange={() => setSelectedAddressId(address.id)}
                    />
                    <span>
                      <span className="block font-medium text-foreground">
                        {address.label}
                      </span>
                      <span className="block text-xs text-muted">
                        {address.building}
                        {address.floor ? `, ${address.floor}` : ""},{" "}
                        {address.street}, {address.area}
                      </span>
                    </span>
                  </label>
                ))
              )}

              {isAddingAddress ? (
                <AddressForm
                  onSubmit={handleAddAddress}
                  onCancel={() => setIsAddingAddress(false)}
                  submitLabel="Use this address"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsAddingAddress(true)}
                  className="rounded-lg border border-dashed border-border py-2.5 text-sm font-medium text-muted hover:border-accent hover:text-accent"
                >
                  + Add a new address
                </button>
              )}
            </div>
          </div>
        )}

        {needsPhone && (
          <TextField
            label="Phone number"
            type="tel"
            placeholder="+961 71 234 567"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        )}

        <div className="rounded-xl border border-border bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Order summary
          </h2>
          <ul className="flex flex-col gap-2">
            {lines.map((line) => (
              <li
                key={line.menuItem.id}
                className="flex justify-between text-sm text-muted"
              >
                <span>
                  {line.quantity}&times; {line.menuItem.name}
                </span>
                <span>${(line.menuItem.price * line.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-border pt-3 text-sm font-semibold text-foreground">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </div>

        {error && <p className="text-sm text-accent">{error}</p>}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="rounded-full bg-accent py-3 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
        >
          {isSubmitting ? "Placing order..." : `Place order · $${total.toFixed(2)}`}
        </button>
      </div>
    </div>
  );
}
