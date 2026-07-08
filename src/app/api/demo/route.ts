// POST /api/demo  { action: "seed" | "reset" }
// Demo convenience (PRD §12.2 / Finding 5): the in-memory store is wiped on
// server restart. "seed" commits the three scripted persona check-ins so the
// caregiver dashboard shows full Amber/Green/Red state without redoing every
// flow by hand; "reset" clears everything back to passive-only.

import { NextRequest, NextResponse } from "next/server";
import { extractCheckin } from "@/lib/extract";
import { buildWearableSignals, fuseRisk } from "@/lib/risk";
import { buildTexts } from "@/lib/summaries";
import { getProfile, WEARABLE_TODAY, wearableHistory } from "@/lib/personas";
import { saveCheckin, resetDemo, setFallResponse } from "@/lib/store";
import type { CheckinResult, Language } from "@/lib/types";

// Seven shared check-ins per persona, oldest -> newest. The final row matches
// PRD §13 expected outcomes; earlier rows make the weekly voice-summary card
// meaningful without manual data entry during the demo.
const WEEKLY_SCRIPTS: Record<string, { language: Language; answers: string[] }[]> = {
  mdm_tan: [
    { language: "zh", answers: ["睡得还可以", "吃得正常", "心情还可以", "吃了", "有下楼散步", "没有跌倒"] },
    { language: "zh", answers: ["睡得不错", "和平时一样", "挺好的", "吃了", "活动正常", "没有不舒服"] },
    { language: "zh", answers: ["昨晚睡得不太好", "还可以", "还可以", "吃了", "有点累所以走得少", "没有跌倒"] },
    { language: "zh", answers: ["睡得不太好", "只吃了一点", "一般", "吃了", "在家休息", "膝盖有点酸"] },
    { language: "zh", answers: ["还可以", "吃得少", "有点闷", "不太记得有没有吃药", "没怎么出门", "没有跌倒"] },
    { language: "zh", answers: ["没睡好", "只吃了一点粥", "还可以", "不太记得有没有吃药", "膝盖痛，走得少", "没有跌倒"] },
    { language: "zh", answers: ["我昨晚睡得不太好", "今天只吃了一点粥", "还可以", "我不太记得有没有吃降血压的药", "膝盖有点痛，所以没有出门", "我没有跌倒"] },
  ],
  uncle_rahman: [
    { language: "en", answers: ["I slept well", "I ate normally", "Good", "Yes, I took my medicine", "I walked as usual", "No, all fine"] },
    { language: "en", answers: ["Quite well", "Normal appetite", "Cheerful", "Taken", "Went downstairs for a walk", "No pain"] },
    { language: "en", answers: ["Same as usual", "Ate normally", "Okay", "Yes", "Normal activity", "No fall"] },
    { language: "en", answers: ["I slept well", "I ate normally", "Good", "I took my medicine", "Walked downstairs", "No dizziness"] },
    { language: "en", answers: ["A bit light but okay", "Normal", "Good", "Taken", "Usual walk", "No discomfort"] },
    { language: "en", answers: ["Good sleep", "Ate normally", "Quite good", "Yes, taken", "Went for a walk", "No, all fine"] },
    { language: "en", answers: ["I slept well", "I ate normally", "Quite good", "Yes, I took my medicine", "I went downstairs for a walk as usual", "No, all fine"] },
  ],
  mdm_lim: [
    { language: "zh", answers: ["睡得还可以", "吃了一点", "还可以", "吃了", "有在家走动", "没有跌倒"] },
    { language: "zh", answers: ["睡得一般", "胃口一般", "还可以", "吃了", "走得比较少", "没有跌倒"] },
    { language: "zh", answers: ["睡得不好", "吃得少", "有点闷", "吃了", "一直在家", "脚有点痛"] },
    { language: "zh", answers: ["醒了几次", "没什么胃口", "不太好", "吃了", "走不太动", "没有跌倒"] },
    { language: "zh", answers: ["睡得很差", "吃不下", "不太好", "吃了", "走得很少", "头有点晕"] },
    { language: "zh", answers: ["睡得很差", "没什么胃口", "有点害怕", "吃了", "一直在家", "有点头晕"] },
    { language: "zh", answers: ["昨晚睡得很差，醒了好几次", "没什么胃口，吃不下", "不太好", "吃了", "一直在家，走不动", "我昨晚在厕所跌倒了，今天头很晕"] },
  ],
};

async function seedProfile(profileId: string) {
  const profile = getProfile(profileId)!;
  const history = wearableHistory(profileId);
  const today = WEARABLE_TODAY[profileId];
  const scripts = WEEKLY_SCRIPTS[profileId];

  for (const [i, script] of scripts.entries()) {
    const day = history[i] ?? history[history.length - 1];
    const { result: activeCheckin, source } = await extractCheckin(script.answers);
    const wearableSignals = buildWearableSignals(
      {
        steps_today: day.steps,
        steps_baseline: today.steps_baseline,
        resting_hr_today: day.resting_heart_rate,
        resting_hr_baseline: today.resting_hr_baseline,
        sleep_hours_today: day.sleep_hours,
        sleep_hours_baseline: today.sleep_hours_baseline,
        fall_event_detected: day.fall_event_detected,
      },
      true
    );
    const fusedRisk = fuseRisk(wearableSignals, activeCheckin);
    const texts = buildTexts(profile, wearableSignals, activeCheckin, fusedRisk);
    const result: CheckinResult = {
      profile_id: profileId,
      check_in_date: day.date,
      caregiver_name: profile.caregiver_name,
      consent_shared: true,
      language: script.language,
      wearable_signals: wearableSignals,
      active_checkin: activeCheckin,
      fused_risk: fusedRisk,
      ...texts,
      extraction_source: source,
      raw_answers: script.answers,
      created_at: `${day.date}T09:00:00+08:00`,
    };
    saveCheckin(result);
  }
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
    await Promise.all(Object.keys(WEEKLY_SCRIPTS).map(seedProfile));
    // Keep Mdm Lim's fall prompt "pending" so the escalation demo still works
    // even though she now has a committed (responded) check-in as well.
    setFallResponse("mdm_lim", "pending");
    return NextResponse.json({ ok: true, action: "seed" });
  }
  return NextResponse.json({ error: 'action must be "seed" or "reset"' }, { status: 400 });
}
