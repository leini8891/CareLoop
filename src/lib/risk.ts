// Deterministic risk engine — PRD §9.4.
// Rules decide Green / Amber / Red. The LLM never does.

import type {
  ActiveCheckin,
  AlertPriority,
  FusedRisk,
  RiskLevel,
  WearableSignals,
} from "./types";
import type { WearableToday } from "./personas";

const pct = (today: number, baseline: number) =>
  Math.round(((today - baseline) / baseline) * 100);

// Thresholds from PRD §9.4 (baseline-deviation heuristics, not clinical claims).
export function buildWearableSignals(
  w: WearableToday,
  checkinResponded: boolean
): WearableSignals {
  const stepsDelta = pct(w.steps_today, w.steps_baseline);
  const hrDelta = pct(w.resting_hr_today, w.resting_hr_baseline);
  const sleepDelta = pct(w.sleep_hours_today, w.sleep_hours_baseline);

  const anomalies: string[] = [];
  if (stepsDelta <= -40) anomalies.push("activity_drop");
  if (hrDelta >= 15) anomalies.push("resting_hr_above_baseline");
  if (sleepDelta <= -25) anomalies.push("sleep_below_baseline");
  if (w.fall_event_detected) anomalies.push("fall_event_detected");

  return {
    steps_today: w.steps_today,
    steps_baseline: w.steps_baseline,
    steps_delta_pct: stepsDelta,
    resting_hr_today: w.resting_hr_today,
    resting_hr_baseline: w.resting_hr_baseline,
    sleep_hours_today: w.sleep_hours_today,
    sleep_hours_baseline: w.sleep_hours_baseline,
    fall_event_detected: w.fall_event_detected,
    fall_checkin_prompt_sent: w.fall_event_detected,
    fall_checkin_response_status: w.fall_event_detected
      ? checkinResponded
        ? "responded"
        : "pending"
      : "not_needed",
    minutes_since_prompt: 0,
    passive_anomalies: anomalies,
  };
}

export function passiveReasons(w: WearableSignals): string[] {
  const reasons: string[] = [];
  if (w.passive_anomalies.includes("activity_drop"))
    reasons.push(`steps ${Math.abs(w.steps_delta_pct)}% below baseline`);
  if (w.passive_anomalies.includes("resting_hr_above_baseline"))
    reasons.push(
      `resting heart rate ${w.resting_hr_today} vs baseline ${w.resting_hr_baseline}`
    );
  if (w.passive_anomalies.includes("sleep_below_baseline"))
    reasons.push(
      `sleep ${(w.sleep_hours_baseline - w.sleep_hours_today).toFixed(1)} hours below baseline`
    );
  if (w.fall_event_detected) reasons.push("wearable fall event detected");
  return reasons;
}

export function activeReasons(a: ActiveCheckin): string[] {
  const r: string[] = [];
  if (a.sleep === "worse") r.push("reported worse sleep");
  if (a.appetite === "reduced") r.push("reported reduced appetite");
  if (a.appetite === "poor") r.push("reported poor appetite");
  if (a.mood === "low") r.push("reported low mood");
  if (a.mood === "distressed") r.push("reported feeling distressed");
  if (a.medication === "missed") r.push("missed medication");
  if (a.medication === "unsure") r.push("unsure about medication");
  if (a.mobility === "reduced") r.push("reduced movement today");
  if (a.mobility === "pain") r.push("reported pain limiting movement");
  if (a.mobility === "fall_reported") r.push("reported a fall");
  for (const f of a.urgent_flags) {
    // Fall is already phrased via mobility above; skip to avoid "reported a fall, reported fall".
    if (f === "fall") continue;
    r.push(`reported ${f.replace(/_/g, " ")}`);
  }
  return [...new Set(r)];
}

export function fuseRisk(w: WearableSignals, a: ActiveCheckin): FusedRisk {
  const pReasons = passiveReasons(w);
  const aReasons = activeReasons(a);
  const flags = a.urgent_flags;

  const fallReported = flags.includes("fall") || a.mobility === "fall_reported";
  const anyDizziness =
    flags.includes("dizziness") || flags.includes("severe_dizziness");

  // --- Red triggers (PRD §9.4) ---
  const redReasons: string[] = [];
  if (flags.includes("chest_pain")) redReasons.push("chest_pain");
  if (flags.includes("breathing_difficulty")) redReasons.push("breathing_difficulty");
  if (flags.includes("confusion")) redReasons.push("confusion");
  if (flags.includes("severe_dizziness")) redReasons.push("severe_dizziness");
  if (fallReported && anyDizziness) redReasons.push("reported_fall_with_dizziness");
  if (w.fall_event_detected && (anyDizziness || flags.includes("confusion")))
    redReasons.push("wearable_fall_event_with_symptoms");
  if (w.fall_event_detected && fallReported)
    redReasons.push("wearable_fall_event_confirmed_by_user");
  if (fallReported && !redReasons.length) redReasons.push("reported_fall");

  if (redReasons.length > 0) {
    return {
      risk_level: "red",
      risk_reasons: redReasons,
      passive_reasons: pReasons,
      active_reasons: aReasons,
      alert_priority: "red",
    };
  }

  // --- Amber triggers ---
  const amberActive: string[] = [];
  if (a.medication === "missed") amberActive.push("missed_medication");
  if (a.medication === "unsure") amberActive.push("unsure_medication");
  if (a.appetite === "reduced" || a.appetite === "poor")
    amberActive.push("reduced_appetite");
  if (a.mobility === "reduced") amberActive.push("reduced_mobility");
  if (a.mobility === "pain") amberActive.push("pain_without_urgent_flags");
  if (a.mood === "distressed") amberActive.push("distressed_mood");

  // Single-day worse sleep / low mood are soft concerns: they count toward the
  // "passive signal + active concern" combination rule but do not alert alone
  // (PRD: those need 2-3 day persistence, which needs history we mock later).
  const softConcerns: string[] = [];
  if (a.sleep === "worse") softConcerns.push("worse_sleep_today");
  if (a.mood === "low") softConcerns.push("low_mood_today");

  const nonUrgentPassive = w.passive_anomalies.filter(
    (x) => x !== "fall_event_detected"
  );

  const amberReasons: string[] = [];
  // Wearable fall event, user responded, no symptoms -> keep Amber-high (conservative).
  if (w.fall_event_detected)
    amberReasons.push("wearable_fall_event_pending_context");
  if (nonUrgentPassive.length >= 2) amberReasons.push(...nonUrgentPassive);
  if (
    nonUrgentPassive.length === 1 &&
    (amberActive.length > 0 || softConcerns.length > 0)
  )
    amberReasons.push(...nonUrgentPassive);
  amberReasons.push(...amberActive);

  if (amberReasons.length > 0) {
    return {
      risk_level: "amber",
      risk_reasons: [...new Set([...amberReasons, ...softConcerns])],
      passive_reasons: pReasons,
      active_reasons: aReasons,
      alert_priority: w.fall_event_detected ? "amber_high" : "amber",
    };
  }

  // --- Monitor: single non-urgent passive anomaly, clean check-in ---
  if (nonUrgentPassive.length === 1 || softConcerns.length > 0) {
    return {
      risk_level: "green",
      risk_reasons: [...nonUrgentPassive, ...softConcerns],
      passive_reasons: pReasons,
      active_reasons: aReasons,
      alert_priority: "monitor",
    };
  }

  return {
    risk_level: "green",
    risk_reasons: [],
    passive_reasons: pReasons,
    active_reasons: aReasons,
    alert_priority: "none",
  };
}

// Passive-only status: what the caregiver dashboard shows BEFORE any active
// check-in (PRD §7.1, §7.4). Passive wearable signals must surface on their own —
// the product's premise is that passive data flags risk first. This is also the
// no-response escalation path (FR-016): fall event + no response -> Red.
export interface PassiveStatus {
  risk_level: RiskLevel;
  alert_priority: AlertPriority;
  headline: string;
  passive_reasons: string[];
  needs_checkin: boolean;
  fall_response_status: "not_needed" | "pending" | "no_response";
}

export function passiveOnlyRisk(
  w: WearableSignals,
  fallResponse: "pending" | "no_response"
): PassiveStatus {
  const pReasons = passiveReasons(w);
  const nonUrgent = w.passive_anomalies.filter((x) => x !== "fall_event_detected");

  if (w.fall_event_detected) {
    if (fallResponse === "no_response") {
      return {
        risk_level: "red",
        alert_priority: "red",
        headline:
          "A fall was detected and there has been no response to the check-in prompt.",
        passive_reasons: pReasons,
        needs_checkin: false,
        fall_response_status: "no_response",
      };
    }
    return {
      risk_level: "amber",
      alert_priority: "amber_high",
      headline:
        "A fall was detected. A check-in prompt was sent — waiting for a response.",
      passive_reasons: pReasons,
      needs_checkin: true,
      fall_response_status: "pending",
    };
  }

  if (nonUrgent.length >= 2) {
    return {
      risk_level: "amber",
      alert_priority: "amber",
      headline: "Several signals are below baseline. A check-in is recommended.",
      passive_reasons: pReasons,
      needs_checkin: true,
      fall_response_status: "not_needed",
    };
  }

  if (nonUrgent.length === 1) {
    return {
      risk_level: "green",
      alert_priority: "monitor",
      headline: "One signal to keep an eye on. A quick check-in would help.",
      passive_reasons: pReasons,
      needs_checkin: true,
      fall_response_status: "not_needed",
    };
  }

  return {
    risk_level: "green",
    alert_priority: "none",
    headline: "Wearable signals are within the usual range.",
    passive_reasons: pReasons,
    needs_checkin: false,
    fall_response_status: "not_needed",
  };
}

export function riskLabel(level: RiskLevel): string {
  return { green: "Green", amber: "Amber", red: "Red" }[level];
}

export function priorityLabel(p: AlertPriority): string {
  return {
    none: "No alert",
    monitor: "Monitor only",
    amber: "Amber alert",
    amber_high: "Amber-high alert",
    red: "Red alert",
  }[p];
}
