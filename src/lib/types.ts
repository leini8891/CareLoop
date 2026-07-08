// Shared types — mirrors PRD §9.3 Structured Output Schema.

export type Language = "en" | "zh" | "mixed";

export type SleepStatus = "better" | "same" | "worse" | "unknown";
export type AppetiteStatus = "normal" | "reduced" | "poor" | "unknown";
export type MoodStatus = "good" | "neutral" | "low" | "distressed" | "unknown";
export type MedicationStatus = "taken" | "missed" | "unsure" | "not_applicable";
export type MobilityStatus =
  | "normal"
  | "reduced"
  | "pain"
  | "fall_reported"
  | "unknown";

export type UrgentFlag =
  | "fall"
  | "chest_pain"
  | "breathing_difficulty"
  | "confusion"
  | "severe_dizziness"
  | "dizziness"; // non-enum helper flag: only urgent when combined with fall

export type RiskLevel = "green" | "amber" | "red";
export type AlertPriority = "none" | "monitor" | "amber" | "amber_high" | "red";

export interface ActiveCheckin {
  sleep: SleepStatus;
  appetite: AppetiteStatus;
  mood: MoodStatus;
  medication: MedicationStatus;
  mobility: MobilityStatus;
  urgent_flags: UrgentFlag[];
}

export interface WearableSignals {
  steps_today: number;
  steps_baseline: number;
  steps_delta_pct: number;
  resting_hr_today: number;
  resting_hr_baseline: number;
  sleep_hours_today: number;
  sleep_hours_baseline: number;
  fall_event_detected: boolean;
  fall_checkin_prompt_sent: boolean;
  fall_checkin_response_status:
    | "not_needed"
    | "pending"
    | "responded"
    | "no_response";
  minutes_since_prompt: number;
  passive_anomalies: string[];
}

export interface FusedRisk {
  risk_level: RiskLevel;
  risk_reasons: string[];
  passive_reasons: string[];
  active_reasons: string[];
  alert_priority: AlertPriority;
}

export interface CheckinResult {
  profile_id: string;
  check_in_date: string;
  caregiver_name: string;
  // PDPA story: elder decides whether today's summary is shared with the
  // caregiver. When false, the dashboard must NOT show check-in details.
  consent_shared: boolean;
  language: Language;
  wearable_signals: WearableSignals;
  active_checkin: ActiveCheckin;
  fused_risk: FusedRisk;
  caregiver_summary: string;
  recommended_action: string;
  follow_up_question: string;
  alert_draft: string;
  clinician_summary: string;
  extraction_source: "llm" | "rules"; // demo transparency: which extractor ran
  raw_answers: string[];
  created_at: string;
}

export interface Profile {
  profile_id: string;
  display_name: string;
  age_band: string;
  preferred_language: "en" | "zh";
  caregiver_name: string;
  pronoun_subject: "she" | "he" | "they";
  pronoun_object: "her" | "him" | "them";
}

export interface WearableDay {
  date: string;
  steps: number;
  resting_heart_rate: number;
  sleep_hours: number;
  fall_event_detected: boolean;
}
