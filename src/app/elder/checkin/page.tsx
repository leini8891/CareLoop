"use client";

// Active multilingual daily check-in — P0 core flow (PRD §6.1.2, §7.2, §11.1).
// 6 questions -> structured extraction preview -> "Today I heard..." confirm
// -> consent -> commit. Voice input uses the browser Web Speech API with a
// text fallback (PRD §12.2); it needs Chrome/Edge and network, no API key.

import Link from "next/link";
import { Suspense, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { QUESTIONS, UI, recapLines, t, type UiLang } from "@/lib/i18n";
import type { CheckinResult } from "@/lib/types";

// Minimal typing for the vendor-prefixed Web Speech API.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
}

function getRecognizer(): SpeechRecognitionLike | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return Ctor ? new Ctor() : null;
}

type Phase = "questions" | "confirm" | "done";

function CheckinFlow() {
  const params = useSearchParams();
  const personaId = params.get("p") ?? "mdm_tan";
  const lang = ((params.get("lang") as UiLang) ?? "zh") satisfies UiLang;

  const [phase, setPhase] = useState<Phase>("questions");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(Array(6).fill(""));
  const [preview, setPreview] = useState<CheckinResult | null>(null);
  const [shared, setShared] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recording, setRecording] = useState(false);
  // Optimistic: support is verified on first tap; unsupported browsers then
  // see the "please type instead" fallback message (PRD §12.2).
  const [voiceSupported, setVoiceSupported] = useState(true);
  const recognizerRef = useRef<SpeechRecognitionLike | null>(null);

  const q = QUESTIONS[step];

  function setAnswer(text: string) {
    setAnswers((prev) => {
      const next = [...prev];
      next[step] = text;
      return next;
    });
  }

  function toggleVoice() {
    if (recording) {
      recognizerRef.current?.stop();
      setRecording(false);
      return;
    }
    const rec = getRecognizer();
    if (!rec) {
      setVoiceSupported(false);
      return;
    }
    recognizerRef.current = rec;
    rec.lang = lang === "zh" ? "zh-CN" : "en-SG";
    rec.continuous = false;
    rec.interimResults = false;
    rec.onresult = (event) => {
      const transcript = Array.from({ length: event.results.length }, (_, i) =>
        event.results[i][0].transcript
      ).join("");
      setAnswers((prev) => {
        const next = [...prev];
        next[step] = (next[step] ? next[step] + " " : "") + transcript;
        return next;
      });
    };
    rec.onend = () => setRecording(false);
    rec.onerror = () => {
      setRecording(false);
      setVoiceSupported(false);
    };
    setRecording(true);
    rec.start();
  }

  async function submit(commit: boolean, consent = true): Promise<CheckinResult | null> {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile_id: personaId,
          language: lang,
          answers,
          commit,
          consent,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? res.statusText);
      return (await res.json()) as CheckinResult;
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      return null;
    } finally {
      setLoading(false);
    }
  }

  async function handleNext() {
    recognizerRef.current?.stop();
    setRecording(false);
    if (step < 5) {
      setStep(step + 1);
      return;
    }
    const result = await submit(false);
    if (result) {
      setPreview(result);
      setPhase("confirm");
    }
  }

  async function handleConsent(share: boolean) {
    const result = await submit(true, share);
    if (result) {
      setPreview(result);
      setShared(share);
      setPhase("done");
    }
  }

  const btnBase =
    "rounded-2xl px-8 py-5 text-2xl font-bold transition active:scale-95 disabled:opacity-40";

  if (phase === "confirm" && preview) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-6 p-6">
        <h1 className="text-4xl font-bold">{t(UI.confirmTitle, lang)}</h1>
        <ul className="flex flex-col gap-3">
          {recapLines(preview.active_checkin, lang).map((line, i) => (
            <li
              key={i}
              className="rounded-2xl bg-white px-5 py-4 text-2xl shadow-sm ring-1 ring-stone-200"
            >
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-2xl font-semibold text-stone-700">
          {t(UI.consentText, lang)}
        </p>
        {error && <p className="text-lg text-red-600">{error}</p>}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => handleConsent(true)}
            disabled={loading}
            className={`${btnBase} bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            {loading ? t(UI.sending, lang) : `✓ ${t(UI.consentYes, lang)} ${personaCaregiver(preview)}`}
          </button>
          <button
            onClick={() => handleConsent(false)}
            disabled={loading}
            className={`${btnBase} bg-white text-stone-600 ring-1 ring-stone-300`}
          >
            {t(UI.consentNo, lang)}
          </button>
          <button
            onClick={() => {
              setPhase("questions");
              setStep(0);
            }}
            className="py-2 text-xl text-stone-400 underline"
          >
            {t(UI.confirmEdit, lang)}
          </button>
        </div>
      </main>
    );
  }

  if (phase === "done" && preview) {
    const isRed = preview.fused_risk.risk_level === "red";
    return (
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
        <div className="text-7xl">{isRed ? "📞" : "💚"}</div>
        <h1 className="text-3xl font-bold leading-snug">
          {shared ? t(UI.doneShared, lang) : t(UI.doneNotShared, lang)}
        </h1>
        {isRed && (
          <p className="rounded-2xl bg-red-50 px-6 py-5 text-2xl leading-snug text-red-800 ring-1 ring-red-200">
            {t(UI.redMessage, lang)}
          </p>
        )}
        <Link
          href={`/elder?p=${personaId}&lang=${lang}`}
          className={`${btnBase} bg-emerald-600 text-white hover:bg-emerald-700`}
        >
          {t(UI.backHome, lang)}
        </Link>
        <p className="text-xs text-stone-400">
          Extraction: {preview.extraction_source === "llm" ? "OpenAI structured output" : "rule-based fallback"} ·
          risk by deterministic rules · synthetic demo
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-5 p-6">
      {/* progress */}
      <div className="flex items-center justify-between">
        <Link href={`/elder?p=${personaId}&lang=${lang}`} className="text-lg text-stone-400 underline">
          ←
        </Link>
        <span className="text-xl font-semibold text-stone-500">
          {lang === "zh"
            ? `第 ${step + 1} 题，共 6 题`
            : `Question ${step + 1} of 6`}
        </span>
      </div>
      <div className="flex gap-2">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className={`h-3 flex-1 rounded-full ${
              i < step ? "bg-emerald-500" : i === step ? "bg-emerald-300" : "bg-stone-200"
            }`}
          />
        ))}
      </div>

      {/* question */}
      <h1 className="mt-4 text-4xl font-bold leading-snug">{t({ en: q.en, zh: q.zh }, lang)}</h1>
      <p className="text-xl text-stone-400">{lang === "zh" ? q.hintZh : q.hintEn}</p>

      {/* voice */}
      <div className="flex flex-col items-center gap-2">
        <button
          onClick={toggleVoice}
          disabled={!voiceSupported}
          className={`flex h-28 w-28 items-center justify-center rounded-full text-5xl transition active:scale-95 ${
            recording ? "recording bg-red-600" : "bg-emerald-600 hover:bg-emerald-700"
          } text-white disabled:bg-stone-300`}
        >
          {recording ? "⏹" : "🎙️"}
        </button>
        <span className="text-lg text-stone-500">
          {!voiceSupported
            ? t(UI.voiceUnavailable, lang)
            : recording
              ? t(UI.listening, lang)
              : t(UI.tapToSpeak, lang)}
        </span>
      </div>

      {/* text input */}
      <textarea
        value={answers[step]}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder={t(UI.typeHere, lang)}
        rows={3}
        className="w-full rounded-2xl border-2 border-stone-300 bg-white p-4 text-2xl focus:border-emerald-500 focus:outline-none"
      />
      {error && <p className="text-lg text-red-600">{error}</p>}

      {/* actions */}
      <div className="mt-auto flex flex-col gap-3">
        <button
          onClick={() => {
            setAnswer(lang === "zh" ? "不知道" : "I don't know");
          }}
          className={`${btnBase} bg-white text-stone-600 ring-1 ring-stone-300`}
        >
          {t(UI.dontKnow, lang)}
        </button>
        <div className="flex gap-3">
          {step > 0 && (
            <button
              onClick={() => setStep(step - 1)}
              className={`${btnBase} flex-1 bg-stone-200 text-stone-700`}
            >
              {t(UI.back, lang)}
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={loading || !answers[step].trim()}
            className={`${btnBase} flex-[2] bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            {loading ? t(UI.sending, lang) : step === 5 ? t(UI.finish, lang) : t(UI.next, lang)}
          </button>
        </div>
      </div>
    </main>
  );
}

function personaCaregiver(result: CheckinResult): string {
  // Single source of truth is personas.ts, carried through the API result.
  // Strip the relationship suffix, e.g. "Mei Ling (daughter)" -> "Mei Ling".
  return result.caregiver_name.replace(/\s*\(.*\)$/, "") || "family";
}

export default function Page() {
  return (
    <Suspense>
      <CheckinFlow />
    </Suspense>
  );
}
