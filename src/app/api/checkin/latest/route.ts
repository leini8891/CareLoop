// GET /api/checkin/latest?profile_id=mdm_tan
// Latest committed check-in for the caregiver dashboard, plus generated
// call script / GP summary drafts.

import { NextRequest, NextResponse } from "next/server";
import { latestCheckin } from "@/lib/store";
import { getProfile } from "@/lib/personas";
import { buildCallScript, buildGpSummary } from "@/lib/summaries";

export async function GET(req: NextRequest) {
  const profileId = req.nextUrl.searchParams.get("profile_id") ?? "";
  const profile = getProfile(profileId);
  if (!profile) {
    return NextResponse.json({ error: `Unknown profile_id: ${profileId}` }, { status: 400 });
  }
  const checkin = latestCheckin(profileId);
  if (!checkin) return NextResponse.json({ checkin: null });
  // Consent gate (PDPA story): details withheld server-side, not just hidden in UI.
  // The dashboard only learns that a check-in happened, so the caregiver isn't
  // left thinking the prompt went unanswered.
  if (!checkin.consent_shared) {
    return NextResponse.json({ checkin: null, has_unshared_checkin: true });
  }
  return NextResponse.json({
    checkin,
    call_script: buildCallScript(profile, checkin.fused_risk, checkin.active_checkin),
    gp_summary: buildGpSummary(profile, checkin.wearable_signals, checkin.active_checkin, checkin.fused_risk),
  });
}
