// GET /api/checkins?profile_id=mdm_tan
// Shared check-in history + weekly summary for the caregiver dashboard.
// Consent gate is applied server-side: unshared check-ins count only as
// "withheld", and their details are not returned.

import { NextRequest, NextResponse } from "next/server";
import { getProfile } from "@/lib/personas";
import { checkinHistory } from "@/lib/store";
import type { CheckinResult, RiskLevel } from "@/lib/types";

type WeeklySummary = {
  total_checkins: number;
  shared_checkins: number;
  withheld_checkins: number;
  risk_mix: Record<RiskLevel, number>;
  signals: {
    worse_sleep: number;
    appetite_concern: number;
    low_or_distressed_mood: number;
    medication_concern: number;
    mobility_or_pain: number;
    fall_or_urgent: number;
  };
  headline: string;
};

function buildWeeklySummary(all: CheckinResult[], shared: CheckinResult[]): WeeklySummary {
  const riskMix: Record<RiskLevel, number> = { green: 0, amber: 0, red: 0 };
  const signals: WeeklySummary["signals"] = {
    worse_sleep: 0,
    appetite_concern: 0,
    low_or_distressed_mood: 0,
    medication_concern: 0,
    mobility_or_pain: 0,
    fall_or_urgent: 0,
  };

  for (const c of shared) {
    riskMix[c.fused_risk.risk_level] += 1;
    if (c.active_checkin.sleep === "worse") signals.worse_sleep += 1;
    if (c.active_checkin.appetite === "reduced" || c.active_checkin.appetite === "poor")
      signals.appetite_concern += 1;
    if (c.active_checkin.mood === "low" || c.active_checkin.mood === "distressed")
      signals.low_or_distressed_mood += 1;
    if (c.active_checkin.medication === "missed" || c.active_checkin.medication === "unsure")
      signals.medication_concern += 1;
    if (
      c.active_checkin.mobility === "reduced" ||
      c.active_checkin.mobility === "pain" ||
      c.active_checkin.mobility === "fall_reported"
    )
      signals.mobility_or_pain += 1;
    if (c.active_checkin.mobility === "fall_reported" || c.active_checkin.urgent_flags.length > 0)
      signals.fall_or_urgent += 1;
  }

  const concernPairs = [
    ["sleep", signals.worse_sleep],
    ["eating", signals.appetite_concern],
    ["medication", signals.medication_concern],
    ["mood", signals.low_or_distressed_mood],
    ["mobility", signals.mobility_or_pain],
  ] as const;
  const topConcerns = concernPairs
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([label, count]) => `${label} ${count} day${count === 1 ? "" : "s"}`);

  const headline =
    shared.length === 0
      ? "No shared voice check-ins yet. Passive signals are still visible."
      : topConcerns.length > 0
        ? `Voice check-ins surfaced ${topConcerns.join(" and ")} this week.`
        : "Shared voice check-ins were stable this week.";

  return {
    total_checkins: all.length,
    shared_checkins: shared.length,
    withheld_checkins: all.length - shared.length,
    risk_mix: riskMix,
    signals,
    headline,
  };
}

export async function GET(req: NextRequest) {
  const profileId = req.nextUrl.searchParams.get("profile_id") ?? "";
  const profile = getProfile(profileId);
  if (!profile) {
    return NextResponse.json({ error: `Unknown profile_id: ${profileId}` }, { status: 400 });
  }

  const recent = checkinHistory(profileId).slice(-7);
  const shared = recent.filter((c) => c.consent_shared);
  return NextResponse.json({
    profile_id: profileId,
    history: shared,
    summary: buildWeeklySummary(recent, shared),
  });
}
