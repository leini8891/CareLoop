// Synthetic personas + wearable mock data, per PRD §4.3 / §13.
// All data is synthetic. No real PHI.

import type { Profile, WearableDay } from "./types";

export const PROFILES: Profile[] = [
  {
    profile_id: "mdm_tan",
    display_name: "Mdm Tan",
    age_band: "75-79",
    preferred_language: "zh",
    caregiver_name: "Mei Ling (daughter)",
    pronoun_subject: "she",
    pronoun_object: "her",
  },
  {
    profile_id: "uncle_rahman",
    display_name: "Uncle Rahman",
    age_band: "70-74",
    preferred_language: "en",
    caregiver_name: "Aisyah (daughter)",
    pronoun_subject: "he",
    pronoun_object: "him",
  },
  {
    profile_id: "mdm_lim",
    display_name: "Mdm Lim",
    age_band: "80-84",
    preferred_language: "zh",
    caregiver_name: "Wei Jie (son)",
    pronoun_subject: "she",
    pronoun_object: "her",
  },
];

// "Today" snapshot, matching PRD §13 demo inputs exactly.
export interface WearableToday {
  steps_today: number;
  steps_baseline: number;
  resting_hr_today: number;
  resting_hr_baseline: number;
  sleep_hours_today: number;
  sleep_hours_baseline: number;
  fall_event_detected: boolean;
}

export const WEARABLE_TODAY: Record<string, WearableToday> = {
  mdm_tan: {
    steps_today: 1800,
    steps_baseline: 4100,
    resting_hr_today: 84,
    resting_hr_baseline: 72,
    sleep_hours_today: 4.8,
    sleep_hours_baseline: 6.7,
    fall_event_detected: false,
  },
  uncle_rahman: {
    steps_today: 5200,
    steps_baseline: 5000,
    resting_hr_today: 68,
    resting_hr_baseline: 69,
    sleep_hours_today: 7.1,
    sleep_hours_baseline: 7.0,
    fall_event_detected: false,
  },
  mdm_lim: {
    steps_today: 600,
    steps_baseline: 2600,
    resting_hr_today: 92,
    resting_hr_baseline: 76,
    sleep_hours_today: 3.9,
    sleep_hours_baseline: 6.2,
    fall_event_detected: true,
  },
};

// 7-day mock history for the dashboard trend (FR-011).
// Day 7 equals today's snapshot so the trend and cards agree.
export function wearableHistory(profileId: string): WearableDay[] {
  const today = WEARABLE_TODAY[profileId];
  if (!today) return [];
  const shapes: Record<string, { steps: number[]; hr: number[]; sleep: number[] }> = {
    mdm_tan: {
      steps: [4300, 4100, 3900, 4200, 3400, 2600, 1800],
      hr: [71, 72, 73, 72, 76, 80, 84],
      sleep: [6.8, 6.9, 6.5, 6.7, 6.0, 5.4, 4.8],
    },
    uncle_rahman: {
      steps: [4900, 5100, 5000, 5300, 4800, 5100, 5200],
      hr: [69, 68, 70, 69, 69, 68, 68],
      sleep: [7.0, 6.9, 7.2, 7.0, 7.1, 6.9, 7.1],
    },
    mdm_lim: {
      steps: [2700, 2500, 2600, 2400, 2200, 1500, 600],
      hr: [75, 76, 77, 76, 80, 86, 92],
      sleep: [6.3, 6.1, 6.4, 6.0, 5.6, 4.8, 3.9],
    },
  };
  const shape = shapes[profileId];
  const days: WearableDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    days.push({
      date: d.toISOString().slice(0, 10),
      steps: shape.steps[i],
      resting_heart_rate: shape.hr[i],
      sleep_hours: shape.sleep[i],
      fall_event_detected: i === 6 ? today.fall_event_detected : false,
    });
  }
  return days;
}

export function getProfile(profileId: string): Profile | undefined {
  return PROFILES.find((p) => p.profile_id === profileId);
}
