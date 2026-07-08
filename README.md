# CareLoop SG - Hackathon MVP

CareLoop SG is a Healthy Longevity prototype for family caregivers. It combines
passive wearable-style signals with a one-minute multilingual voice check-in, then
turns the combined signals into a non-diagnostic caregiver summary, alert draft,
call script, and GP/care-coordinator summary.

Track: Codex for Healthcare 2026 - Healthy Longevity  
Theme fit: preventive care, patient engagement, longevity data, healthy-ageing
assistants, care for older adults, mental wellbeing, and physical health/frailty.

All demo data is synthetic. CareLoop SG is not a medical device, not a diagnostic
tool, and not a replacement for a clinician or emergency service.

## Submission Assets

- Source code: https://github.com/leini8891/CareLoop
- PRD: `PRD_CareLoop_SG.md`
- Slides: pending team pitch deck
- Demo video: pending team recording
- README declarations: included below

## Quick Start

```bash
npm install
npm run dev
```

Open:

- Home: http://localhost:3000
- Elder check-in: http://localhost:3000/elder
- Caregiver dashboard: http://localhost:3000/caregiver

Optional LLM extraction:

```bash
# .env.local
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

The app works without an API key. If no key is configured, check-in extraction
falls back to deterministic bilingual keyword rules.

## Demo Flow

1. Open `/caregiver` and click `Load demo check-ins`.
2. Select Mdm Tan to show the Amber loop:
   - passive signals below baseline
   - Mandarin check-in with appetite, medication, sleep, and knee-pain concerns
   - caregiver summary, recommended action, alert draft, call script, GP summary
   - weekly voice check-in summary
3. Select Uncle Rahman to show a Green stable case.
4. Select Mdm Lim to show a Red fall/dizziness case.
5. Click `Reset`, select Mdm Lim, then use
   `Simulate: no response for 5 min -> escalate` to show passive fall
   no-response escalation.

The elder-facing flow is:

`/elder` -> `Start check-in` -> 6 CN/EN questions -> voice or text answer ->
`Today I heard...` confirmation -> consent -> caregiver dashboard update.

## What Works End To End

- Synthetic wearable monitoring for 3 personas.
- Personal-baseline anomaly detection for steps, resting heart rate, sleep, and
  fall event.
- Mandarin and English elder check-in.
- Browser Web Speech API voice input with text fallback.
- Fixed structured output schema for active check-in fields.
- Optional OpenAI structured extraction with deterministic fallback.
- Passive + active risk fusion into Green, Amber, or Red.
- Deterministic risk rules; the LLM never sets risk level.
- Caregiver dashboard with passive cards, active summary, reasons, action, alert
  draft, call script, and GP summary.
- Consent gate: if the elder does not share details, the caregiver sees only
  passive signals and a completion note.
- No-response escalation for passive fall event.
- Shared check-in history and weekly voice-derived summary.

## Team Members And Workstreams

Final registered names/emails should match the onsite team formation form before
upload. Current workstream split:

| Member | Role | Main contribution |
| --- | --- | --- |
| Bonnie Xiao | Product + Data Science | PRD, Healthy Longevity framing, voice check-in schema, risk narrative, demo/pitch support |
| Team member 2 | Data Science | Wearable baseline logic, synthetic data, threshold review, evaluation support |
| Team member 3 | Full-stack Engineering | Caregiver dashboard, alert UI, report/history UI |
| Team member 4 | Full-stack Engineering | Elder check-in, voice/text input, multilingual UX |
| Team member 5 | Full-stack Engineering | API routes, integration, deployment, demo hardening |

## AI Models, APIs, And Tools Used

- OpenAI Codex: used as the coding assistant for PRD iteration, code generation,
  review, debugging, and README preparation.
- OpenAI API, optional: `OPENAI_API_KEY` enables structured extraction in
  `src/lib/extract.ts`.
- Default model: `gpt-4o-mini`, configurable through `OPENAI_MODEL`.
- Browser Web Speech API: used for elder-facing voice input when supported by
  the browser.
- Deterministic fallback: bilingual keyword extraction and local risk rules keep
  the demo working without network/API access.

## Data And Datasets Used

- No real patient data.
- No real wearable account or HealthKit data.
- No real audio is stored.
- All personas, check-in transcripts, wearable readings, and 7-day histories are
  synthetic fixtures in `src/lib/personas.ts` and `src/app/api/demo/route.ts`.
- Public datasets listed in the enablement session informed the direction only;
  they are not imported into this MVP.

## Safety And Compliance Declarations

- Non-diagnostic: CareLoop SG surfaces care signals and summaries only.
- Human-in-the-loop: caregivers and clinicians decide follow-up actions.
- No medication dosing or treatment recommendations.
- Red scenarios use conservative language: contact caregiver now and seek
  medical help if symptoms are severe, worsening, or ongoing.
- Consent-aware: caregiver check-in details are withheld if the elder chooses
  not to share.
- Data minimization: demo stores only the synthetic fields needed for the
  caregiver workflow.
- Alerts are drafts only and are never sent to real WhatsApp/SMS/email channels.

## Current Limitations

- In-memory store only; data resets when the server restarts.
- Wearable readings are synthetic and do not connect to Apple HealthKit, Garmin,
  Fitbit, or smart-ring APIs.
- Voice input depends on browser Web Speech API support; text input is the
  reliable fallback.
- OpenAI extraction is optional; no API key is required for the demo path.
- The dashboard is optimized for hackathon demonstration, not production access
  control or clinical governance.

## Architecture

```text
src/lib/
  types.ts       PRD schema types
  personas.ts    synthetic profiles + wearable history
  extract.ts     answers -> ActiveCheckin (OpenAI structured output or rules)
  risk.ts        deterministic Green / Amber / Red risk engine
  summaries.ts   caregiver text templates
  store.ts       in-memory check-in and fall-response state

src/app/api/
  checkin/            POST structured check-in preview or commit
  checkin/latest/     GET latest shared result + call script + GP summary
  checkins/           GET shared history + weekly summary
  profiles/           GET personas + passive status + wearable history
  fall-response/      POST no-response escalation state
  demo/               POST seed/reset demo data

src/app/
  elder/              elder home + watch-style entry
  elder/checkin/      six-question voice/text check-in
  caregiver/          caregiver dashboard
```

Rule: the model may extract and summarize, but final risk always comes from
`src/lib/risk.ts`.
