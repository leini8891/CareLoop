// POST /api/checkin
// Body: { profile_id, language, answers: string[6], commit: boolean, consent: boolean }
// commit=false -> extract + fuse, return preview (for the "Today I heard..." screen)
// commit=true  -> same, then persist; consent=false persists but the caregiver
//                 dashboard will not see the details (PDPA consent gate)
//
// Response: CheckinResult (PRD §9.3 schema + demo extras)

import { NextRequest, NextResponse } from "next/server";
import { extractCheckin } from "@/lib/extract";
import { buildWearableSignals, fuseRisk } from "@/lib/risk";
import { buildTexts } from "@/lib/summaries";
import { getProfile, WEARABLE_TODAY } from "@/lib/personas";
import { saveCheckin } from "@/lib/store";
import type { CheckinResult, Language } from "@/lib/types";

export async function POST(req: NextRequest) {
  let body: {
    profile_id?: string;
    language?: Language;
    answers?: string[];
    commit?: boolean;
    consent?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const profileId = body.profile_id ?? "";
  const profile = getProfile(profileId);
  const wearable = WEARABLE_TODAY[profileId];
  if (!profile || !wearable) {
    return NextResponse.json({ error: `Unknown profile_id: ${profileId}` }, { status: 400 });
  }
  if (!Array.isArray(body.answers) || body.answers.length !== 6) {
    return NextResponse.json(
      { error: "answers must be an array of 6 strings (sleep, appetite, mood, medication, activity, symptoms)" },
      { status: 400 }
    );
  }

  const { result: activeCheckin, source } = await extractCheckin(body.answers);
  const wearableSignals = buildWearableSignals(wearable, true);
  const fusedRisk = fuseRisk(wearableSignals, activeCheckin);
  const texts = buildTexts(profile, wearableSignals, activeCheckin, fusedRisk);

  const result: CheckinResult = {
    profile_id: profileId,
    check_in_date: new Date().toISOString().slice(0, 10),
    caregiver_name: profile.caregiver_name,
    consent_shared: body.consent ?? true,
    language: body.language ?? "en",
    wearable_signals: wearableSignals,
    active_checkin: activeCheckin,
    fused_risk: fusedRisk,
    ...texts,
    extraction_source: source,
    raw_answers: body.answers,
    created_at: new Date().toISOString(),
  };

  if (body.commit) saveCheckin(result);
  return NextResponse.json(result);
}
