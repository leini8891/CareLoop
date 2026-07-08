// Caregiver-facing text generation (templates, deterministic).
// Wording follows PRD §14: non-diagnostic, calm, actionable.
// A teammate can later swap these for LLM-polished versions; the risk level
// and reasons must still come from risk.ts.

import type { ActiveCheckin, FusedRisk, WearableSignals } from "./types";
import type { Profile } from "./types";

function joinList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const possessive = (subj: string) =>
  ({ she: "her", he: "his", they: "their" }[subj] ?? "their");

export function buildTexts(
  profile: Profile,
  w: WearableSignals,
  a: ActiveCheckin,
  risk: FusedRisk
) {
  const name = profile.display_name;
  const subj = profile.pronoun_subject; // she / he / they
  const obj = profile.pronoun_object; // her / him / them
  const passive = joinList(risk.passive_reasons);
  const active = joinList(risk.active_reasons);

  let caregiver_summary: string;
  let recommended_action: string;
  let follow_up_question: string;
  let alert_draft: string;

  if (risk.risk_level === "red") {
    caregiver_summary = `${name} may need urgent attention today. ${
      active ? `${cap(subj)} ${active}.` : ""
    } ${passive ? `Wearable signals: ${passive}.` : ""}`.trim();
    recommended_action = `Contact ${name} now. If symptoms are severe, worsening, or ongoing, seek medical help immediately.`;
    follow_up_question = `Can you reach ${name} right now and check how ${subj} is feeling?`;
    alert_draft = `${name} may need urgent attention. ${
      active ? `Reported: ${active}.` : ""
    } Please contact ${obj} now. If symptoms are severe or ongoing, seek medical help.`;
  } else if (risk.risk_level === "amber") {
    caregiver_summary = `${name} may need a check-in today. ${
      passive ? `Wearable signals: ${passive}.` : ""
    } ${active ? `In today's check-in: ${active}.` : ""}`.trim();
    const actions: string[] = [];
    if (a.medication === "missed" || a.medication === "unsure")
      actions.push("verify medication was taken");
    if (a.appetite !== "normal" && a.appetite !== "unknown")
      actions.push(`check whether ${subj} has eaten properly`);
    if (a.mobility === "pain") actions.push("ask whether pain is limiting movement");
    if (a.mobility === "reduced") actions.push(`ask why ${subj} stayed in today`);
    if (a.mood === "low" || a.mood === "distressed") actions.push(`ask how ${subj} is feeling`);
    if (actions.length === 0) actions.push("ask how today went");
    recommended_action = `Call ${name} today: ${joinList(actions)}.`;
    follow_up_question = `Can you ${actions[0]} when you call today?`;
    alert_draft = `${name} may need a check-in today. ${
      passive ? passive.charAt(0).toUpperCase() + passive.slice(1) + ". " : ""
    }${active ? `${cap(subj)} ${active}.` : ""}`;
  } else {
    const monitor = risk.alert_priority === "monitor";
    caregiver_summary = monitor
      ? `${name} is doing okay today, with one small signal to keep an eye on${
          passive ? ` (${passive})` : ""
        }. No caregiver action needed.`
      : `${name} is doing well today. Wearable signals are within ${possessive(subj)} usual range and the check-in raised no concerns.`;
    recommended_action = "No urgent action. Continue the daily check-in routine.";
    follow_up_question = `Nothing urgent — a regular chat with ${name} is always welcome.`;
    alert_draft = monitor
      ? `${name} is okay today. One small signal is being monitored; no action needed.`
      : `${name} is doing well today. No action needed.`;
  }

  const clinician_summary =
    `Synthetic demo summary (non-diagnostic): older adult, wearable signals — ` +
    `steps ${w.steps_today} (baseline ${w.steps_baseline}), resting HR ${w.resting_hr_today} ` +
    `(baseline ${w.resting_hr_baseline}), sleep ${w.sleep_hours_today}h (baseline ${w.sleep_hours_baseline}h)` +
    `${w.fall_event_detected ? ", wearable fall event detected" : ""}. ` +
    `Self-reported: sleep ${a.sleep}, appetite ${a.appetite}, mood ${a.mood}, medication ${a.medication}, ` +
    `mobility ${a.mobility}${
      a.urgent_flags.length ? `, flags: ${a.urgent_flags.join(", ")}` : ", no urgent symptoms reported"
    }. Fused risk level: ${risk.risk_level}.`;

  return {
    caregiver_summary,
    recommended_action,
    follow_up_question,
    alert_draft,
    clinician_summary,
  };
}

export function buildCallScript(profile: Profile, risk: FusedRisk, a: ActiveCheckin): string {
  const name = profile.display_name;
  const lines = [
    `Hi ${name}, just calling to see how your day went.`,
    a.sleep === "worse" ? `I heard you didn't sleep so well — was the room too warm, or something on your mind?` : "",
    a.appetite !== "normal" && a.appetite !== "unknown"
      ? `Have you had a proper dinner yet? Maybe I can bring something over.`
      : "",
    a.medication === "unsure" || a.medication === "missed"
      ? `Did you manage to take your usual medicine today? Shall we set the pill box together this weekend?`
      : "",
    a.mobility === "pain" ? `How is the pain — is it okay when you walk around at home?` : "",
    risk.risk_level === "red"
      ? `I'm coming over now. If you feel worse, call me right away, okay?`
      : `Okay, rest well. I'll check in again tomorrow.`,
  ].filter(Boolean);
  return lines.join("\n");
}

export function buildGpSummary(profile: Profile, w: WearableSignals, a: ActiveCheckin, risk: FusedRisk): string {
  return (
    `For GP / care coordinator (synthetic demo data, non-diagnostic):\n` +
    `${profile.display_name}, age band ${profile.age_band}.\n` +
    `Wearable (vs personal baseline): steps ${w.steps_delta_pct}%, resting HR ${w.resting_hr_today} vs ${w.resting_hr_baseline}, ` +
    `sleep ${w.sleep_hours_today}h vs ${w.sleep_hours_baseline}h${w.fall_event_detected ? ", fall event detected" : ""}.\n` +
    `Daily check-in: sleep ${a.sleep}, appetite ${a.appetite}, mood ${a.mood}, medication ${a.medication}, mobility ${a.mobility}.\n` +
    `${a.urgent_flags.length ? `Reported symptoms: ${a.urgent_flags.join(", ")}.\n` : ""}` +
    `Care team flagged: ${risk.risk_reasons.join(", ") || "none"}. Family caregiver has been notified.`
  );
}
