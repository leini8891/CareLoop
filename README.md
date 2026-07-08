<div align="center">

# 🩺 CareLoop SG

### Passive wearable signals + a 1-minute multilingual voice check-in → a non-diagnostic caregiver alert

_Closing Singapore's lifespan–healthspan gap, one daily check-in at a time._

<br/>

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Built with Codex](https://img.shields.io/badge/Built%20with-OpenAI%20Codex-10A37F?logo=openai&logoColor=white)](https://developers.openai.com/codex/)

[![Track](https://img.shields.io/badge/Track-Healthy%20Longevity-0EA5A4)](#)
[![Languages](https://img.shields.io/badge/Check--in-EN%20%2F%20中文-6366F1)](#)
[![Non-diagnostic](https://img.shields.io/badge/⚕️-Non--diagnostic-F59E0B)](#)
[![Synthetic data](https://img.shields.io/badge/Data-Synthetic%20only-64748B)](#)

</div>

> [!IMPORTANT]
> **All demo data is synthetic.** CareLoop SG is **not** a medical device, **not** a
> diagnostic tool, and **not** a replacement for a clinician or emergency service.
> The AI may extract and summarize, but the **risk level is always decided by
> deterministic rules** in [`src/lib/risk.ts`](src/lib/risk.ts) — never by the model.

---

## 🎯 What it does

CareLoop SG is a **Healthy Longevity** prototype for family caregivers. It fuses two
streams of everyday signals and turns them into something a caregiver can act on in
under 10 seconds:

```
  Passive wearable-style signals            Active 1-min multilingual check-in
  (steps · resting HR · sleep · fall)   +   (sleep · appetite · mood ·
                                             medication · activity · symptoms)
                          │
                          ▼
        Deterministic fusion → 🟢 Green / 🟡 Amber / 🔴 Red
                          │
                          ▼
   Caregiver summary · recommended action · alert draft ·
   call script · GP / care-coordinator summary
```

**Theme fit:** preventive care · patient engagement · longevity data · healthy-ageing
assistants · care for older adults · mental wellbeing · physical health & frailty.

<details>
<summary><b>📚 Table of contents</b></summary>

- [Quick Start](#-quick-start)
- [Demo Flow](#-demo-flow)
- [What Works End to End](#-what-works-end-to-end)
- [Architecture](#-architecture)
- [AI, APIs & Tools](#-ai-models-apis--tools-used)
- [Data & Datasets](#-data--datasets-used)
- [Safety & Compliance](#-safety--compliance-declarations)
- [Current Limitations](#-current-limitations)
- [Team & Workstreams](#-team--workstreams)
- [Submission Assets](#-submission-assets)

</details>

---

## 🚀 Quick Start

```bash
npm install
npm run dev
```

| Surface | URL |
| --- | --- |
| 🏠 Home | http://localhost:3000 |
| 👴 Elder check-in | http://localhost:3000/elder |
| 👨‍👩‍👧 Caregiver dashboard | http://localhost:3000/caregiver |

<details>
<summary><b>Optional: enable OpenAI structured extraction</b></summary>

```bash
# .env.local
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

**The app works without an API key.** With no key configured, check-in extraction
falls back to deterministic bilingual keyword rules — the demo never breaks on a
flaky network.

</details>

---

## 🎬 Demo Flow

**Caregiver view** — open `/caregiver` and click **`Load demo check-ins`**:

| Persona | Scenario | Result |
| --- | --- | --- |
| 👵 **Mdm Tan** | Passive signals below baseline + Mandarin check-in (appetite, medication, sleep, knee pain) | 🟡 **Amber** loop with summary, action, alert draft, call script, GP summary |
| 👴 **Uncle Rahman** | Everything within personal baseline | 🟢 **Green**, stable |
| 👵 **Mdm Lim** | Wearable fall + reported dizziness | 🔴 **Red**, urgent |

**No-response escalation** — click `Reset`, select **Mdm Lim**, then
`Simulate: no response for 5 min → escalate` to show a passive fall event
escalating from **Amber-high → Red** with no active check-in (PRD §7.4 / FR-016).

**Elder view** — the full active-check-in flow:

```
/elder → Start check-in → 6 CN/EN questions → voice or text answer
       → "Today I heard…" confirmation → consent → caregiver dashboard updates
```

---

## ✅ What Works End to End

- 🩶 **Synthetic wearable monitoring** for 3 personas with 7-day history.
- 📉 **Personal-baseline anomaly detection** — steps, resting HR, sleep, fall event.
- 🗣️ **Multilingual check-in** — Mandarin & English, voice (Web Speech API) with text fallback.
- 🧾 **Fixed structured-output schema** for every active check-in field.
- 🤖 **Optional OpenAI structured extraction** with a deterministic fallback.
- ⚖️ **Passive + active risk fusion** → 🟢 / 🟡 / 🔴, with the **LLM never setting the risk level**.
- 🖥️ **Caregiver dashboard** — passive cards, active summary, reasons, action, alert draft, call script, GP summary.
- 🔐 **Consent gate** — if the elder declines to share, the caregiver sees only passive signals + a completion note.
- ⏱️ **No-response escalation** for a passive fall event.
- 🗂️ **Shared check-in history** + weekly voice-derived summary.

---

## 🧩 Architecture

```text
src/lib/
  types.ts       PRD schema types
  personas.ts    synthetic profiles + wearable history
  extract.ts     answers → ActiveCheckin (OpenAI structured output or rules)
  risk.ts        deterministic Green / Amber / Red risk engine  ← source of truth
  summaries.ts   caregiver text templates
  store.ts       in-memory check-in and fall-response state

src/app/api/
  checkin/            POST structured check-in preview or commit
  checkin/latest/     GET latest shared result + call script + GP summary
  checkins/           GET shared history + weekly summary
  profiles/           GET personas + passive status + wearable history
  fall-response/      POST no-response escalation state
  demo/               POST seed / reset demo data

src/app/
  elder/              elder home + watch-style entry
  elder/checkin/      six-question voice / text check-in
  caregiver/          caregiver dashboard
```

> [!NOTE]
> **Design rule:** the model may _extract_ and _summarize_, but the final risk level
> always comes from [`src/lib/risk.ts`](src/lib/risk.ts). This keeps risk
> classification deterministic, auditable, and independent of model output.

---

## 🧠 AI Models, APIs & Tools Used

- **OpenAI Codex** — coding assistant for PRD iteration, code generation, review, debugging, and README preparation.
- **OpenAI API** _(optional)_ — `OPENAI_API_KEY` enables structured extraction in [`src/lib/extract.ts`](src/lib/extract.ts).
- **Default model** — `gpt-4o-mini`, configurable via `OPENAI_MODEL`.
- **Browser Web Speech API** — elder-facing voice input where supported.
- **Deterministic fallback** — bilingual keyword extraction + local risk rules keep the demo working offline.

## 🗂️ Data & Datasets Used

- ❌ No real patient data.
- ❌ No real wearable account or HealthKit data.
- ❌ No real audio is stored.
- ✅ All personas, transcripts, wearable readings, and 7-day histories are **synthetic fixtures** in [`src/lib/personas.ts`](src/lib/personas.ts) and [`src/app/api/demo/route.ts`](src/app/api/demo/route.ts).
- ℹ️ Public datasets from the enablement session informed direction only; they are **not** imported into this MVP.

## 🔒 Safety & Compliance Declarations

| Principle | How CareLoop SG applies it |
| --- | --- |
| **Non-diagnostic** | Surfaces care signals and summaries only. |
| **Human-in-the-loop** | Caregivers and clinicians decide every follow-up action. |
| **No dosing / treatment** | Never recommends medication doses or treatments. |
| **Conservative Red language** | "Contact caregiver now; seek medical help if symptoms are severe, worsening, or ongoing." |
| **Consent-aware** | Check-in details are withheld if the elder chooses not to share. |
| **Data minimization** | Stores only the synthetic fields the caregiver workflow needs. |
| **Draft-only alerts** | Alerts are never sent to real WhatsApp / SMS / email channels. |

## ⚠️ Current Limitations

- In-memory store only — data resets when the server restarts.
- Wearable readings are synthetic; no Apple HealthKit / Garmin / Fitbit / smart-ring integration.
- Voice input depends on browser Web Speech API support; text input is the reliable fallback.
- OpenAI extraction is optional; no API key is required for the demo path.
- Optimized for hackathon demonstration, not production access control or clinical governance.

---

## 👥 Team & Workstreams

> Final registered names/emails should match the onsite team-formation form before upload.

| Member | Role | Main contribution |
| --- | --- | --- |
| **Bonnie Xiao** | Product + Data Science | PRD, Healthy Longevity framing, voice check-in schema, risk narrative, demo/pitch support |
| Team member 2 | Data Science | Wearable baseline logic, synthetic data, threshold review, evaluation support |
| Team member 3 | Full-stack Engineering | Caregiver dashboard, alert UI, report/history UI |
| Team member 4 | Full-stack Engineering | Elder check-in, voice/text input, multilingual UX |
| Team member 5 | Full-stack Engineering | API routes, integration, deployment, demo hardening |

## 📦 Submission Assets

- **Source code** — https://github.com/leini8891/CareLoop
- **PRD** — [`PRD_CareLoop_SG.md`](PRD_CareLoop_SG.md)
- **Slides** — _pending team pitch deck_
- **Demo video** — _pending team recording_
- **README declarations** — included above

<div align="center">
<br/>

**Codex for Healthcare 2026 · Healthy Longevity**
_Synthetic data · Non-diagnostic · Human-in-the-loop_

</div>
