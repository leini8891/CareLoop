"use client";

// Elder home + watch-style entry mock (PRD §11.1).
// Demo persona switcher is a hackathon aid, not a product feature.

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UI, t, type UiLang } from "@/lib/i18n";

interface ProfileInfo {
  profile_id: string;
  display_name: string;
  preferred_language: "en" | "zh";
  caregiver_name: string;
  wearable_signals: { passive_anomalies: string[]; fall_event_detected: boolean };
  passive_reasons: string[];
}

function ElderHome() {
  const params = useSearchParams();
  const [profiles, setProfiles] = useState<ProfileInfo[]>([]);
  const [personaId, setPersonaId] = useState(params.get("p") ?? "mdm_tan");
  const [lang, setLang] = useState<UiLang>((params.get("lang") as UiLang) ?? "zh");

  useEffect(() => {
    fetch("/api/profiles")
      .then((r) => r.json())
      .then((d) => setProfiles(d.profiles));
  }, []);

  const persona = profiles.find((p) => p.profile_id === personaId);
  const hasAnomaly = (persona?.wearable_signals.passive_anomalies.length ?? 0) > 0;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-6">
      {/* demo controls */}
      <div className="flex items-center justify-between rounded-xl bg-stone-100 px-4 py-2 text-sm text-stone-500">
        <label>
          Demo persona:{" "}
          <select
            className="rounded border border-stone-300 bg-white px-2 py-1"
            value={personaId}
            onChange={(e) => setPersonaId(e.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.profile_id} value={p.profile_id}>
                {p.display_name}
              </option>
            ))}
          </select>
        </label>
        <Link href="/" className="underline">
          exit
        </Link>
      </div>

      {/* language toggle */}
      <div className="flex justify-center gap-3">
        {(["zh", "en"] as UiLang[]).map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`rounded-full px-8 py-3 text-2xl font-semibold transition ${
              lang === l
                ? "bg-emerald-600 text-white"
                : "bg-white text-stone-600 ring-1 ring-stone-300"
            }`}
          >
            {l === "zh" ? "中文" : "English"}
          </button>
        ))}
      </div>

      <div className="text-center">
        <h1 className="text-4xl font-bold">
          {t(UI.elderTitle, lang)} {persona?.display_name ?? ""}
        </h1>
        <p
          className={`mx-auto mt-4 max-w-md rounded-2xl px-5 py-4 text-2xl ${
            hasAnomaly
              ? "bg-amber-100 text-amber-900"
              : "bg-emerald-100 text-emerald-900"
          }`}
        >
          {hasAnomaly ? t(UI.activityHint, lang) : t(UI.allNormalHint, lang)}
        </p>
      </div>

      {/* big check-in button */}
      <Link
        href={`/elder/checkin?p=${personaId}&lang=${lang}`}
        className="mx-auto mt-2 flex h-56 w-56 flex-col items-center justify-center rounded-full bg-emerald-600 text-center text-white shadow-xl transition hover:bg-emerald-700 active:scale-95"
      >
        <span className="text-5xl">🎙️</span>
        <span className="mt-2 px-4 text-3xl font-bold leading-tight">
          {t(UI.startCheckin, lang)}
        </span>
        <span className="mt-1 text-base opacity-80">{t(UI.takesOneMinute, lang)}</span>
      </Link>

      {/* watch-style entry mock */}
      <div className="mt-6 flex flex-col items-center gap-2">
        <span className="text-sm uppercase tracking-wide text-stone-400">
          Watch entry (mock)
        </span>
        <div className="flex h-44 w-40 flex-col items-center justify-between rounded-[2.5rem] border-8 border-stone-800 bg-black p-4 text-center">
          <p className="text-xs leading-snug text-amber-300">
            {t(UI.watchPrompt, lang)}
          </p>
          <Link
            href={`/elder/checkin?p=${personaId}&lang=${lang}`}
            className="w-full rounded-full bg-emerald-500 py-2 text-sm font-bold text-black"
          >
            {t(UI.watchButton, lang)}
          </Link>
        </div>
      </div>

      <p className="mt-auto text-center text-xs text-stone-400">
        Synthetic demo data · non-diagnostic
      </p>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ElderHome />
    </Suspense>
  );
}
