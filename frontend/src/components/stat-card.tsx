import Link from "next/link";

export function StatCard({
  label,
  value,
  href,
}: {
  label: string;
  value: string | number;
  href?: string;
}) {
  const content = (
    <>
      <p className="text-xs font-medium tracking-wide text-muted uppercase">
        {label}
      </p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">
        {value}
      </p>
    </>
  );

  const className =
    "rounded-2xl border border-border bg-surface p-5 transition-colors";

  return href ? (
    <Link href={href} className={`${className} block hover:border-accent`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
