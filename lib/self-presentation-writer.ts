import "server-only";
import { generateText } from "ai";
import type { ModelMessage } from "ai";

import { readMarkdownSource } from "@/app/components/markdown-source";
import { aiModelSettings, aiModelsThatReviseDraft } from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";
import type { Locale } from "@/i18n/config";
import {
  buildSelfPresentationBriefPrompt,
  buildSelfPresentationInstructions,
  buildSelfPresentationPrompt,
  buildSelfPresentationReview,
} from "@/i18n/self-presentation-prompt";
import type { SelfPresentationAngle } from "@/lib/self-presentation-angle";

// Leave the streamed answer enough of the function's time when the steps
// before it are slow.
const BRIEF_TIMEOUT_MS = 20_000;
const DRAFT_TIMEOUT_MS = 15_000;

// Reads the documents and picks what the text is about.
async function writeBrief(model: AiModelId, prompt: string): Promise<string> {
  const { text } = await generateText({
    ...aiModelSettings[model],
    model,
    prompt,
    timeout: BRIEF_TIMEOUT_MS,
  });
  return text.trim();
}

// The draft for models that revise it before streaming. A slow or failed
// draft is skipped, and the final call then writes the text in one pass.
async function writeDraft(options: {
  instructions: string;
  messages: ModelMessage[];
  model: AiModelId;
}): Promise<string> {
  try {
    const { text } = await generateText({
      ...aiModelSettings[options.model],
      ...options,
      timeout: DRAFT_TIMEOUT_MS,
    });
    return text.trim();
  } catch {
    return "";
  }
}

/**
 * Everything up to the final call, which the route streams and the eval
 * (evals/self-presentation) awaits. Throws if the model writes no brief.
 */
export async function prepareSelfPresentation({
  angle,
  focus,
  locale,
  model,
}: {
  angle: SelfPresentationAngle;
  focus: number;
  locale: Locale;
  model: AiModelId;
}): Promise<{ brief: string; instructions: string; messages: ModelMessage[] }> {
  const [cv, skills, notes] = await Promise.all([
    readMarkdownSource("curriculum-vitae", locale),
    readMarkdownSource("skill-profile", locale),
    readMarkdownSource("notes", locale),
  ]);
  const brief = await writeBrief(
    model,
    buildSelfPresentationBriefPrompt(angle, focus, {
      cv: cv.body,
      notes: notes.body,
      skills: skills.body,
    })
  );
  if (!brief) {
    throw new Error("The model wrote an empty brief");
  }

  const instructions = buildSelfPresentationInstructions(locale, angle);
  const messages: ModelMessage[] = [
    {
      content: buildSelfPresentationPrompt(locale, angle, brief),
      role: "user",
    },
  ];
  const draft = aiModelsThatReviseDraft.has(model)
    ? await writeDraft({ instructions, messages, model })
    : "";
  if (draft) {
    messages.push(
      { content: draft, role: "assistant" },
      { content: buildSelfPresentationReview(locale), role: "user" }
    );
  }
  return { brief, instructions, messages };
}
