import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--bg-root)] px-5 text-center">
      <section className="max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-400">404</p>
        <h1 className="mt-3 text-3xl font-semibold">This route is not in the crew</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">The page you requested could not be found.</p>
        <Link href="/" className="mt-6 inline-block rounded-lg bg-[var(--accent-primary)] px-5 py-3 text-sm font-semibold">Return home</Link>
      </section>
    </main>
  );
}
