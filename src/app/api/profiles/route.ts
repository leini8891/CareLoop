// GET /api/profiles
// Personas + today's wearable snapshot + passive-only status + 7-day history.
// The passive_status is what the dashboard shows before any active check-in
// (PRD §7.1 / §7.4 no-response escalation), so passive monitoring surfaces on
// its own rather than as an empty "Waiting" state.

import { NextResponse } from "next/server";
import { PROFILES, WEARABLE_TODAY, wearableHistory } from "@/lib/personas";
import { buildWearableSignals, passiveReasons, passiveOnlyRisk } from "@/lib/risk";
import { getFallResponse } from "@/lib/store";

export async function GET() {
  const profiles = PROFILES.map((p) => {
    const signals = buildWearableSignals(WEARABLE_TODAY[p.profile_id], false);
    // Default a fall event to "pending" unless a demo override says otherwise.
    const override = getFallResponse(p.profile_id);
    const fallResponse = override === "no_response" ? "no_response" : "pending";
    return {
      ...p,
      wearable_signals: signals,
      passive_reasons: passiveReasons(signals),
      passive_status: passiveOnlyRisk(signals, fallResponse),
      history: wearableHistory(p.profile_id),
    };
  });
  return NextResponse.json({ profiles, note: "All data is synthetic demo data." });
}
