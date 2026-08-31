import { HeroGraphic } from "./hero-graphic";

// Plain server component: no interactivity needed here, so no "use
// client". The scroll-to-menu link is a native anchor, no JS required.
//
// Deliberately minimal: eyebrow, headline, one line of subtext, two
// buttons. No hours/location/order-type row here (that's the footer's
// job), no paragraph of backstory. Same light cream background as every
// other section, with a flat top-down bowl icon (vermillion disc, black
// noodle swirl, chopsticks resting at one corner) doing the visual work
// a long paragraph of copy would otherwise have to do.
export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background text-foreground">
      {/* A single warm accent glow, not a literal gradient fill. The
          "no gradients" rule is about decorative fills, not a soft blurred
          light source, which is closer to actual photography lighting. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-20 sm:py-28 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col items-start gap-6">
          <span className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            Ramen &middot; Sides &middot; Drinks
          </span>
          <h1 className="max-w-xl text-5xl font-bold tracking-tight text-foreground sm:text-6xl">
            Broth simmered since sunrise.
          </h1>
          <p className="text-lg font-medium text-foreground/70">
            Five ramen bowls. Done properly.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-4">
            <a
              href="#menu"
              className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground transition-all hover:bg-accent-hover active:scale-95"
            >
              View the menu
            </a>
            <a
              href="/reservations"
              className="rounded-full border border-foreground/25 px-6 py-3 text-sm font-semibold text-foreground transition-all hover:border-accent hover:text-accent active:scale-95"
            >
              Book a table
            </a>
          </div>
        </div>

        <div className="mx-auto w-full max-w-sm lg:max-w-none">
          <HeroGraphic className="h-auto max-h-[28rem] w-full" />
        </div>
      </div>
    </section>
  );
}
