import type { Category, MenuItem } from "@/lib/types";
import { categoryBlurb } from "@/lib/category-style";
import { DishCard } from "./dish-card";

// Server component: just groups/lays out data. DishCard (a client
// component) is where the actual interactivity/animation lives — pushing
// "use client" down to the leaves keeps the rest of the tree server-only.
export function MenuSection({
  categories,
  items,
}: {
  categories: Category[];
  items: MenuItem[];
}) {
  const sortedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder,
  );

  return (
    <section id="menu" className="mx-auto max-w-6xl px-6 py-20 scroll-mt-20">
      <div className="mb-10 text-center">
        <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
          The menu
        </span>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Ramen, sides &amp; drinks
        </h2>
        <p className="mt-3 text-muted">
          Everything&apos;s made to order, availability updates in real time.
        </p>
      </div>

      {items.length > 0 && sortedCategories.length > 1 && (
        // Horizontally-scrolling on narrow screens (a thumb can flick
        // through it), a plain inline row once there's room — jump links
        // to each section below, not a separate filtered view.
        <nav className="mb-12 flex gap-2 overflow-x-auto pb-2 sm:justify-center">
          {sortedCategories.map((category) => (
            <a
              key={category.id}
              href={`#category-${category.id}`}
              className="shrink-0 rounded-full border border-border bg-surface px-4 py-1.5 text-sm font-medium text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              {category.name}
            </a>
          ))}
        </nav>
      )}

      {items.length === 0 ? (
        <p className="text-center text-muted">
          The menu is being updated. Check back shortly.
        </p>
      ) : (
        <div className="flex flex-col gap-20">
          {sortedCategories.map((category) => {
            const categoryItems = items.filter(
              (item) => item.categoryId === category.id,
            );
            if (categoryItems.length === 0) return null;

            return (
              <div key={category.id} id={`category-${category.id}`} className="scroll-mt-20">
                <div className="mb-7 flex items-end justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-foreground">
                      {category.name}
                    </h3>
                    <p className="text-sm text-muted">
                      {categoryBlurb(category.name)}
                    </p>
                  </div>
                  <span className="hidden shrink-0 text-xs tracking-wide text-muted sm:inline">
                    {categoryItems.length} dish
                    {categoryItems.length === 1 ? "" : "es"}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryItems.map((item) => (
                    <DishCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
