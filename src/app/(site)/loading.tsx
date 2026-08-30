export default function Loading() {
  return (
    <div className="mx-auto max-w-[110rem] px-5 pt-40 sm:px-8">
      <div className="h-3 w-24 animate-pulse bg-ink-line" />
      <div className="mt-8 h-16 w-2/3 animate-pulse bg-ink-line" />
      <div className="mt-20 grid gap-8 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-[4/3] w-full animate-pulse bg-ink-line" />
        ))}
      </div>
    </div>
  );
}
