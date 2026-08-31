"use client";

import { useState, type FormEvent } from "react";
import { TextField } from "./text-field";
import type { Category } from "@/lib/types";
import type { CategoryInput } from "@/lib/api";

export function CategoryForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "Save category",
}: {
  initial?: Partial<Category>;
  onSubmit: (input: CategoryInput) => Promise<void>;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    initial?.displayOrder !== undefined ? String(initial.displayOrder) : "0",
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit({ name, displayOrder: Number(displayOrder) || 0 });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-background p-3"
    >
      <div className="min-w-[10rem] flex-1">
        <TextField
          label="Name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div className="w-28">
        <TextField
          label="Order"
          type="number"
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
        />
      </div>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60"
      >
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-border px-4 py-2.5 text-xs font-medium text-foreground hover:border-accent hover:text-accent"
        >
          Cancel
        </button>
      )}
      {error && <p className="w-full text-sm text-accent">{error}</p>}
    </form>
  );
}
