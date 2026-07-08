// Bilingual UI strings for the elder-facing flow (FR-005).
// Caregiver dashboard stays English per PRD §13.1 demo point.

import type { ActiveCheckin } from "./types";

export type UiLang = "en" | "zh";

export const QUESTIONS: { key: string; en: string; zh: string; hintEn: string; hintZh: string }[] = [
  {
    key: "sleep",
    en: "How did you sleep last night?",
    zh: "你昨晚睡得怎么样？",
    hintEn: "e.g. quite well / not so good, woke up a few times",
    hintZh: "例如：睡得还好 / 不太好，醒了几次",
  },
  {
    key: "appetite",
    en: "Did you eat normally today?",
    zh: "今天胃口和平时一样吗？",
    hintEn: "e.g. ate as usual / only had some porridge",
    hintZh: "例如：跟平时一样 / 只吃了一点粥",
  },
  {
    key: "mood",
    en: "How is your mood today?",
    zh: "今天心情怎么样？",
    hintEn: "e.g. quite good / a bit down",
    hintZh: "例如：挺好的 / 有点闷闷的",
  },
  {
    key: "medication",
    en: "Did you take your usual medicine?",
    zh: "平时要吃的药今天吃了吗？",
    hintEn: "e.g. yes, taken / I can't remember",
    hintZh: "例如：吃了 / 不太记得了",
  },
  {
    key: "activity",
    en: "Did you walk or move around as usual?",
    zh: "今天走路或活动和平时一样吗？",
    hintEn: "e.g. went downstairs for a walk / stayed home",
    hintZh: "例如：下楼散步了 / 一直在家没出门",
  },
  {
    key: "symptoms",
    en: "Any fall, pain, dizziness, or breathing trouble today?",
    zh: "今天有没有跌倒、疼痛、头晕，或者呼吸不舒服？",
    hintEn: "e.g. no, all fine / my knee hurts a bit",
    hintZh: "例如：都没有 / 膝盖有点痛",
  },
];

export const UI = {
  appName: { en: "CareLoop SG", zh: "CareLoop SG" },
  elderTitle: { en: "Good day!", zh: "你好！" },
  startCheckin: { en: "Start check-in", zh: "开始签到" },
  takesOneMinute: { en: "Takes about 1 minute", zh: "大约 1 分钟" },
  watchPrompt: { en: "Lower activity today. Check in?", zh: "今天活动少了，签到一下？" },
  watchButton: { en: "Check in", zh: "签到" },
  dontKnow: { en: "I don't know", zh: "不知道" },
  next: { en: "Next", zh: "下一题" },
  back: { en: "Back", zh: "上一题" },
  finish: { en: "Done", zh: "完成" },
  typeHere: { en: "Type your answer here…", zh: "在这里输入…" },
  tapToSpeak: { en: "Tap to speak", zh: "按一下说话" },
  listening: { en: "Listening… speak now", zh: "正在听…请说话" },
  voiceUnavailable: {
    en: "Voice not available here — please type instead",
    zh: "这个浏览器不支持语音，请打字输入",
  },
  confirmTitle: { en: "Today I heard…", zh: "今天我听到的是…" },
  confirmEdit: { en: "Change answers", zh: "修改回答" },
  consentText: {
    en: "Can I share this simple summary with your caregiver?",
    zh: "可以把这份简单的摘要分享给你的家人吗？",
  },
  consentYes: { en: "Yes, share with", zh: "可以，分享给" },
  consentNo: { en: "Not today", zh: "今天先不要" },
  doneShared: {
    en: "Thank you. I will share a simple care summary with your caregiver.",
    zh: "谢谢你。我会把简单的照护摘要分享给你的家人。",
  },
  doneNotShared: {
    en: "Thank you. Your check-in is saved for today.",
    zh: "谢谢你。今天的签到已经完成了。",
  },
  redMessage: {
    en: "This may need attention. Please contact your family now. If you feel very unwell, seek medical help.",
    zh: "这个情况可能需要留意。请现在联系家人。如果很不舒服，请尽快就医。",
  },
  backHome: { en: "Back to home", zh: "回到首页" },
  activityHint: {
    en: "Your activity is lower than usual today.",
    zh: "你今天的活动量比平时少。",
  },
  allNormalHint: {
    en: "Your watch signals look normal today.",
    zh: "你今天的手表数据都正常。",
  },
  progress: { en: "Question", zh: "第" },
  progressOf: { en: "of 6", zh: "题，共 6 题" },
  sending: { en: "One moment…", zh: "请稍等…" },
} as const;

export function t(item: { en: string; zh: string }, lang: UiLang): string {
  return item[lang];
}

// Friendly bilingual labels for the "Today I heard..." recap.
const RECAP: Record<string, Record<string, { en: string; zh: string }>> = {
  sleep: {
    better: { en: "You slept better than usual", zh: "你睡得比平时好" },
    same: { en: "You slept okay", zh: "你睡得还可以" },
    worse: { en: "You didn't sleep well", zh: "你没睡好" },
    unknown: { en: "Sleep — not sure", zh: "睡眠——不确定" },
  },
  appetite: {
    normal: { en: "You ate normally", zh: "你吃得和平时一样" },
    reduced: { en: "You ate less than usual", zh: "你吃得比平时少" },
    poor: { en: "You had little appetite", zh: "你没什么胃口" },
    unknown: { en: "Eating — not sure", zh: "吃饭——不确定" },
  },
  mood: {
    good: { en: "Your mood is good", zh: "你心情不错" },
    neutral: { en: "Your mood is okay", zh: "你心情还可以" },
    low: { en: "You feel a bit down", zh: "你有点不开心" },
    distressed: { en: "You feel upset", zh: "你觉得很难受" },
    unknown: { en: "Mood — not sure", zh: "心情——不确定" },
  },
  medication: {
    taken: { en: "You took your medicine", zh: "你吃药了" },
    missed: { en: "You missed your medicine", zh: "你没有吃药" },
    unsure: { en: "You're not sure about your medicine", zh: "你不记得有没有吃药" },
    not_applicable: { en: "No medicine needed", zh: "不需要吃药" },
  },
  mobility: {
    normal: { en: "You moved around as usual", zh: "你活动和平时一样" },
    reduced: { en: "You moved less today", zh: "你今天活动少了" },
    pain: { en: "Pain is bothering you", zh: "你有地方疼痛" },
    fall_reported: { en: "You had a fall", zh: "你跌倒了" },
    unknown: { en: "Activity — not sure", zh: "活动——不确定" },
  },
};

export function recapLines(a: ActiveCheckin, lang: UiLang): string[] {
  const lines = [
    RECAP.sleep[a.sleep],
    RECAP.appetite[a.appetite],
    RECAP.mood[a.mood],
    RECAP.medication[a.medication],
    RECAP.mobility[a.mobility],
  ].map((x) => t(x, lang));
  const flagLabels: Record<string, { en: string; zh: string }> = {
    fall: { en: "a fall", zh: "跌倒" },
    chest_pain: { en: "chest pain", zh: "胸口痛" },
    breathing_difficulty: { en: "breathing trouble", zh: "呼吸不舒服" },
    confusion: { en: "feeling confused", zh: "头脑不清楚" },
    severe_dizziness: { en: "bad dizziness", zh: "很晕" },
    dizziness: { en: "some dizziness", zh: "有点头晕" },
  };
  if (a.urgent_flags.length) {
    const items = a.urgent_flags.map((f) => t(flagLabels[f], lang)).join(lang === "zh" ? "、" : ", ");
    lines.push(lang === "zh" ? `你提到：${items}` : `You mentioned: ${items}`);
  } else {
    lines.push(lang === "zh" ? "没有跌倒或不舒服" : "No falls or discomfort");
  }
  return lines;
}
