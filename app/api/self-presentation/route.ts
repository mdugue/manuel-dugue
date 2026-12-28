import {
  createTextStreamResponse,
  generateText,
  streamText,
  toTextStream,
} from "ai";
import type { ModelMessage } from "ai";

import { readMarkdownSource } from "@/app/components/markdown-source";
import {
  aiModelSettings,
  aiModelsThatReviseDraft,
  isAiModelId,
} from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";
import { hasLocale } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import {
  buildSelfPresentationBriefPrompt,
  buildSelfPresentationInstructions,
  buildSelfPresentationPrompt,
  buildSelfPresentationReview,
} from "@/i18n/self-presentation-prompt";
import { readAiCacheText, writeAiCacheText } from "@/lib/ai-cache";
import { checkRateLimit, rateLimited } from "@/lib/rate-limit";
import {
  isSelfPresentationAngle,
  selfPresentationAngle,
  selfPresentationDay,
} from "@/lib/self-presentation-angle";

export const maxDuration = 60;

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
// draft is skipped, and the streamed call then writes the text in one pass.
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

export async function POST(req: Request) {
  const rate = await checkRateLimit("self-presentation", req);
  if (!rate.ok) {
    return rateLimited(rate.retryAfter);
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }

  const {
    lang,
    model,
    angle: requestedAngle,
    focus: requestedFocus,
  } = payload as {
    angle?: unknown;
    focus?: unknown;
    lang?: unknown;
    model?: unknown;
  };

  if (typeof lang !== "string" || !hasLocale(lang)) {
    return new Response("bad lang", { status: 400 });
  }
  if (!isAiModelId(model)) {
    return new Response("unknown model", { status: 400 });
  }

  const locale: Locale = lang;
  const namespace = "self-presentation" as const;
  // Preview deployments accept an explicit angle and focus, uncached, so
  // every combination can be tried with every model on the same day.
  const isPreview = process.env.VERCEL_ENV === "preview";
  const pinnedAngle =
    isPreview && isSelfPresentationAngle(requestedAngle)
      ? requestedAngle
      : null;
  const pinnedFocus =
    isPreview && Number.isInteger(requestedFocus)
      ? (requestedFocus as number)
      : null;
  // Fixed once per request, so a text finished after midnight is still
  // stored under the angle it was written from.
  const now = Date.now();
  const angle = pinnedAngle ?? selfPresentationAngle(model, now);
  const focus = pinnedFocus ?? selfPresentationDay(now);

  const cached = pinnedAngle
    ? null
    : await readAiCacheText({ locale, model, namespace, variant: angle });
  if (cached) {
    return new Response(cached.text, {
      headers: {
        "content-type": "text/plain; charset=utf-8",
        "x-cache": "HIT",
      },
    });
  }

  const [cv, skills, notes] = await Promise.all([
    readMarkdownSource("curriculum-vitae", locale),
    readMarkdownSource("skill-profile", locale),
    readMarkdownSource("notes", locale),
  ]);
  let brief = "";
  try {
    brief = await writeBrief(
      model,
      buildSelfPresentationBriefPrompt(angle, focus, {
        cv: cv.body,
        notes: notes.body,
        skills: skills.body,
      })
    );
  } catch {
    // Handled below, like an empty brief.
  }
  if (!brief) {
    return new Response("no brief", { status: 502 });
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

  const result = streamText({
    ...aiModelSettings[model],
    instructions,
    messages,
    model,
    onEnd: async ({ text }) => {
      if (pinnedAngle) {
        return;
      }
      await writeAiCacheText({
        locale,
        model,
        namespace,
        text,
        variant: angle,
      });
    },
  });

  return createTextStreamResponse({
    headers: { "x-cache": "MISS" },
    stream: toTextStream({ stream: result.stream }),
  });
}
