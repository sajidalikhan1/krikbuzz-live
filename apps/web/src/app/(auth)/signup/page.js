
import Link from "next/link";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080d18] px-5 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-8">
        <Link href="/" className="text-xl font-black">
          KRiK<span className="text-emerald-400">BUZZ</span>
        </Link>

        <h1 className="mt-8 text-3xl font-bold">Join the fans</h1>
        <p className="mt-2 text-sm text-slate-400">
          Create your account and experience live cricket.
        </p>

        <p className="mt-8 text-sm text-slate-400">
          The signup form will be connected to the authentication API in the
          next frontend step.
        </p>

        <Link
          href="/login"
          className="mt-6 inline-block text-sm text-emerald-400"
        >
          Already have an account? Login
        </Link>
      </section>
    </main>
  );
}
