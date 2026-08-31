"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "./text-field";
import type { AddressInput } from "@/lib/api";

const EMPTY: AddressInput = {
  label: "",
  area: "",
  street: "",
  building: "",
  floor: "",
  landmark: "",
  isDefault: false,
};

// Accepts a real `Address` as `initial` too — its `floor`/`landmark` are
// `string | null` from the API (vs. `string | undefined` here), so those
// two specifically need widening; the rest of AddressInput's fields are
// never null on either type.
type AddressFormInitial = Partial<
  Omit<AddressInput, "floor" | "landmark">
> & {
  floor?: string | null;
  landmark?: string | null;
};

// Shared by "add a new address" and "edit an existing one" on /profile and
// inline during checkout — Lebanese addresses lean on area + building +
// floor + a landmark rather than a house number, since street numbering
// is often informal.
export function AddressForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save address",
}: {
  initial?: AddressFormInitial;
  onSubmit: (input: AddressInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<AddressInput>({
    ...EMPTY,
    ...initial,
    // Null -> "" so a controlled <input value=...> never receives null
    // (that's a React warning waiting to happen) and so it round-trips
    // through AddressInput's string-only optional fields.
    floor: initial?.floor ?? "",
    landmark: initial?.landmark ?? "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof AddressInput>(key: K, value: AddressInput[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <TextField
          label="Label"
          placeholder="Home, Work…"
          required
          value={values.label}
          onChange={(e) => update("label", e.target.value)}
        />
        <TextField
          label="Area"
          placeholder="Achrafieh, Beirut"
          required
          value={values.area}
          onChange={(e) => update("area", e.target.value)}
        />
        <TextField
          label="Street"
          placeholder="Rue Gouraud"
          required
          value={values.street}
          onChange={(e) => update("street", e.target.value)}
        />
        <TextField
          label="Building"
          placeholder="Azar Building"
          required
          value={values.building}
          onChange={(e) => update("building", e.target.value)}
        />
        <TextField
          label="Floor (optional)"
          placeholder="3rd floor"
          value={values.floor}
          onChange={(e) => update("floor", e.target.value)}
        />
        <TextField
          label="Landmark (optional)"
          placeholder="Next to Souk el Tayeb"
          value={values.landmark}
          onChange={(e) => update("landmark", e.target.value)}
        />
      </div>
      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={values.isDefault ?? false}
          onChange={(e) => update("isDefault", e.target.checked)}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        Set as default address
      </label>

      {error && <p className="text-sm text-accent">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60"
        >
          {isSubmitting ? "Saving..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-border px-4 py-2 text-xs font-medium text-foreground hover:border-accent hover:text-accent"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
