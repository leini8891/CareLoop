# CareLoop SG — Hackathon MVP

Passive wearable monitoring + active multilingual check-in for healthy ageing.
Codex for Healthcare (A*STAR × IMDA × OpenAI), Healthy Longevity track.
**Synthetic data only · non-diagnostic · human-in-the-loop.** See `PRD_CareLoop_SG.md`.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

Optional — LLM extraction (falls back to bilingual keyword rules without it):

```bash
# .env.local
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini   # optional override
```

## What works end-to-end (P0: active multilingual check-in)

`/elder` → 开始签到 → 6 questions (EN/中文, voice via Web Speech API with text
fallback) → "Today I heard…" confirm → consent → result stored →
`/caregiver` dashboard shows fused Green/Amber/Red, summary, recommended
action, call script, GP summary, alert draft.

Demo scripts for the 3 personas (expected Amber / Green / Red) are in PRD §13.

## What is mock / shell only

- Wearable data: synthetic seed in `src/lib/personas.ts` (no HealthKit)
- 7-day trend chart, History button
- Alerts are drafts only, never sent

## Architecture

```
src/lib/
  types.ts      PRD §9.3 schema types
  personas.ts   synthetic profiles + wearable seed (DS teammate: replace)
  extract.ts    answers -> ActiveCheckin (OpenAI structured output | keyword rules)
  risk.ts       deterministic risk engine, PRD §9.4 (DS teammate: owns thresholds)
  summaries.ts  caregiver text templates (can be LLM-polished later)
  store.ts      in-memory check-in store (backend teammate: swap for DB)
src/app/api/
  checkin/            POST {profile_id, language, answers[6], commit}
  checkin/latest/     GET ?profile_id=  -> latest result + call script + GP summary
  profiles/           GET personas + passive anomalies + 7-day history
```

Rule #1 from the PRD: **the LLM never sets the risk level** — extraction only.
`fused_risk` always comes from `risk.ts`. Keep it that way.
