export default function LearnLoading() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="h-44 rounded-2xl border border-line bg-surface-raised" />
      <div className="h-6 w-48 rounded bg-line" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-56 rounded-2xl border border-line bg-surface-raised" />
        ))}
      </div>
    </div>
  );
}
