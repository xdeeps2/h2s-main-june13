export const MOODS = ["very_low", "low", "neutral", "good", "great"] as const;
export type Mood = (typeof MOODS)[number];

export const MOOD_SCORE: Record<Mood, number> = {
  very_low: 1,
  low: 2,
  neutral: 3,
  good: 4,
  great: 5,
};

export const MOOD_LABEL: Record<Mood, string> = {
  very_low: "Very low",
  low: "Low",
  neutral: "Okay",
  good: "Good",
  great: "Great",
};

export const MOOD_EMOJI: Record<Mood, string> = {
  very_low: "😞",
  low: "😕",
  neutral: "😐",
  good: "🙂",
  great: "😄",
};
