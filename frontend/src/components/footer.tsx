import Link from "next/link";

// Static restaurant info — a real address/phone/hours format grounds the
// site as an actual place rather than a template. Social hrefs are
// placeholders (no real accounts exist yet) but styled/structured as if
// they do.
export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-3">
        <div>
          <span className="text-lg font-bold tracking-tight text-foreground">
            Boru Ramen
          </span>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
            A small ramen counter in Gemmayzeh. Five bowls, a short list of
            sides, broth simmered daily.
          </p>
          <div className="mt-4 flex gap-3">
            {[
              { label: "Instagram", href: "https://instagram.com" },
              { label: "Facebook", href: "https://facebook.com" },
              { label: "WhatsApp", href: "https://wa.me/9611234567" },
            ].map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium tracking-wide text-muted uppercase transition-colors hover:text-accent"
              >
                {social.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.15em] text-muted uppercase">
            Visit
          </h3>
          <address className="mt-3 text-sm leading-relaxed text-foreground not-italic">
            Rue Gouraud, Gemmayzeh
            <br />
            Beirut, Lebanon
          </address>
          <p className="mt-3 text-sm text-foreground">
            <a href="tel:+9611234567" className="hover:text-accent">
              +961 1 234 567
            </a>
          </p>
          <p className="text-sm text-foreground">
            <a href="mailto:hello@boruramen.com" className="hover:text-accent">
              hello@boruramen.com
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold tracking-[0.15em] text-muted uppercase">
            Hours
          </h3>
          <dl className="mt-3 space-y-1 text-sm text-foreground">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Mon &ndash; Sat</dt>
              <dd>12:00 &ndash; 23:00</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Sunday</dt>
              <dd>16:00 &ndash; 23:00</dd>
            </div>
          </dl>
          <Link
            href="/reservations"
            className="mt-4 inline-block text-sm font-medium text-accent hover:text-accent-hover"
          >
            Book a table &rarr;
          </Link>
        </div>
      </div>

      <div className="border-t border-border px-6 py-5 text-center text-xs text-muted">
        &copy; {new Date().getFullYear()} Boru Ramen. All rights reserved.
      </div>
    </footer>
  );
}
