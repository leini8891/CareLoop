import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-10 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          CareLoop <span className="text-emerald-600">SG</span>
        </h1>
        <p className="mt-3 max-w-xl text-lg text-stone-600">
          Passive wearable signals + a 1-minute multilingual check-in, fused into
          a non-diagnostic care alert for family caregivers.
        </p>
      </div>

      <div className="grid w-full max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
        <Link
          href="/elder"
          className="rounded-3xl border-2 border-emerald-600 bg-emerald-50 p-8 text-center shadow-sm transition hover:shadow-lg"
        >
          <div className="text-6xl">👵</div>
          <div className="mt-4 text-3xl font-bold text-emerald-800">
            年长者 · Elder
          </div>
          <div className="mt-2 text-lg text-emerald-700">
            每日签到 Daily check-in
          </div>
        </Link>
        <Link
          href="/caregiver"
          className="rounded-3xl border-2 border-sky-600 bg-sky-50 p-8 text-center shadow-sm transition hover:shadow-lg"
        >
          <div className="text-6xl">👨‍👩‍👧</div>
          <div className="mt-4 text-3xl font-bold text-sky-800">Caregiver</div>
          <div className="mt-2 text-lg text-sky-700">Family dashboard</div>
        </Link>
      </div>

      <p className="max-w-xl text-center text-sm text-stone-400">
        Hackathon demo · synthetic data only · non-diagnostic · Codex for
        Healthcare — Healthy Longevity
      </p>
    </main>
  );
}
