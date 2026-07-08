// POST /api/demo  { action: "seed" | "reset" }
// Demo convenience (PRD §12.2 / Finding 5): the in-memory store is wiped on
// server restart. "seed" commits the three scripted persona check-ins so the
// caregiver dashboard shows full Amber/Green/Red state without redoing every
// flow by hand; "reset" clears everything back to passive-only.

import { NextRequest, NextResponse } from "next/server";
import { extractCheckin } from "@/lib/extract";
import { buildWearableSignals, fuseRisk } from "@/lib/risk";
import { buildTexts } from "@/lib/summaries";
import { getProfile, WEARABLE_TODAY } from "@/lib/personas";
import { saveCheckin, resetDemo, setFallResponse } from "@/lib/store";
import type { CheckinResult, Language } from "@/lib/types";

// Scripted answers matching PRD §13 expected outcomes.
const SCRIPTS: Record<string, { language: Language; answers: string[] }> = {
  mdm_tan: {
    language: "zh",
    answers: [
      "我昨晚睡得不太好",
      "今天只吃了一点粥",
      "还可以",
      "我不太记得有没有吃降血压的药",
      "膝盖有点痛，所以没有出门",
      "我没有跌倒",
    ],
  },
  uncle_rahman: {
    language: "en",
    answers: [
      "I slept well",
      "I ate normally",
      "Quite good",
      "Yes, I took my medicine",
      "I went downstairs for a walk as usual",
      "No, all fine",
    ],
  },
  mdm_lim: {
    language: "zh",
    answers: [
      "昨晚睡得很差，醒了好几次",
      "没什么胃口，吃不下",
      "不太好",
      "吃了",
      "一直在家，走不动",
      "我昨晚在厕所跌倒了，今天头很晕",
    ],
  },
};

async function seedProfile(profileId: string) {
  const profile = getProfile(profileId)!;
  const { language, answers } = SCRIPTS[profileId];
  const { result: activeCheckin, source } = await extractCheckin(answers);
  const wearableSignals = buildWearableSignals(WEARABLE_TODAY[profileId], true);
  const fusedRisk = fuseRisk(wearableSignals, activeCheckin);
  const texts = buildTexts(profile, wearableSignals, activeCheckin, fusedRisk);
  const result: CheckinResult = {
    profile_id: profileId,
    check_in_date: new Date().toISOString().slice(0, 10),
    caregiver_name: profile.caregiver_name,
    consent_shared: true,
    language,
    wearable_signals: wearableSignals,
    active_checkin: activeCheckin,
    fused_risk: fusedRisk,
    ...texts,
    extraction_source: source,
    raw_answers: answers,
    created_at: new Date().toISOString(),
  };
  saveCheckin(result);
}

export async function POST(req: NextRequest) {
  let body: { action?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (body.action === "reset") {
    resetDemo();
    return NextResponse.json({ ok: true, action: "reset" });
  }
  if (body.action === "seed") {
    resetDemo();
    await Promise.all(Object.keys(SCRIPTS).map(seedProfile));
    // Keep Mdm Lim's fall prompt "pending" so the escalation demo still works
    // even though she now has a committed (responded) check-in as well.
    setFallResponse("mdm_lim", "pending");
    return NextResponse.json({ ok: true, action: "seed" });
  }
  return NextResponse.json({ error: 'action must be "seed" or "reset"' }, { status: 400 });
}
