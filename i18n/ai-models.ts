export const aiModels = [
  {
    id: "openai/gpt-6.2-sol",
    label: "GPT-6.2 Sol",
  },
  {
    id: "anthropic/claude-sonnet-5.6",
    label: "Claude Sonnet 5.6",
  },
  {
    id: "google/gemini-helium",
    label: "Gemini Helium",
  },
] as const;

export type AiModelId = (typeof aiModels)[number]["id"];

export const defaultAiModel: AiModelId = "anthropic/claude-sonnet-5.6";

interface AiModelSettings {
  reasoning?: "low";
  temperature?: number;
}

// Call settings that only some models need or accept. The Claude and GPT
// models take no temperature. Gemini thinks at length by default and can run
// past the function's time limit before it writes a word: medium still did,
// low answers in seconds.
export const aiModelSettings: Partial<Record<AiModelId, AiModelSettings>> = {
  "google/gemini-helium": { reasoning: "low", temperature: 0.85 },
};

// Models that write a draft and then check it against the prompt's rules in
// a second pass before the text is streamed. Gemini's short thinking skips
// that check and otherwise adds reasons, general claims and punchlines.
export const aiModelsThatReviseDraft: ReadonlySet<AiModelId> = new Set([
  "google/gemini-helium",
]);

export function isAiModelId(value: unknown): value is AiModelId {
  return typeof value === "string" && aiModels.some((m) => m.id === value);
}
