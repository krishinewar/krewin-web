"use client";

export default function ErrorPage({
  reset,
}: {
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--bg-root)] px-5 text-center">
      <section className="max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">KrewIN</p>
        <h1 className="mt-3 text-3xl font-semibold">Something went wrong</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">The page could not be loaded. Please try again.</p>
        <button onClick={reset} className="mt-6 rounded-lg bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold">Try again</button>
      </section>
    </main>
  );
}
