"use client";

// Caregiver dashboard shell (PRD §11.2).
// Live: latest check-in result via /api/checkin/latest (fed by the elder flow).
// Mock: 7-day trend bars, history button. Owned by the dashboard teammate later.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { CheckinResult, WearableDay } from "@/lib/types";

interface PassiveStatus {
  risk_level: "green" | "amber" | "red";
  alert_priority: string;
  headline: string;
  passive_reasons: string[];
  needs_checkin: boolean;
  fall_response_status: "not_needed" | "pending" | "no_response";
}

interface ProfileInfo {
  profile_id: string;
  display_name: string;
  caregiver_name: string;
  wearable_signals: CheckinResult["wearable_signals"];
  passive_reasons: string[];
  passive_status: PassiveStatus;
  history: WearableDay[];
}

interface WeeklySummary {
  total_checkins: number;
  shared_checkins: number;
  withheld_checkins: number;
  risk_mix: { green: number; amber: number; red: number };
  signals: {
    worse_sleep: number;
    appetite_concern: number;
    low_or_distressed_mood: number;
    medication_concern: number;
    mobility_or_pain: number;
    fall_or_urgent: number;
  };
  headline: string;
}

const RISK_STYLES: Record<string, string> = {
  green: "bg-emerald-100 text-emerald-900 ring-emerald-300",
  amber: "bg-amber-100 text-amber-900 ring-amber-300",
  red: "bg-red-100 text-red-900 ring-red-300",
  none: "bg-stone-100 text-stone-500 ring-stone-200",
};

export default function CaregiverDashboard() {
  const [profiles, setProfiles] = useState<ProfileInfo[]>([]);
  const [selected, setSelected] = useState("mdm_tan");
  const [checkin, setCheckin] = useState<CheckinResult | null>(null);
  const [callScript, setCallScript] = useState("");
  const [gpSummary, setGpSummary] = useState("");
  const [showPanel, setShowPanel] = useState<"none" | "call" | "gp" | "alert">("none");
  const [hasUnshared, setHasUnshared] = useState(false);
  const [checkinHistory, setCheckinHistory] = useState<CheckinResult[]>([]);
  const [weeklySummary, setWeeklySummary] = useState<WeeklySummary | null>(null);
  const [busy, setBusy] = useState(false);

  const loadProfiles = useCallback(() => {
    fetch("/api/profiles")
      .then((r) => r.json())
      .then((d) => setProfiles(d.profiles));
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const loadHistory = useCallback(() => {
    fetch(`/api/checkins?profile_id=${selected}`)
      .then((r) => r.json())
      .then((d) => {
        setCheckinHistory(d.history ?? []);
        setWeeklySummary(d.summary ?? null);
      });
  }, [selected]);

  const loadCheckin = useCallback(() => {
    fetch(`/api/checkin/latest?profile_id=${selected}`)
      .then((r) => r.json())
      .then((d) => {
        setCheckin(d.checkin ?? null);
        setHasUnshared(d.has_unshared_checkin ?? false);
        setCallScript(d.call_script ?? "");
        setGpSummary(d.gp_summary ?? "");
      });
  }, [selected]);

  useEffect(() => {
    loadCheckin();
    loadHistory();
    const timer = setInterval(() => {
      loadCheckin();
      loadHistory();
      loadProfiles(); // keep passive status (e.g. fall escalation) fresh too
    }, 5000);
    return () => clearInterval(timer);
  }, [loadCheckin, loadHistory, loadProfiles]);

  const profile = profiles.find((p) => p.profile_id === selected);
  const passive = profile?.passive_status;
  // Active check-in takes precedence; otherwise show passive-only status.
  const risk = checkin?.fused_risk.risk_level ?? passive?.risk_level ?? "none";
  const priority = checkin?.fused_risk.alert_priority ?? passive?.alert_priority ?? "none";
  const maxSteps = Math.max(...(profile?.history.map((d) => d.steps) ?? [1]));

  const fallPending =
    !checkin && passive?.fall_response_status === "pending";
  const fallEscalated = passive?.fall_response_status === "no_response";

  async function post(url: string, body: object) {
    setBusy(true);
    try {
      await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      loadProfiles();
      loadCheckin();
      loadHistory();
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">
          Care<span className="text-sky-600">Loop</span> · Caregiver
        </h1>
        <Link href="/" className="text-sm text-stone-400 underline">
          exit
        </Link>
      </div>

      {/* demo controls (muted) */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-stone-100 px-4 py-2 text-sm text-stone-500">
        <span>Demo:</span>
        <button
          onClick={() => post("/api/demo", { action: "seed" })}
          disabled={busy}
          className="rounded border border-stone-300 bg-white px-2 py-1 hover:bg-stone-50 disabled:opacity-40"
        >
          Load demo check-ins
        </button>
        <button
          onClick={() => post("/api/demo", { action: "reset" })}
          disabled={busy}
          className="rounded border border-stone-300 bg-white px-2 py-1 hover:bg-stone-50 disabled:opacity-40"
        >
          Reset
        </button>
        <span className="ml-auto text-xs">synthetic data · resets on restart</span>
      </div>

      {/* persona tabs */}
      <div className="flex gap-2">
        {profiles.map((p) => (
          <button
            key={p.profile_id}
            onClick={() => {
              setSelected(p.profile_id);
              setShowPanel("none");
            }}
            className={`rounded-full px-5 py-2 text-lg font-semibold transition ${
              selected === p.profile_id
                ? "bg-sky-600 text-white"
                : "bg-white text-stone-600 ring-1 ring-stone-300"
            }`}
          >
            {p.display_name}
          </button>
        ))}
      </div>

      {/* status banner — active check-in if present, else passive-only status */}
      <div className={`rounded-3xl p-6 ring-2 ${RISK_STYLES[risk]}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm uppercase tracking-wide opacity-70">
              Today · {profile?.display_name} · caregiver {profile?.caregiver_name}
            </div>
            <div className="mt-1 flex items-center gap-3">
              <span className="text-4xl font-black uppercase">{risk}</span>
              {!checkin && risk !== "none" && (
                <span className="rounded-full bg-white/60 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                  passive only
                </span>
              )}
            </div>
          </div>
          <div className="rounded-full bg-white/60 px-4 py-2 text-sm font-semibold">
            {priority.replace("_", "-")}
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-lg leading-snug">
          {checkin ? checkin.caregiver_summary : passive?.headline}
        </p>
        {!checkin && (passive?.passive_reasons.length ?? 0) > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {passive!.passive_reasons.map((r) => (
              <span key={r} className="rounded-full bg-white/60 px-3 py-1 text-sm font-medium">
                {r}
              </span>
            ))}
          </div>
        )}
        {!checkin && hasUnshared && (
          <p className="mt-3 rounded-xl bg-white/60 px-4 py-3 text-base">
            {`✓ ${profile?.display_name ?? ""} completed today's check-in but chose not to share the details. Showing passive signals only.`}
          </p>
        )}
        {checkin ? (
          <p className="mt-3 rounded-xl bg-white/60 px-4 py-3 text-base font-medium">
            → {checkin.recommended_action}
          </p>
        ) : passive?.needs_checkin && !hasUnshared ? (
          // Hidden when a check-in exists but wasn't shared — asking again
          // would contradict the consent note above.
          <p className="mt-3 rounded-xl bg-white/60 px-4 py-3 text-base font-medium">
            → Ask {profile?.display_name} to complete a check-in to add context.
          </p>
        ) : null}

        {/* no-response escalation demo (PRD §7.4 / FR-016) */}
        {fallPending && (
          <div className="mt-4 rounded-xl bg-white/70 px-4 py-3">
            <div className="text-sm font-semibold text-amber-800">
              ⏱ Fall detected · check-in prompt sent · awaiting response
            </div>
            <button
              onClick={() => post("/api/fall-response", { profile_id: selected, status: "no_response" })}
              disabled={busy}
              className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-40"
            >
              Simulate: no response for 5 min → escalate
            </button>
          </div>
        )}
        {fallEscalated && (
          <div className="mt-4 rounded-xl bg-white/70 px-4 py-3 text-sm font-semibold text-red-800">
            🚨 Escalated: no response to the check-in prompt after a detected fall.
            <button
              onClick={() => post("/api/fall-response", { profile_id: selected, status: "pending" })}
              disabled={busy}
              className="ml-3 rounded border border-red-300 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-40"
            >
              reset
            </button>
          </div>
        )}
      </div>

      {/* passive signal cards */}
      {profile && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SignalCard
            label="Steps"
            value={profile.wearable_signals.steps_today.toLocaleString()}
            sub={`baseline ${profile.wearable_signals.steps_baseline.toLocaleString()}`}
            bad={profile.wearable_signals.steps_delta_pct <= -40}
            delta={`${profile.wearable_signals.steps_delta_pct}%`}
          />
          <SignalCard
            label="Resting HR"
            value={`${profile.wearable_signals.resting_hr_today}`}
            sub={`baseline ${profile.wearable_signals.resting_hr_baseline}`}
            bad={
              profile.wearable_signals.resting_hr_today >=
              profile.wearable_signals.resting_hr_baseline * 1.15
            }
            delta={`${profile.wearable_signals.resting_hr_today - profile.wearable_signals.resting_hr_baseline > 0 ? "+" : ""}${profile.wearable_signals.resting_hr_today - profile.wearable_signals.resting_hr_baseline} bpm`}
          />
          <SignalCard
            label="Sleep"
            value={`${profile.wearable_signals.sleep_hours_today}h`}
            sub={`baseline ${profile.wearable_signals.sleep_hours_baseline}h`}
            bad={
              profile.wearable_signals.sleep_hours_today <=
              profile.wearable_signals.sleep_hours_baseline * 0.75
            }
            delta={`${(profile.wearable_signals.sleep_hours_today - profile.wearable_signals.sleep_hours_baseline).toFixed(1)}h`}
          />
          <SignalCard
            label="Fall event"
            value={profile.wearable_signals.fall_event_detected ? "Detected" : "None"}
            sub="watch mock"
            bad={profile.wearable_signals.fall_event_detected}
            delta=""
          />
        </div>
      )}

      {/* active check-in summary + reasons */}
      {checkin && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <h2 className="text-lg font-bold">Today&apos;s check-in</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {Object.entries({
              sleep: checkin.active_checkin.sleep,
              appetite: checkin.active_checkin.appetite,
              mood: checkin.active_checkin.mood,
              medication: checkin.active_checkin.medication,
              mobility: checkin.active_checkin.mobility,
            }).map(([k, v]) => (
              <span
                key={k}
                className={`rounded-full px-3 py-1 text-sm font-medium ${
                  ["worse", "poor", "reduced", "low", "distressed", "missed", "unsure", "pain", "fall_reported"].includes(v)
                    ? "bg-amber-100 text-amber-900"
                    : "bg-stone-100 text-stone-600"
                }`}
              >
                {k}: {v.replace("_", " ")}
              </span>
            ))}
            {checkin.active_checkin.urgent_flags.map((f) => (
              <span key={f} className="rounded-full bg-red-100 px-3 py-1 text-sm font-bold text-red-800">
                ⚠ {f.replace(/_/g, " ")}
              </span>
            ))}
          </div>
          <div className="mt-3 text-sm text-stone-500">
            Why flagged:{" "}
            {[...checkin.fused_risk.passive_reasons, ...checkin.fused_risk.active_reasons].join(" · ") || "no concerns"}
          </div>
          <div className="mt-1 text-xs text-stone-400">
            extraction: {checkin.extraction_source} · risk: deterministic rules · language: {checkin.language}
          </div>
        </div>
      )}

      {/* longitudinal voice check-in summary */}
      {weeklySummary && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Check-in history / Weekly summary</h2>
              <p className="mt-1 text-sm text-stone-500">
                Voice-derived trends from shared daily check-ins.
              </p>
            </div>
            <div className="rounded-full bg-sky-50 px-3 py-1 text-sm font-semibold text-sky-800 ring-1 ring-sky-200">
              {weeklySummary.shared_checkins}/7 shared
            </div>
          </div>

          <p className="mt-4 rounded-xl bg-stone-50 px-4 py-3 text-base font-medium text-stone-700">
            {weeklySummary.headline}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <SummaryStat label="Completed" value={`${weeklySummary.total_checkins}/7`} />
            <SummaryStat
              label="Risk mix"
              value={`${weeklySummary.risk_mix.green}G · ${weeklySummary.risk_mix.amber}A · ${weeklySummary.risk_mix.red}R`}
            />
            <SummaryStat label="Shared" value={`${weeklySummary.shared_checkins}`} />
            <SummaryStat label="Withheld" value={`${weeklySummary.withheld_checkins}`} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <SignalCount label="Sleep worse" count={weeklySummary.signals.worse_sleep} />
            <SignalCount label="Eating concern" count={weeklySummary.signals.appetite_concern} />
            <SignalCount label="Mood low" count={weeklySummary.signals.low_or_distressed_mood} />
            <SignalCount label="Medication concern" count={weeklySummary.signals.medication_concern} />
            <SignalCount label="Mobility / pain" count={weeklySummary.signals.mobility_or_pain} />
            <SignalCount label="Fall / urgent" count={weeklySummary.signals.fall_or_urgent} urgent />
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <div className="text-xs font-semibold uppercase tracking-wide text-stone-400">
              Recent shared check-ins
            </div>
            {checkinHistory.length ? (
              checkinHistory.slice(-5).map((c) => (
                <div
                  key={`${c.profile_id}-${c.created_at}`}
                  className="flex flex-wrap items-center gap-2 rounded-xl bg-stone-50 px-3 py-2 text-sm"
                >
                  <span className="w-12 font-semibold text-stone-500">{c.check_in_date.slice(5)}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase ring-1 ${RISK_STYLES[c.fused_risk.risk_level]}`}>
                    {c.fused_risk.risk_level}
                  </span>
                  <span className="text-stone-600">
                    sleep {c.active_checkin.sleep}, appetite {c.active_checkin.appetite}, mood {c.active_checkin.mood}
                  </span>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-stone-50 px-3 py-2 text-sm text-stone-500">
                No shared check-in details yet. Passive monitoring remains visible.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 7-day steps trend (mock) */}
      {profile && (
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <h2 className="text-lg font-bold">
            7-day steps trend <span className="text-xs font-normal text-stone-400">(mock data)</span>
          </h2>
          <div className="mt-3 flex h-28 items-end gap-2">
            {profile.history.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t ${d.fall_event_detected ? "bg-red-400" : "bg-sky-400"}`}
                  style={{ height: `${Math.max(8, (d.steps / maxSteps) * 100)}%` }}
                  title={`${d.date}: ${d.steps} steps`}
                />
                <span className="text-[10px] text-stone-400">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* action buttons */}
      <div className="flex flex-wrap gap-3">
        <ActionButton label="📞 Call script" active={showPanel === "call"} disabled={!checkin} onClick={() => setShowPanel(showPanel === "call" ? "none" : "call")} />
        <ActionButton label="🩺 GP summary" active={showPanel === "gp"} disabled={!checkin} onClick={() => setShowPanel(showPanel === "gp" ? "none" : "gp")} />
        <ActionButton label="💬 Caregiver alert" active={showPanel === "alert"} disabled={!checkin} onClick={() => setShowPanel(showPanel === "alert" ? "none" : "alert")} />
        <ActionButton label="🗂 History (mock)" active={false} disabled onClick={() => {}} />
      </div>

      {showPanel !== "none" && checkin && (
        <div className="rounded-2xl bg-stone-900 p-5 text-stone-100">
          <div className="mb-2 text-xs uppercase tracking-wide text-stone-400">
            {showPanel === "call" ? "Suggested call script" : showPanel === "gp" ? "GP / care coordinator summary" : "WhatsApp-style alert draft (not sent)"}
          </div>
          <pre className="whitespace-pre-wrap font-sans text-base leading-relaxed">
            {showPanel === "call" ? callScript : showPanel === "gp" ? gpSummary : checkin.alert_draft}
          </pre>
        </div>
      )}

      <p className="text-center text-xs text-stone-400">
        Synthetic demo data · non-diagnostic early awareness · human-in-the-loop
      </p>
    </main>
  );
}

function SignalCard(props: { label: string; value: string; sub: string; delta: string; bad: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ring-1 ${props.bad ? "bg-amber-50 ring-amber-300" : "bg-white ring-stone-200"}`}>
      <div className="text-xs uppercase tracking-wide text-stone-400">{props.label}</div>
      <div className="mt-1 text-2xl font-bold">{props.value}</div>
      <div className="text-xs text-stone-400">{props.sub}</div>
      {props.delta && (
        <div className={`mt-1 text-sm font-semibold ${props.bad ? "text-amber-700" : "text-stone-500"}`}>
          {props.delta}
        </div>
      )}
    </div>
  );
}

function SummaryStat(props: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-stone-50 px-3 py-2">
      <div className="text-xs uppercase tracking-wide text-stone-400">{props.label}</div>
      <div className="mt-1 text-xl font-bold text-stone-800">{props.value}</div>
    </div>
  );
}

function SignalCount(props: { label: string; count: number; urgent?: boolean }) {
  const active = props.count > 0;
  return (
    <div
      className={`rounded-xl px-3 py-2 text-sm ring-1 ${
        active
          ? props.urgent
            ? "bg-red-50 text-red-900 ring-red-200"
            : "bg-amber-50 text-amber-900 ring-amber-200"
          : "bg-stone-50 text-stone-500 ring-stone-200"
      }`}
    >
      <span className="font-semibold">{props.label}</span>
      <span className="float-right font-bold">{props.count}</span>
    </div>
  );
}

function ActionButton(props: { label: string; active: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={props.onClick}
      disabled={props.disabled}
      className={`rounded-xl px-5 py-3 text-base font-semibold transition disabled:opacity-40 ${
        props.active ? "bg-stone-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50"
      }`}
    >
      {props.label}
    </button>
  );
}
