export function PageToolbar({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-2 px-3 py-1.5">{children}</div>;
}
