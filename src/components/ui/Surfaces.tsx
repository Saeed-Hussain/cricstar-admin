import clsx from "clsx";

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "bg-surface border border-border-subtle rounded-2xl",
        className
      )}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <span className="block text-xs tracking-[0.2em] uppercase text-pitch font-mono mb-1.5">
            {eyebrow}
          </span>
        )}
        <h1 className="font-display text-2xl font-semibold text-text-primary tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-text-secondary text-sm mt-1 max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

const badgeColors: Record<string, string> = {
  green: "bg-pitch-dim text-pitch border-pitch/30",
  red: "bg-red-dim text-red border-red/30",
  gold: "bg-gold-dim text-gold border-gold/30",
  neutral: "bg-elevated text-text-secondary border-border-strong",
};

export function Badge({
  children,
  color = "neutral",
}: {
  children: React.ReactNode;
  color?: "green" | "red" | "gold" | "neutral";
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border",
        badgeColors[color]
      )}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  sub,
  accent = "green",
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  accent?: "green" | "red" | "gold";
}) {
  const bar =
    accent === "green" ? "bg-pitch" : accent === "red" ? "bg-red" : "bg-gold";
  return (
    <Card className="relative overflow-hidden p-5">
      <div className={clsx("absolute top-0 left-0 right-0 h-0.5", bar)} />
      <p className="text-xs uppercase tracking-wide text-text-muted font-medium">
        {label}
      </p>
      <p className="scorenum text-3xl font-semibold text-text-primary mt-2">
        {value}
      </p>
      {sub && <p className="text-xs text-text-secondary mt-1">{sub}</p>}
    </Card>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-6">
      <div className="w-12 h-12 rounded-full bg-elevated border border-border-subtle flex items-center justify-center mb-4">
        <span className="w-2 h-2 rounded-full bg-text-muted" />
      </div>
      <h3 className="font-display text-base font-semibold text-text-primary">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-text-secondary mt-1 max-w-sm">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
