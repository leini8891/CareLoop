// Structured extraction: free-text check-in answers -> ActiveCheckin (PRD §9.3).
//
// Two paths, per PRD §12.2 fallback plan:
//  1. OPENAI_API_KEY set  -> OpenAI Structured Outputs
//  2. no key / API error  -> deterministic bilingual keyword rules
//
// Risk level is NEVER decided here — only the rule engine in risk.ts does that.

import type {
  ActiveCheckin,
  MedicationStatus,
  MobilityStatus,
  UrgentFlag,
} from "./types";

// Answers arrive in question order: sleep, appetite, mood, medication, activity, symptoms.
export const QUESTION_KEYS = [
  "sleep",
  "appetite",
  "mood",
  "medication",
  "activity",
  "symptoms",
] as const;

const UNKNOWN_RE = /不知道|不清楚|不记得了|don'?t know|no idea|not sure$/i;

function hasAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

export function extractWithRules(answers: string[]): ActiveCheckin {
  const [sleepA = "", appetiteA = "", moodA = "", medA = "", actA = "", sympA = ""] =
    answers.map((a) => (a ?? "").trim());
  const all = answers.join(" ");

  // --- sleep ---
  let sleep: ActiveCheckin["sleep"] = "unknown";
  if (UNKNOWN_RE.test(sleepA)) sleep = "unknown";
  // "not bad" / "还不错" are positive — check before the negative patterns,
  // which would otherwise match the "bad" inside them.
  else if (hasAny(sleepA, [/还不错|不算差/, /not (too |so )?bad/i])) sleep = "same";
  else if (
    hasAny(sleepA, [
      /不太好|不好|睡不着|睡不好|失眠|没睡|醒了好几次|很差/,
      /not (very |too )?well|poorly|badly|couldn'?t sleep|did ?n[o']t sleep|woke up (a lot|many)|bad/i,
    ])
  )
    sleep = "worse";
  else if (hasAny(sleepA, [/很好|挺好|不错|比平时好/, /very well|better|great/i]))
    sleep = "better";
  else if (hasAny(sleepA, [/还好|一样|正常|好/, /well|good|ok(ay)?|fine|same|normal/i]))
    sleep = "same";

  // --- appetite ---
  let appetite: ActiveCheckin["appetite"] = "unknown";
  if (UNKNOWN_RE.test(appetiteA)) appetite = "unknown";
  else if (
    hasAny(appetiteA, [
      /没胃口|吃不下|不想吃|没有吃/,
      /no appetite|could ?n[o']t eat|did ?n[o']t eat/i,
    ])
  )
    appetite = "poor";
  else if (
    hasAny(appetiteA, [
      /一点点|一点|只吃了|吃得少|差/,
      /only (ate|had)|a (little|bit)|porridge|less than usual|small/i,
    ])
  )
    appetite = "reduced";
  else if (
    hasAny(appetiteA, [/一样|正常|很好|好|不错/, /normal(ly)?|same|usual|well|good|fine|ok(ay)?/i])
  )
    appetite = "normal";

  // --- mood ---
  let mood: ActiveCheckin["mood"] = "unknown";
  if (UNKNOWN_RE.test(moodA)) mood = "unknown";
  else if (
    hasAny(moodA, [/很难过|很害怕|很慌|想哭/, /distress|very (sad|scared|anxious)|awful/i])
  )
    mood = "distressed";
  else if (
    hasAny(moodA, [
      /不太好|不好|难过|低落|烦|闷|孤单|没劲/,
      /not (very |too )?good|low|down|sad|lonely|bored|tired of/i,
    ])
  )
    mood = "low";
  else if (hasAny(moodA, [/很好|开心|不错|挺好/, /good|happy|great|cheerful/i]))
    mood = "good";
  else if (hasAny(moodA, [/还好|还可以|还行|一般|一样|正常/, /ok(ay)?|fine|same|normal|so-so|alright/i]))
    mood = "neutral";

  // --- medication ---
  let medication: MedicationStatus = "not_applicable";
  if (
    hasAny(medA, [
      /不记得|不太记得|忘了有没有|不确定|好像/,
      /forgot whether|can'?t remember|not sure|unsure|maybe/i,
    ])
  )
    medication = "unsure";
  else if (
    hasAny(medA, [
      /没吃|没有吃|忘记吃|忘了吃|^\s*(没有|没)\s*$/,
      /missed|forgot to take|did ?n[o']t take|skipped|^\s*no\.?\s*$/i,
    ])
  )
    medication = "missed";
  else if (hasAny(medA, [/吃了|吃过了|有吃/, /taken|took|yes|i did|have taken/i]))
    medication = "taken";
  else if (hasAny(medA, [/不用吃|没有药/, /no medicine|don'?t take any/i]))
    medication = "not_applicable";
  else if (medA && !UNKNOWN_RE.test(medA)) medication = "unsure";

  // --- urgent flags (mainly from the symptoms answer, but scan everything) ---
  const urgent: UrgentFlag[] = [];
  const fallNegated = hasAny(all, [
    /没有跌倒|没跌倒|没有摔|没摔/,
    /did ?n[o']t fall|no fall|not fallen/i,
  ]);
  const dizzinessNegated = hasAny(all, [
    /没有头晕|没头晕|不头晕|没有晕|没晕/,
    /no dizziness|not dizzy|no giddiness|not giddy/i,
  ]);
  const fallMentioned = hasAny(all, [/跌倒|摔倒|摔了|跌了/, /\bfell\b|\bfall\b|fallen/i]);
  if (fallMentioned && !fallNegated) urgent.push("fall");
  if (hasAny(all, [/胸口?痛|胸闷/, /chest (pain|tight)/i])) urgent.push("chest_pain");
  if (hasAny(all, [/呼吸(困难|不顺|不舒服)|喘不过/, /breath(ing)? (trouble|difficult|hard)|short of breath/i]))
    urgent.push("breathing_difficulty");
  if (hasAny(all, [/糊涂|迷糊|记不得自己|不认得/, /confus/i])) urgent.push("confusion");
  if (!dizzinessNegated && hasAny(all, [/(很|非常|特别)晕|晕得厉害|站不稳/, /(very|severe(ly)?|really) dizzy/i]))
    urgent.push("severe_dizziness");
  else if (!dizzinessNegated && hasAny(all, [/头晕|晕/, /dizzy|dizziness|giddy/i]))
    urgent.push("dizziness");

  // --- mobility (combine activity answer + symptoms answer) ---
  let mobility: MobilityStatus = "unknown";
  const mobilityText = actA + " " + sympA;
  const painNegated = hasAny(mobilityText, [
    /没有.*(痛|疼)|没.*(痛|疼)|不痛|不疼|没有不舒服/,
    /no pain|not painful|does ?n[o']t hurt|no discomfort/i,
  ]);
  const painMentioned = !painNegated && hasAny(mobilityText, [
    /痛|疼|酸痛/,
    /pain|hurt|sore|ache/i,
  ]);
  const cannotGetUp = hasAny(all, [/起不来|站不起来|爬不起来/, /can ?n[o']t get up|unable to get up/i]);
  if (urgent.includes("fall") || cannotGetUp) mobility = "fall_reported";
  else if (painMentioned) mobility = "pain";
  else if (
    hasAny(actA, [
      /没出门|没有出门|在家|走得少|没怎么走|不想动/,
      /stayed (at )?home|did ?n[o']t go out|less than usual|hardly walked/i,
    ])
  )
    mobility = "reduced";
  else if (hasAny(actA, [/一样|正常|有出门|散步|走了/, /usual|normal|walked|went (out|downstairs)|as always/i]))
    mobility = "normal";
  if (cannotGetUp && !urgent.includes("fall")) urgent.push("fall");

  return { sleep, appetite, mood, medication, mobility, urgent_flags: urgent };
}

// ---------- OpenAI Structured Outputs path ----------

const EXTRACTION_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    sleep: { type: "string", enum: ["better", "same", "worse", "unknown"] },
    appetite: { type: "string", enum: ["normal", "reduced", "poor", "unknown"] },
    mood: { type: "string", enum: ["good", "neutral", "low", "distressed", "unknown"] },
    medication: { type: "string", enum: ["taken", "missed", "unsure", "not_applicable"] },
    mobility: { type: "string", enum: ["normal", "reduced", "pain", "fall_reported", "unknown"] },
    urgent_flags: {
      type: "array",
      items: {
        type: "string",
        enum: ["fall", "chest_pain", "breathing_difficulty", "confusion", "severe_dizziness", "dizziness"],
      },
    },
  },
  required: ["sleep", "appetite", "mood", "medication", "mobility", "urgent_flags"],
} as const;

async function extractWithOpenAI(answers: string[]): Promise<ActiveCheckin> {
  const questionLabels = [
    "How did you sleep last night?",
    "Did you eat normally today?",
    "How is your mood today?",
    "Did you take your usual medicine?",
    "Did you walk or move around as usual?",
    "Any fall, pain, dizziness, or breathing trouble today?",
  ];
  const transcript = answers
    .map((a, i) => `Q${i + 1}: ${questionLabels[i]}\nA${i + 1}: ${a || "(no answer)"}`)
    .join("\n");

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You extract daily care check-in answers from an older adult into a fixed JSON schema. " +
            "Answers may be in English, Mandarin, or mixed. Be conservative: if an answer is missing or unclear, use 'unknown' (or 'not_applicable' for medication). " +
            "'dizziness' is for mild dizziness; 'severe_dizziness' only when clearly severe. " +
            "Only include 'fall' if a fall actually happened (not if they say they did NOT fall). " +
            "You do NOT assess risk, diagnose, or advise.",
        },
        { role: "user", content: transcript },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "active_checkin", strict: true, schema: EXTRACTION_SCHEMA },
      },
    }),
  });
  if (!res.ok) throw new Error(`OpenAI API error ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return JSON.parse(data.choices[0].message.content) as ActiveCheckin;
}

export async function extractCheckin(
  answers: string[]
): Promise<{ result: ActiveCheckin; source: "llm" | "rules" }> {
  if (process.env.OPENAI_API_KEY) {
    try {
      return { result: await extractWithOpenAI(answers), source: "llm" };
    } catch (err) {
      console.error("[extract] OpenAI failed, falling back to rules:", err);
    }
  }
  return { result: extractWithRules(answers), source: "rules" };
}
