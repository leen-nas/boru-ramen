import { getCategories, getMenuItems } from "@/lib/api";
import { Hero } from "@/components/hero";
import { MenuSection } from "@/components/menu-section";

// Without this, Next can still prerender "/" once at build time (since
// nothing here reads cookies/headers/searchParams) and serve that frozen
// snapshot to every visitor in production. Stale prices/availability on
// a menu that changes is a real bug, not a nitpick, so force a fresh
// server render on every request instead.
export const dynamic = "force-dynamic";

// Server Component: fetches straight from the NestJS backend at request
// time (no caching, see lib/api.ts) and passes plain data down. No
// loading spinner needed since this renders on the server before the page
// is sent to the browser.
//
// Deliberately minimal: Hero, then straight into the menu. No carousel,
// no About section, no divider graphic in between.
export default async function Home() {
  const [categories, menu] = await Promise.all([
    getCategories(),
    getMenuItems(),
  ]);

  return (
    <>
      <Hero />
      <MenuSection categories={categories} items={menu.data} />
    </>
  );
}
