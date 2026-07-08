// POST /api/fall-response  { profile_id, status: "pending" | "no_response" }
// Drives the no-response escalation demo (PRD §7.4 / FR-016). Setting a profile
// with a wearable fall event to "no_response" escalates its passive status to Red.

import { NextRequest, NextResponse } from "next/server";
import { getProfile, WEARABLE_TODAY } from "@/lib/personas";
import { setFallResponse, type FallResponse } from "@/lib/store";

export async function POST(req: NextRequest) {
  let body: { profile_id?: string; status?: FallResponse };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const profileId = body.profile_id ?? "";
  if (!getProfile(profileId)) {
    return NextResponse.json({ error: `Unknown profile_id: ${profileId}` }, { status: 400 });
  }
  if (!WEARABLE_TODAY[profileId]?.fall_event_detected) {
    return NextResponse.json(
      { error: "This profile has no wearable fall event to escalate." },
      { status: 400 }
    );
  }
  if (body.status !== "pending" && body.status !== "no_response") {
    return NextResponse.json(
      { error: 'status must be "pending" or "no_response"' },
      { status: 400 }
    );
  }

  setFallResponse(profileId, body.status);
  return NextResponse.json({ profile_id: profileId, status: body.status });
}
