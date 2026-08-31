"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "./text-field";
import type { Category, MenuItem } from "@/lib/types";
import type { MenuItemInput } from "@/lib/api";

function toFormValues(item?: Partial<MenuItem>): {
  name: string;
  description: string;
  price: string;
  image: string;
  tags: string;
  available: boolean;
  categoryId: string;
  spiceLevel: string;
  prepTimeMinutes: string;
  badge: string;
} {
  return {
    name: item?.name ?? "",
    description: item?.description ?? "",
    price: item?.price !== undefined ? String(item.price) : "",
    image: item?.image ?? "",
    tags: item?.tags?.join(", ") ?? "",
    available: item?.available ?? true,
    categoryId: item?.categoryId ? String(item.categoryId) : "",
    spiceLevel: item?.spiceLevel !== undefined ? String(item.spiceLevel) : "0",
    prepTimeMinutes:
      item?.prepTimeMinutes !== undefined && item?.prepTimeMinutes !== null
        ? String(item.prepTimeMinutes)
        : "",
    badge: item?.badge ?? "",
  };
}

// Shared by "add a new dish" and "edit an existing one" on /admin/menu.
export function MenuItemForm({
  categories,
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save item",
}: {
  categories: Category[];
  initial?: Partial<MenuItem>;
  onSubmit: (input: MenuItemInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [values, setValues] = useState(toFormValues(initial));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update<K extends keyof ReturnType<typeof toFormValues>>(
    key: K,
    value: ReturnType<typeof toFormValues>[K],
  ) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const price = Number(values.price);
    const categoryId = Number(values.categoryId);
    if (!values.categoryId || Number.isNaN(categoryId)) {
      setError("Choose a category.");
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setError("Price must be a positive number.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        name: values.name,
        description: values.description || undefined,
        price,
        image: values.image || undefined,
        available: values.available,
        categoryId,
        spiceLevel: Number(values.spiceLevel),
        prepTimeMinutes: values.prepTimeMinutes ? Number(values.prepTimeMinutes) : undefined,
        badge: values.badge || undefined,
        tags: values.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      });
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
          label="Name"
          required
          value={values.name}
          onChange={(e) => update("name", e.target.value)}
        />
        <TextField
          label="Price (USD)"
          type="number"
          min={0.01}
          step={0.01}
          required
          value={values.price}
          onChange={(e) => update("price", e.target.value)}
        />
        <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
          <span className="font-medium text-foreground">
            Description <span className="font-normal text-muted">(optional)</span>
          </span>
          <textarea
            value={values.description}
            onChange={(e) => update("description", e.target.value)}
            rows={2}
            className="resize-none rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Category</span>
          <select
            value={values.categoryId}
            onChange={(e) => update("categoryId", e.target.value)}
            required
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
          >
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <TextField
          label="Tags (comma-separated, optional)"
          placeholder="contains-pork, vegetarian"
          value={values.tags}
          onChange={(e) => update("tags", e.target.value)}
        />
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-foreground">Spice level</span>
          <select
            value={values.spiceLevel}
            onChange={(e) => update("spiceLevel", e.target.value)}
            className="rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
          >
            <option value="0">Not spicy</option>
            <option value="1">Mild</option>
            <option value="2">Medium</option>
            <option value="3">Hot</option>
          </select>
        </label>
        <TextField
          label="Prep time, minutes (optional)"
          type="number"
          min={0}
          placeholder="12"
          value={values.prepTimeMinutes}
          onChange={(e) => update("prepTimeMinutes", e.target.value)}
        />
        <TextField
          label="Badge (optional)"
          placeholder="Best Seller, Chef's Pick, New…"
          value={values.badge}
          onChange={(e) => update("badge", e.target.value)}
        />
        <TextField
          label="Image URL (optional)"
          placeholder="https://…"
          value={values.image}
          onChange={(e) => update("image", e.target.value)}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={values.available}
          onChange={(e) => update("available", e.target.checked)}
          className="h-4 w-4 rounded border-border accent-accent"
        />
        Available on the menu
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
