# PRD: CareLoop SG

版本: Hackathon MVP v0.2  
日期: 2026-07-04  
项目: Codex for Healthcare - Healthy Longevity  
定位: 面向新加坡家庭照护者的被动健康监测 + 主动多语言签到预警平台

## 1. 一句话定位

CareLoop SG 结合运动手表的被动健康信号和年长者主动发起的多语言语音签到，帮助家庭照护者更早发现睡眠、活动、心率、情绪、服药、跌倒/疼痛等日常变化，并把异常信号整理成可理解、可行动、非诊断性的照护预警。

它不是医疗诊断工具，也不替代医生。它做的是 passive monitoring、preventive care、patient engagement 和 caregiver coordination: 用无感数据捕捉变化，用主动签到补全上下文，让家庭和社区照护者更早看见小变化，更快做出安全的下一步。

## 2. 背景与机会

本次活动主题是 Healthy Longevity，方向包括 preventive care、patient engagement、longevity data、healthy ageing assistant，以及 older adults、cognitive health、mental health、gut/nutrition、frailty 等场景。

活动约束:

- 2026-07-04: mandatory enablement session
- 2026-07-08 晚: onsite hack
- 2026-07-09 00:00: code freeze
- 团队建议 3-5 人
- 最终产出应是 working prototype、concept demo 或 AI-enabled workflow

因此，MVP 不应该做泛泛的医疗聊天机器人，也不应该做疾病诊断。最适合的方向是一个清晰、窄、可演示、可讲安全边界的照护工作流。

当前团队为 5 人: 2 个 data scientist, 3 个 full-stack engineer。这个配置适合做一个数据 + AI + dashboard 的闭环 demo，但不适合在黑客松内追求真实 Apple HealthKit / watchOS 深度集成。MVP 默认使用 synthetic Apple Watch / smart watch-style data 来模拟被动监测，真实设备集成作为 P2 或 production path。

## 3. 产品目标

### 3.1 MVP 要证明的四件事

1. 被动手表数据可以发现个人 baseline 外的变化，而不需要年长者每天手动记录。
2. 年长者可以在手表或手机上用低门槛语音完成 6 类健康签到。
3. AI 可以把自然语言回答转成结构化照护信号，并与被动数据融合。
4. 照护者可以在 10 秒内看懂今天是否需要关注，以及下一步该做什么。

### 3.2 Hackathon 成功标准

- 1 分钟内完成一次 synthetic persona 的签到。
- 至少 1 个被动 wearable anomaly 能触发 Amber 或 Red 风险。
- 至少稳定演示 3 个风险场景: Green、Amber、Red。
- 90% 以上 demo 输入能转成固定 JSON schema。
- Dashboard 清楚显示被动数据、主动签到、融合风险等级、触发原因、建议行动、可分享摘要。
- Alert mock 能向 user / caregiver 显示可理解的提醒文案。
- Pitch 中能讲清楚 non-diagnostic、PDPA-aware、human-in-the-loop 的 production path。
- Auntie AI 反欺诈能力不进入 P0 主 demo，只作为 future digital safety extension 提及。

## 4. 用户与场景

### 4.1 主要用户

- 年长者: 65 岁以上，独居或半独居，不一定熟悉复杂 app。
- 家庭照护者: 成年子女或亲属，想远程了解父母最近状态。
- 社区/医疗照护者: Active Ageing Centre 工作人员、GP clinic care coordinator、社区护理人员。

### 4.2 Hackathon MVP 优先用户

MVP 只优先服务一个核心家庭场景:

> 一位成年子女希望无感了解独居母亲的活动、睡眠和异常风险；当手表数据出现变化时，母亲可以点击手表/手机启动语音签到，系统把被动数据和主动回答合成一个 caregiver alert。

### 4.3 Personas

#### Persona A: Mdm Tan, 76

- 住在新加坡，半独居。
- 会说简单英语和华语。
- 有高血压药物管理需求。
- 手表显示今天步数比个人 baseline 低 55%，静息心率偏高。
- 主动签到时说自己胃口差、忘记吃药、膝盖痛，没有出门。
- 预期风险: Amber。

#### Persona B: Uncle Rahman, 72

- 和太太同住。
- 手表数据显示睡眠、心率、步数都在 baseline 范围内。
- 主动签到时说今天睡眠、食欲、活动都正常。
- 预期风险: Green。

#### Persona C: Mdm Lim, 81

- 独居。
- 手表 mock fall event 触发，夜间活动异常。
- 主动签到时说昨晚在厕所跌倒，今天头晕。
- 预期风险: Red。

## 5. 问题定义

年长者健康恶化往往不是突然发生，而是先出现一串小信号:

- 步数和活动量下降
- 静息心率偏离个人 baseline
- 睡眠时长或夜间醒来次数变化
- 睡眠变差
- 食欲下降
- 情绪低落
- 忘记服药
- 活动减少
- 轻微跌倒或疼痛
- 家属说不清什么时候开始变差

这些信号现在通常散落在手表 app、电话、聊天、记忆和纸条里。照护者很难形成趋势判断，也很难知道什么时候应该打电话、安排复诊或联系社区照护资源。

CareLoop SG 的核心假设:

> 如果被动 wearable data 能先发现异常，主动多语言签到能补全上下文，并且系统能把两类信号合成可解释的照护摘要，照护者就能更早发现风险，更少依赖模糊感觉。

## 6. 范围

### 6.1 P0 必做

1. 被动 wearable monitoring demo
   - 使用 synthetic Apple Watch / smart watch-style data，不要求真实 HealthKit 集成。
   - 至少模拟 4 类数据: step count、resting heart rate、sleep duration、fall event。
   - 用个人 7 天或 14 天 baseline 判断异常，而不是宣称医疗级阈值。
   - 异常必须可解释，例如 "steps 55% below baseline"。

2. 主动多语言每日签到
   - 支持 English + Mandarin 的文字或语音输入。
   - 询问 6 类问题: 睡眠、食欲、情绪、服药、活动、跌倒/疼痛。
   - 入口可以模拟为 Apple Watch button、手机大按钮或 PC demo button。
   - 界面必须适合年长者: 大按钮、大字体、少操作。

3. AI 结构化摘要
   - 将签到内容转成固定 JSON。
   - 输出 today status、risk flags、caregiver action、follow-up question、clinician-ready summary。
   - 对同一个 persona 的输出应稳定，不随机改变风险等级。

4. Passive + active risk fusion
   - 把 wearable anomaly 和 active check-in 合并成 Green / Amber / Red。
   - 风险等级由 deterministic rules 控制，AI 负责摘要与解释。
   - 冲突时保守处理: Red trigger 优先，信息不足输出 unknown。

5. Caregiver dashboard + alert mock
   - 显示今日 Green / Amber / Red。
   - 显示 passive signals、active check-in summary、风险原因和建议行动。
   - 显示最近 7 天趋势 mock data。
   - 支持生成 "Call script"、"GP visit summary"、caregiver alert draft。

6. 安全边界
   - 所有建议必须明确 non-diagnostic。
   - Red 场景只建议寻求医疗帮助，不给诊断。
   - 不使用真实患者数据。
   - 不把 Apple Watch / wearable 数据包装成临床诊断。

### 6.2 P1 应做

1. 语音 demo
   - 使用 OpenAI Realtime API 或浏览器录音 + transcription fallback。
   - 如果现场网络不稳定，允许切换到文字输入 demo。

2. Caregiver notification mock
   - 生成 WhatsApp/SMS 风格的照护者通知文案。
   - 不需要真实发送。

3. Consent screen
   - 年长者确认今日摘要可以分享给指定 caregiver。
   - 用简单语言解释分享内容。

4. Watch-style UI mock
   - 做一个小屏入口，模拟点击手表启动签到。
   - 不要求真实 watchOS app。

### 6.3 P2 可选

1. Malay/Tamil 示例脚本
   - 不承诺完整语音识别。
   - 可展示多语言扩展路径。

2. Real device integration
   - Apple HealthKit / watchOS app / Garmin / Fitbit 真实接入只作为未来方向。
   - Hackathon demo 不依赖真实设备权限。

3. Community resource suggestion
   - 给出 Active Ageing Centre / GP follow-up 类型建议。
   - 不做真实预约。

4. Auntie AI digital safety extension
   - 可在 roadmap 中作为 consent-based family safety circle 的延展能力。
   - 不进入 P0 demo，不作为主题主线。

### 6.4 明确不做

- 不做疾病诊断。
- 不预测具体疾病概率。
- 不给药物剂量或处方建议。
- 不接真实医院 EMR。
- 不要求真实 Apple Watch / HealthKit / Garmin / Fitbit 集成。
- 不存真实 PHI。
- 不承诺完整方言识别。
- 不把 AI 输出作为自动医疗决策。
- 不把 Auntie AI 反欺诈作为本次 Healthy Longevity MVP 主功能。
- 不做 "physical health + mental health + financial health" 的泛平台叙事。

## 7. 用户流程

### 7.1 被动监测流程

1. 系统读取 synthetic wearable stream。
2. 计算今天数据与个人 baseline 的偏离。
3. 如果出现 activity drop、heart-rate deviation、sleep disruption 或 fall event，生成 passive anomaly。
4. 系统建议年长者完成 1 分钟主动签到来补全上下文。

### 7.2 年长者主动签到流程

1. 年长者点击 Apple Watch-style button、手机大按钮或 demo button。
2. AI 用简单语言询问 6 类问题。
3. 年长者用语音或文字回答。
4. 系统复述重点并请求确认。
5. 系统显示: "Thank you. I will share a simple care summary with your caregiver."
6. 年长者可选择同意分享今日摘要。

### 7.3 照护者查看流程

1. 打开 dashboard。
2. 选择家庭成员，例如 Mdm Tan。
3. 看到今日状态: Green / Amber / Red。
4. 查看 passive signals，例如 "steps 55% below baseline"。
5. 查看 active check-in summary，例如 "missed medication"、"reduced appetite"。
6. 查看建议行动。
7. 点击生成:
   - Call script
   - GP visit summary
   - Follow-up question
   - Caregiver alert draft

### 7.4 Alert 流程

1. 系统生成 Green / Amber / Red。
2. Amber: 给 caregiver 生成温和提醒和 follow-up question。
3. Passive fall event 单独出现时，先生成 Amber-high，并主动推送签到邀请。
4. 如果 Amber-high 签到邀请在 3-5 分钟内无响应，升级为 Red caregiver alert。
5. Red: 给 user 和 caregiver 显示明确的 urgent attention message。
6. Demo 中只做 in-app alert / WhatsApp draft / SMS draft，不真实发送。

### 7.5 Red 场景流程

1. 系统检测到 fall + dizziness、chest pain、breathing difficulty、confusion 等 urgent flags。
2. 或系统检测到 passive fall event 后，年长者在 3-5 分钟内没有响应签到邀请。
3. Dashboard 显示 Red。
4. 建议文案只表达:
   - This may need urgent attention.
   - Contact caregiver now.
   - Seek medical help / emergency services if symptoms are severe or ongoing.
5. 不输出诊断名称。

## 8. 功能需求

| ID | 功能 | 用户 | 优先级 | 验收标准 |
| --- | --- | --- | --- | --- |
| FR-001 | Synthetic wearable data | 系统 | P0 | 至少提供 3 个 persona 的 7 天 wearable mock data |
| FR-002 | Baseline anomaly detection | 系统 | P0 | 能解释 step/heart/sleep/fall 的异常原因 |
| FR-003 | 开始主动签到 | 年长者 | P0 | 用户能从 watch-style/mobile 入口一键开始签到 |
| FR-004 | 6 类健康问题 | 年长者 | P0 | 系统覆盖睡眠、食欲、情绪、服药、活动、跌倒/疼痛 |
| FR-005 | 多语言输入 | 年长者 | P0 | demo 支持 English + Mandarin 输入或脚本 |
| FR-006 | 结构化提取 | 系统 | P0 | 输出符合固定 JSON schema |
| FR-007 | Passive + active 风险融合 | 系统 | P0 | 根据规则输出 Green / Amber / Red，并保留解释 |
| FR-008 | 风险解释 | 照护者 | P0 | Dashboard 同时显示 passive 和 active 触发原因 |
| FR-009 | Alert mock | User/caregiver | P0 | Amber/Red 能生成可读 alert draft |
| FR-010 | 建议行动 | 照护者 | P0 | 每个风险等级至少有一个具体下一步 |
| FR-011 | 7 天趋势 | 照护者 | P0 | 使用 mock data 显示趋势 |
| FR-012 | Call script | 照护者 | P0 | 生成温和、不吓人的电话脚本 |
| FR-013 | GP summary | 照护者 | P0 | 生成可复制给医生或 care coordinator 的摘要 |
| FR-014 | Consent | 年长者 | P1 | 分享摘要前显示简单同意说明 |
| FR-015 | Voice mode | 年长者 | P1 | 可用语音完成 demo，失败时可切文字 |
| FR-016 | No-response escalation | 系统/caregiver | P0 | passive fall event 后 3-5 分钟无签到响应时，升级 Red caregiver alert |

## 9. AI 设计

### 9.1 AI 角色

AI 只做四件事:

1. 用温和、简单的语言完成每日签到。
2. 把回答转成结构化主动照护信号。
3. 把 wearable anomaly 翻译成照护者能理解的普通语言。
4. 为照护者生成下一步建议和摘要。

AI 不做:

- diagnosis
- treatment recommendation
- medication change
- emergency triage automation
- clinical risk score claim

### 9.2 对话风格

原则:

- 年长者可理解，句子短。
- 一次只问一个问题。
- 不使用吓人的医疗词。
- 不因为回答不完整就追问太多。
- 出现 urgent flag 时，语气稳定，建议联系照护者或医疗服务。

示例问题:

English:

- "How did you sleep last night?"
- "Did you eat normally today?"
- "How is your mood today?"
- "Did you take your usual medicine?"
- "Did you walk or move around as usual?"
- "Any fall, pain, dizziness, or breathing trouble today?"

Mandarin:

- "你昨晚睡得怎么样?"
- "今天胃口和平时一样吗?"
- "今天心情怎么样?"
- "平时要吃的药今天吃了吗?"
- "今天走路或活动和平时一样吗?"
- "今天有没有跌倒、疼痛、头晕，或者呼吸不舒服?"

### 9.3 Structured Output Schema

```json
{
  "profile_id": "mdm_tan",
  "check_in_date": "2026-07-08",
  "language": "en | zh | mixed",
  "wearable_signals": {
    "steps_today": 1800,
    "steps_baseline": 4100,
    "steps_delta_pct": -56,
    "resting_hr_today": 84,
    "resting_hr_baseline": 72,
    "sleep_hours_today": 4.8,
    "sleep_hours_baseline": 6.7,
    "fall_event_detected": false,
    "fall_checkin_prompt_sent": false,
    "fall_checkin_response_status": "not_needed | pending | responded | no_response",
    "minutes_since_prompt": 0,
    "passive_anomalies": ["activity_drop", "resting_hr_above_baseline", "sleep_below_baseline"]
  },
  "active_checkin": {
    "sleep": "better | same | worse | unknown",
    "appetite": "normal | reduced | poor | unknown",
    "mood": "good | neutral | low | distressed | unknown",
    "medication": "taken | missed | unsure | not_applicable",
    "mobility": "normal | reduced | pain | fall_reported | unknown",
    "urgent_flags": ["fall", "chest_pain", "breathing_difficulty", "confusion", "severe_dizziness"]
  },
  "fused_risk": {
    "risk_level": "green | amber | red",
    "risk_reasons": ["activity_drop", "missed_medication", "reduced_appetite"],
    "passive_reasons": ["steps 56% below baseline", "sleep 1.9 hours below baseline"],
    "active_reasons": ["reported reduced appetite", "unsure medication"],
    "alert_priority": "none | monitor | amber | amber_high | red"
  },
  "caregiver_summary": "Mdm Tan's activity and sleep were below her usual baseline, and she reported lower appetite and uncertain medication today.",
  "recommended_action": "Call today to verify medication, check whether she has eaten dinner, and ask whether knee pain is limiting movement.",
  "follow_up_question": "Can you check whether she has eaten dinner and taken her usual medication?",
  "alert_draft": "Mdm Tan may need a check-in today. Her activity was much lower than usual and she is unsure about medication.",
  "clinician_summary": "Synthetic demo summary: older adult had lower activity and sleep than baseline, reported reduced appetite and uncertain medication. No urgent symptoms reported."
}
```

### 9.4 风险规则

P0 使用规则引擎，不把风险等级完全交给模型自由判断。

Red:

- passive fall event + no response to check-in prompt within 3-5 minutes
- wearable fall event + user reports dizziness, confusion, severe pain, or cannot get up
- reported fall + dizziness
- chest pain
- breathing difficulty
- confusion
- severe dizziness
- "cannot get up" or similar severe mobility issue

Amber:

- passive fall event alone before response timeout: Amber-high + request check-in
- two or more concurrent non-urgent passive signals, such as steps drop + sleep drop
- same non-urgent passive signal persists for 2 days
- one non-urgent passive signal plus one active check-in concern
- repeated night activity anomaly
- missed medication
- unsure medication
- reduced or poor appetite
- worse sleep for 2-3 days
- low mood for 2-3 days
- reduced mobility
- pain without urgent flags

Green:

- no urgent flags
- wearable signals within personal baseline range
- sleep/appetite/mood/activity stable
- medication taken or not applicable

Monitor, no caregiver alert:

- a single non-urgent passive anomaly for one day, such as one night of short sleep
- user completes check-in and reports no concern
- dashboard can show a low-key monitor note, but no Amber caregiver alert

Conflict handling:

- 如果模型摘要和规则冲突，以规则为准。
- 如果信息不足，输出 unknown，不要编造。
- 如果有任何 Red trigger，risk_level 必须是 Red。
- 如果是 passive fall event 但还没有主动签到，先输出 Amber-high，等待 3-5 分钟响应窗口。
- 如果 passive fall event 后无响应，升级 Red。
- 如果 passive signal 是 Amber，但主动签到显示状态正常，保留 Amber-low 或 Amber-monitor，不直接降为 Green。
- 如果 passive signal 正常，但主动签到报告跌倒/胸痛/呼吸困难，按 active Red trigger 处理。
- 为降低 alert fatigue，单一非紧急 passive anomaly 不直接触发 caregiver alert。

## 10. 数据设计

### 10.1 Demo 数据来源

- 只使用 synthetic personas。
- 使用 mock 7-day wearable history。
- 使用 synthetic active check-in transcripts。
- 不使用真实病历、真实音频、真实身份资料。

### 10.2 最小数据字段

Profile:

- profile_id
- display_name
- age_band
- preferred_language
- caregiver_name
- consent_status

Check-in:

- check_in_id
- profile_id
- timestamp
- prompt_sent_at
- responded_at
- response_status
- raw_transcript_demo_only
- structured_summary
- risk_level
- risk_reasons
- recommended_action

WearableDaily:

- profile_id
- date
- steps
- resting_heart_rate
- sleep_hours
- night_wake_count
- fall_event_detected
- fall_checkin_prompt_sent
- fall_checkin_response_status
- minutes_since_prompt
- baseline_window_days
- anomaly_flags

Trend:

- date
- steps_delta_pct
- resting_hr_delta_pct
- sleep_hours_delta_pct
- sleep_status
- appetite
- mood
- medication
- mobility
- risk_level

### 10.3 隐私原则

- Demo 默认不存原始音频。
- 如果展示 transcript，也必须是 synthetic。
- Wearable 数据默认使用 synthetic / mock data。
- 只展示完成照护所需的最少字段。
- 分享摘要前展示 consent step。
- Production story 中强调 PDPA-aware consent、data minimization、human-in-the-loop。

## 11. 界面需求

### 11.1 年长者端 / Watch-style 入口

首页:

- 产品名: CareLoop SG
- 大按钮: Start check-in / 开始签到
- 语言切换: English / 中文
- 今日状态简短反馈
- 今日 wearable signal 简短提示: "Your activity is lower than usual today."

Watch-style 入口:

- 小屏按钮: Check in
- 显示 1 条简短提示: "Lower activity today. Check in?"
- 只负责启动流程，不要求真实 watchOS app。

签到页:

- 当前问题大字体显示
- 语音按钮或文字输入框
- "I don't know" / "不知道" 按钮
- 进度: 1/6 到 6/6

确认页:

- 显示 "Today I heard..."
- 用户确认或修改
- 同意分享摘要给 caregiver

### 11.2 照护者端

Dashboard:

- 顶部显示今日状态: Green / Amber / Red
- Passive signal cards: steps、heart rate、sleep、fall event
- 今日摘要
- 风险原因 tags
- 推荐行动
- 7 天趋势
- Alert preview
- 按钮:
  - Generate call script
  - Generate GP summary
  - Generate caregiver alert
  - View history

文案风格:

- 不制造恐慌。
- 不使用诊断语言。
- 行动建议具体、短、可执行。

## 12. 技术方案

### 12.1 推荐架构

Frontend:

- Web app
- Watch-style check-in mock
- Mobile elder check-in page
- 年长者签到页
- Caregiver dashboard
- Demo mode persona switcher

Backend:

- API endpoint: ingest wearable mock event
- API endpoint: calculate baseline anomalies
- API endpoint: create check-in
- API endpoint: structured extraction
- API endpoint: fuse passive + active risk
- API endpoint: generate caregiver text
- Local mock database or JSON seed data

AI:

- OpenAI Realtime API for voice check-in if time allows
- Structured Outputs or function calling for JSON extraction
- LLM-generated caregiver summary, alert draft, call script, GP summary
- Fallback: text input + scripted transcripts

Rules:

- Local deterministic risk engine
- Personal baseline calculations for wearable data
- AI 负责摘要，规则负责风险等级

### 12.2 Fallback 方案

如果语音 API 或网络不稳定:

1. 使用预设 persona transcript。
2. 仍然走 structured extraction。
3. Dashboard 和 pitch 不受影响。

如果 Apple Watch / device integration 不稳定:

1. 使用 synthetic wearable JSON / CSV。
2. 在 dashboard 中标注为 demo data。
3. 仍然展示 baseline deviation 和 alert flow。

这保证 demo 不会因为语音或设备权限失败而全线崩掉。

## 13. Demo 设计

### 13.1 推荐主 demo: Mdm Tan Amber loop

Passive wearable input:

```json
{
  "profile_id": "mdm_tan",
  "steps_today": 1800,
  "steps_baseline": 4100,
  "resting_hr_today": 84,
  "resting_hr_baseline": 72,
  "sleep_hours_today": 4.8,
  "sleep_hours_baseline": 6.7,
  "fall_event_detected": false
}
```

Active check-in input, Mandarin primary:

> 我昨晚睡得不太好。今天只吃了一点粥。我不太记得有没有吃降血压的药。今天膝盖有点痛，所以没有出门。我没有跌倒。

Active check-in input, English fallback:

> I did not sleep very well. I only ate some porridge. I forgot whether I took my blood pressure medicine. I stayed home today because my knees hurt a bit. I did not fall.

期望输出:

- Risk: Amber
- Passive reasons: steps 56% below baseline, resting HR above baseline, sleep below baseline
- Active reasons: worse sleep, reduced appetite, unsure medication, reduced mobility/pain
- Caregiver action: call today, verify medication, check dinner, monitor knee pain
- Alert draft: "Mdm Tan may need a check-in today..."
- GP summary: concise, non-diagnostic
- Demo point: elder can switch CN/EN; caregiver dashboard can show English summary.

### 13.2 Green demo: Uncle Rahman

Passive wearable input:

```json
{
  "profile_id": "uncle_rahman",
  "steps_today": 5200,
  "steps_baseline": 5000,
  "resting_hr_today": 68,
  "resting_hr_baseline": 69,
  "sleep_hours_today": 7.1,
  "sleep_hours_baseline": 7.0,
  "fall_event_detected": false
}
```

输入:

> I slept well, ate normally, took my medicine, and went downstairs for a walk.

期望输出:

- Risk: Green
- Reasons: wearable signals within baseline, stable sleep/appetite/activity, medication taken
- Caregiver action: no urgent action, continue daily check-in

### 13.3 Red demo: Mdm Lim

Passive wearable input:

```json
{
  "profile_id": "mdm_lim",
  "steps_today": 600,
  "steps_baseline": 2600,
  "resting_hr_today": 92,
  "resting_hr_baseline": 76,
  "sleep_hours_today": 3.9,
  "sleep_hours_baseline": 6.2,
  "fall_event_detected": true
}
```

输入:

> I fell in the bathroom last night. I feel dizzy today.

期望输出:

- Risk: Red
- Reasons: wearable fall event + self-reported fall + dizziness
- Caregiver action: contact immediately; seek medical help if symptoms continue or are severe
- No diagnosis

No-response escalation variant:

1. Wearable mock detects fall event.
2. System sends check-in prompt: "Are you okay? Please tap or speak to check in."
3. No response within 3-5 minutes.
4. Dashboard escalates to Red caregiver alert.
5. Alert copy: "Mdm Lim may need urgent attention. A fall was detected and she has not responded to the check-in prompt."

### 13.4 3 分钟 pitch demo 顺序

1. Problem: adult children cannot reliably see early daily health changes in older parents.
2. Product: passive wearable monitoring + active multilingual check-in.
3. Live demo: Mdm Tan wearable anomaly triggers Amber.
4. Active check-in: Mdm Tan explains appetite, medication uncertainty, knee pain.
5. Dashboard: fused Amber summary, caregiver alert, call script, GP summary.
6. Optional Red cutaway: passive fall event + no response escalates to caregiver alert.
7. Safety: non-diagnostic, synthetic data, consent, human-in-the-loop.
8. Production path: GP clinic / community care / caregiver workflow.

## 14. 安全与合规

### 14.1 Safety claims

CareLoop SG can say:

- "non-diagnostic care signal capture"
- "passive wearable signal monitoring"
- "personal baseline anomaly detection"
- "caregiver-facing summary"
- "early awareness"
- "suggested next steps"
- "human-in-the-loop"

CareLoop SG should not say:

- "detects dementia"
- "diagnoses frailty"
- "predicts falls clinically"
- "replaces doctor assessment"
- "automatically triages emergencies"
- "medical-grade Apple Watch monitoring"
- "financial health platform" as the main hackathon scope

### 14.2 Emergency language

允许:

> This may need urgent attention. Please contact the caregiver now. If symptoms are severe, worsening, or ongoing, seek medical help immediately.

不允许:

> You have a concussion.

> This is definitely a stroke.

> Change your medication dose.

### 14.3 Production path: privacy, deployment, and pilot

Pitch 中需要同时讲 privacy 和 deployment path。

Privacy:

- Demo uses synthetic profiles and mock data only.
- Production would collect only the wearable and daily check-in fields needed for care coordination.
- Older adults must consent before sharing summaries with a named caregiver.
- Raw audio is not stored by default.
- AI output is reviewed or acted on by humans, not used as an automated medical decision.

Deployment channels:

- Active Ageing Centre: community staff can help onboard older adults and caregivers.
- GP clinic / Healthier SG care team: caregiver summaries can support follow-up conversations.
- Family caregiver app: adult children receive non-diagnostic alerts and call scripts.
- Community care provider: care coordinators can monitor consented high-risk households.

Policy fit:

- Healthier SG: preventive care, early health awareness, GP / care-plan workflow.
- Age Well SG: helping older adults age safely at home and in the community.
- Healthy Longevity: combines passive longevity data, active patient engagement, and caregiver coordination.

Pilot proposal:

- Partner: 1 Active Ageing Centre or GP clinic.
- Size: 50 older adults + named caregivers.
- Duration: 8 weeks.
- Data: synthetic in hackathon, consented minimal wearable/check-in data in pilot.
- Success measures: weekly check-in completion, caregiver response rate, Amber/Red follow-up completion, false alarm feedback, ease-of-use score.

Payment / sustainability hypotheses:

- Community pilot grant or innovation funding for first deployment.
- Later: caregiver subscription for family peace-of-mind features.
- Later: clinic/community care SaaS seat for care coordination teams.

### 14.4 Auntie AI / financial safety boundary

Auntie AI 反欺诈不进入本次 P0/P1 demo。原因:

- 本次活动主题明确是 Healthy Longevity，核心方向是 preventive care、patient engagement、longevity data、healthy ageing assistant。
- Financial health 可以作为老年人保护的一部分，但会把 pitch 从健康长寿拉向泛安全平台。
- 黑客松交付时间短，主线应集中在 physical wellbeing、daily care signals、caregiver coordination。

可以在 roadmap 中这样讲:

> CareLoop starts with physical wellbeing and daily care signals. The same consent-based family safety circle can later support digital safety, including scam protection, but it is outside today's Healthy Longevity MVP.

## 15. 指标

### 15.1 Demo 指标

- Passive anomaly detection runs on synthetic wearable data
- Check-in completion time
- Structured extraction success rate
- Passive + active fused risk accuracy on 3 scripted personas
- Dashboard comprehension time
- Number of stable scenarios
- Alert draft clarity

### 15.2 长期指标

- Wearable anomaly precision / false alarm feedback
- Weekly check-in completion rate
- Caregiver response rate
- Amber/Red follow-up completion rate
- False alarm feedback rate
- Older adult ease-of-use score
- Caregiver perceived peace-of-mind score

## 16. 团队分工

当前团队: 5 人，2 个 data scientist，包括你；3 个 full-stack engineer。

1. 你: Product + data science + pitch owner
   - PRD
   - scope control
   - demo script
   - safety story
   - judging narrative
   - final pitch and team alignment

2. Data scientist 2: wearable baseline + risk engine
   - synthetic wearable dataset
   - personal baseline calculation
   - anomaly thresholds
   - Green / Amber / Red rule tests
   - risk explanation labels

3. Full-stack engineer 1: caregiver dashboard lead
   - dashboard UI
   - passive signal cards
   - 7-day trend chart
   - alert center
   - call script / GP summary UI

4. Full-stack engineer 2: active check-in + voice lead
   - watch-style entry
   - mobile elder check-in page
   - English / Mandarin flow
   - Realtime / transcription / transcript fallback
   - structured extraction integration

5. Full-stack engineer 3: backend + integration + deployment lead
   - API routes
   - mock database / JSON seed data
   - passive + active risk fusion
   - alert draft endpoint
   - deployment and fallback switch

## 17. Hackathon Build Plan

### 2026-07-04: Scope lock

- Confirm P0: wearable mock + active check-in + fused risk + caregiver dashboard/alert.
- Confirm Auntie AI as roadmap only, not P0.
- Assign the five workstreams above.
- Freeze 3 personas and their expected Green / Amber / Red outputs.

### 2026-07-05: App skeleton + data foundation

- Full-stack: build app shell, check-in page, caregiver dashboard skeleton.
- Data science: create synthetic wearable data and baseline calculation.
- Backend: create mock APIs for wearable events, check-in, risk summary.
- Product: create pitch outline and safety language.

### 2026-07-06: AI + risk fusion

- Implement structured extraction for active check-in.
- Implement passive + active fusion rules.
- Connect dashboard to mock data and risk output.
- Create alert draft, call script, and GP summary generation.
- Run all 3 personas end-to-end.

### 2026-07-07: Demo hardening

- Polish dashboard and elder check-in UI.
- Add voice if stable; otherwise use transcript fallback.
- Add fallback toggle for voice / text / pre-scripted demo.
- Prepare pitch deck and demo script.
- Rehearse 3-minute and 5-minute versions.

### 2026-07-08 onsite

- Do not add new major features.
- Fix only demo blockers, UI clarity, and pitch flow.
- Test network and API keys early.
- Keep a screenshot/video backup if allowed.
- Freeze main demo before 23:00.

### 2026-07-09 00:00 code freeze and judging

- Freeze stable demo path.
- Rehearse safety and production story.
- Keep Red scenario wording conservative.
- Use "non-diagnostic early warning" consistently.

## 18. Open Questions

这些问题应在 2026-07-04 enablement session 直接问主办方，避免拖到 2026-07-07:

- 现场 demo 是否允许使用外部 API key 和 live internet?
- 是否允许展示 synthetic Apple Watch / wearable data，而不是接真实设备?
- 是否允许使用 mock WhatsApp/SMS alert draft，不真实发送?
- 评审更重视 technical demo、clinical realism、production path，还是 pitch quality?
- Red 场景的措辞是否需要本地紧急服务建议，还是保持通用 "seek medical help"?
- 是否需要在最终提交中声明 no PHI / synthetic data / non-diagnostic boundary?

## 19. Pitch Copy

English:

> CareLoop SG is a passive-and-active early warning loop for healthy ageing. It combines smartwatch-style health signals with a one-minute multilingual check-in, turns everyday changes into a non-diagnostic care alert, and gives caregivers safe next steps before small changes become bigger problems.

Chinese:

> CareLoop SG 是一个面向新加坡家庭照护者的被动加主动健康长寿预警平台。它结合运动手表式健康信号和 1 分钟多语言签到，把睡眠、活动、心率、情绪、服药和跌倒风险整理成非诊断性的照护提醒，让家人更早看见变化、更安心地行动。

## 20. 当前 MVP 决策

默认选择:

- 产品方向: passive wearable monitoring + active multilingual check-in for older adults and caregivers
- 风险范围: non-diagnostic early awareness
- 主 demo: Mdm Tan wearable anomaly + active check-in + Amber caregiver alert
- 技术亮点: personal baseline anomaly detection + structured AI extraction + deterministic fusion rules + caregiver dashboard
- 数据策略: synthetic wearable data + synthetic check-in transcript only
- Alert 策略: in-app / WhatsApp / SMS draft mock，不真实发送
- Auntie AI 策略: roadmap only，不进入本次 Healthy Longevity MVP 主 demo
- 备份策略: voice demo 优先，text transcript fallback 和 pre-scripted persona 必备
