
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      <nav className="flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-12">
        <Link href="/" className="text-2xl font-black tracking-tight">
          KRiK<span className="text-emerald-400">BUZZ</span>
        </Link>

        <Link
          href="/login"
          className="rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
        >
          Login
        </Link>
      </nav>

      <section className="mx-auto flex max-w-5xl flex-col items-center px-6 py-28 text-center">
        <span className="mb-5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-xs font-semibold tracking-widest text-emerald-300">
          REAL-TIME CRICKET EXPERIENCE
        </span>

        <h1 className="text-5xl font-black leading-tight md:text-7xl">
          Every ball.
          <br />
          <span className="text-emerald-400">Every moment.</span>
          <br />
          Live.
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-7 text-slate-400 md:text-lg">
          Follow live cricket, track every delivery, predict the next over,
          compete with fans and ask AI about the match.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Link
            href="/match/demo"
            className="rounded-lg bg-emerald-400 px-6 py-3 font-bold text-slate-950 hover:bg-emerald-300"
          >
            Explore Live Match
          </Link>

          <Link
            href="/signup"
            className="rounded-lg border border-white/20 px-6 py-3 font-semibold hover:bg-white/10"
          >
            Create Account
          </Link>
        </div>

        <p className="mt-16 text-xs text-slate-500">
          KRiKBUZZ LIVE · A real-time cricket match centre
        </p>
      </section>
    </main>
  );
}
