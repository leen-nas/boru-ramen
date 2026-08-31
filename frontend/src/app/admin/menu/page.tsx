"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import {
  ApiError,
  createCategory,
  createMenuItem,
  deleteCategory,
  deleteMenuItem,
  getCategories,
  getMenuItems,
  updateCategory,
  updateMenuItem,
} from "@/lib/api";
import type { CategoryInput, MenuItemInput } from "@/lib/api";
import type { Category, MenuItem } from "@/lib/types";
import { MenuItemForm } from "@/components/menu-item-form";
import { CategoryForm } from "@/components/category-form";
import { Skeleton } from "@/components/skeleton";

export default function AdminMenuPage() {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  // Menu writes (POST/PUT/DELETE /menu and /categories) are admin-only on
  // the backend — staff can still open this page to see the menu, but
  // every write control is hidden rather than shown-then-403'd.
  const isAdmin = user?.role === "admin";

  const [categories, setCategories] = useState<Category[] | null>(null);
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [isAddingItem, setIsAddingItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [showCategories, setShowCategories] = useState(false);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);

  async function load() {
    try {
      const [cats, menu] = await Promise.all([getCategories(), getMenuItems()]);
      setCategories(cats);
      setItems(menu.data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load the menu.");
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see profile/page.tsx for why this is fine
    void load();
  }, []);

  async function handleCreateItem(input: MenuItemInput) {
    if (!token) return;
    await createMenuItem(token, input);
    setIsAddingItem(false);
    await load();
  }

  async function handleUpdateItem(id: number, input: MenuItemInput) {
    if (!token) return;
    await updateMenuItem(token, id, input);
    setEditingItemId(null);
    await load();
  }

  async function handleToggleAvailable(item: MenuItem) {
    if (!token) return;
    setItems((prev) =>
      prev
        ? prev.map((i) => (i.id === item.id ? { ...i, available: !i.available } : i))
        : prev,
    );
    try {
      await updateMenuItem(token, item.id, { available: !item.available });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't update availability.");
      await load(); // revert the optimistic flip on failure
    }
  }

  async function handleDeleteItem(item: MenuItem) {
    if (!token) return;
    if (!confirm(`Delete "${item.name}"? This can't be undone.`)) return;
    try {
      await deleteMenuItem(token, item.id);
      await load();
    } catch (err) {
      // Most likely a 409 — the item still appears in past orders. That's
      // exactly the case worth surfacing clearly rather than a generic
      // failure toast.
      setError(err instanceof ApiError ? err.message : "Couldn't delete that item.");
    }
  }

  async function handleCreateCategory(input: CategoryInput) {
    if (!token) return;
    await createCategory(token, input);
    setIsAddingCategory(false);
    await load();
  }

  async function handleUpdateCategory(id: number, input: CategoryInput) {
    if (!token) return;
    await updateCategory(token, id, input);
    setEditingCategoryId(null);
    await load();
  }

  async function handleDeleteCategory(category: Category) {
    if (!token) return;
    if (!confirm(`Delete category "${category.name}"?`)) return;
    try {
      await deleteCategory(token, category.id);
      await load();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't delete that category.",
      );
    }
  }

  const categoriesById = new Map((categories ?? []).map((c) => [c.id, c]));

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-foreground">Menu items</h2>
          <p className="text-sm text-muted">
            {isAdmin
              ? "Add, edit, or retire dishes."
              : "View only. Ask an admin for changes."}
          </p>
        </div>
        {isAdmin && !isAddingItem && (
          <button
            onClick={() => setIsAddingItem(true)}
            className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover"
          >
            + Add item
          </button>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-accent">{error}</p>}

      {isAddingItem && categories && (
        <div className="mb-6">
          <MenuItemForm
            categories={categories}
            onSubmit={handleCreateItem}
            onCancel={() => setIsAddingItem(false)}
            submitLabel="Add item"
          />
        </div>
      )}

      {items === null || categories === null ? (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </div>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted">No menu items yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-background text-xs text-muted uppercase">
                <th className="px-4 py-3 font-medium">Item</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Spice</th>
                <th className="px-4 py-3 font-medium">Prep</th>
                <th className="px-4 py-3 font-medium">Badge</th>
                <th className="px-4 py-3 font-medium">Available</th>
                {isAdmin && <th className="px-4 py-3 font-medium">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {items.map((item) =>
                editingItemId === item.id ? (
                  <tr key={item.id}>
                    <td colSpan={isAdmin ? 8 : 7} className="p-3">
                      <MenuItemForm
                        categories={categories}
                        initial={item}
                        onSubmit={(input) => handleUpdateItem(item.id, input)}
                        onCancel={() => setEditingItemId(null)}
                        submitLabel="Save changes"
                      />
                    </td>
                  </tr>
                ) : (
                  <tr key={item.id} className="border-b border-border last:border-none">
                    <td className="px-4 py-3">
                      <span className="font-medium text-foreground">{item.name}</span>
                      {item.tags.length > 0 && (
                        <span className="ml-2 text-xs text-muted">
                          {item.tags.join(", ")}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {categoriesById.get(item.categoryId)?.name ?? "None"}
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {item.spiceLevel > 0 ? "•".repeat(item.spiceLevel) : "None"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {item.prepTimeMinutes !== null ? `${item.prepTimeMinutes} min` : "None"}
                    </td>
                    <td className="px-4 py-3 text-muted">{item.badge ?? "None"}</td>
                    <td className="px-4 py-3">
                      <label className="inline-flex cursor-pointer items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.available}
                          disabled={!isAdmin}
                          onChange={() => handleToggleAvailable(item)}
                          className="h-4 w-4 rounded border-border accent-accent disabled:opacity-50"
                        />
                        <span className="text-xs text-muted">
                          {item.available ? "Yes" : "No"}
                        </span>
                      </label>
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex gap-3 text-xs font-medium">
                          <button
                            onClick={() => setEditingItemId(item.id)}
                            className="text-muted hover:text-accent"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item)}
                            className="text-muted hover:text-accent"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-10 border-t border-border pt-6">
        <button
          onClick={() => setShowCategories((v) => !v)}
          className="text-sm font-semibold text-foreground hover:text-accent"
        >
          {showCategories ? "▾" : "▸"} Manage categories
        </button>

        {showCategories && (
          <div className="mt-4">
            {isAdmin && !isAddingCategory && (
              <button
                onClick={() => setIsAddingCategory(true)}
                className="mb-3 text-sm font-medium text-accent hover:text-accent-hover"
              >
                + Add category
              </button>
            )}
            {isAddingCategory && (
              <div className="mb-3">
                <CategoryForm
                  onSubmit={handleCreateCategory}
                  onCancel={() => setIsAddingCategory(false)}
                  submitLabel="Add category"
                />
              </div>
            )}

            {categories === null ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <ul className="flex flex-col gap-2">
                {categories.map((category) =>
                  editingCategoryId === category.id ? (
                    <li key={category.id}>
                      <CategoryForm
                        initial={category}
                        onSubmit={(input) => handleUpdateCategory(category.id, input)}
                        onCancel={() => setEditingCategoryId(null)}
                        submitLabel="Save changes"
                      />
                    </li>
                  ) : (
                    <li
                      key={category.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2.5 text-sm"
                    >
                      <span className="text-foreground">
                        {category.name}{" "}
                        <span className="text-xs text-muted">
                          (order {category.displayOrder})
                        </span>
                      </span>
                      {isAdmin && (
                        <div className="flex gap-3 text-xs font-medium">
                          <button
                            onClick={() => setEditingCategoryId(category.id)}
                            className="text-muted hover:text-accent"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(category)}
                            className="text-muted hover:text-accent"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </li>
                  ),
                )}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
