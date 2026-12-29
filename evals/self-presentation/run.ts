import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import { generateText } from "ai";
import { z } from "zod";

import { readMarkdownSource } from "@/app/components/markdown-source";
import { aiModels, aiModelSettings, isAiModelId } from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";
import { hasLocale } from "@/i18n/config";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import {
  selfPresentationQuestionCount,
  selfPresentationSamples,
} from "@/i18n/self-presentation-prompt";
import { selfPresentationAngles } from "@/lib/self-presentation-angle";
import type { SelfPresentationAngle } from "@/lib/self-presentation-angle";
import { prepareSelfPresentation } from "@/lib/self-presentation-writer";

import { checkText } from "./checks";
import type { CheckResult } from "./checks";
import { findUnsupportedClaims, judgePairs } from "./judge";
import type { Pair, PairResult, TitledText } from "./judge";
import { approvedTexts, humanVerdicts } from "./references";

const RESULTS_DIR = "evals/self-presentation/results";
const DEFAULT_JUDGES = ["openai/gpt-6.2-sol", "anthropic/claude-opus-5.6"];
const PARALLEL_TEXTS = 6;

const textSchema = z.object({
  angle: z.enum(selfPresentationAngles),
  brief: z.string().optional(),
  focus: z.number().int(),
  model: z.string(),
  text: z.string(),
});
const textsSchema = z.object({ texts: z.array(textSchema) });

type EvalText = z.infer<typeof textSchema>;

interface EvalResult extends EvalText, CheckResult {
  unsupported: string[];
  versusApproved?: PairResult;
  versusBaseline?: PairResult;
}

function print(line: string): void {
  process.stdout.write(`${line}\n`);
}

function percent(values: readonly number[]): string {
  const sum = values.reduce((total, value) => total + value, 0);
  return `${Math.round((100 * sum) / values.length)} %`;
}

async function writeText(
  locale: Locale,
  model: AiModelId,
  angle: SelfPresentationAngle,
  focus: number
): Promise<EvalText> {
  const { brief, instructions, messages } = await prepareSelfPresentation({
    angle,
    focus,
    locale,
    model,
  });
  const { text } = await generateText({
    ...aiModelSettings[model],
    instructions,
    messages,
    model,
  });
  return { angle, brief, focus, model, text: text.trim() };
}

async function writeTexts(
  locale: Locale,
  models: readonly AiModelId[],
  samples: number
): Promise<EvalText[]> {
  const jobs = models.flatMap((model) =>
    selfPresentationAngles.flatMap((angle) =>
      Array.from(
        { length: selfPresentationQuestionCount(angle) * samples },
        (_, index) => ({
          angle,
          focus: index % selfPresentationQuestionCount(angle),
          model,
        })
      )
    )
  );
  const texts: EvalText[] = [];
  for (let start = 0; start < jobs.length; start += PARALLEL_TEXTS) {
    // One batch at a time, to stay below the gateway's rate limits.
    // oxlint-disable-next-line no-await-in-loop
    const batch = await Promise.all(
      jobs
        .slice(start, start + PARALLEL_TEXTS)
        .map(({ angle, focus, model }) =>
          writeText(locale, model, angle, focus)
        )
    );
    texts.push(...batch);
  }
  return texts;
}

async function readTexts(file: string): Promise<EvalText[]> {
  const parsed: unknown = JSON.parse(await readFile(file, "utf-8"));
  return textsSchema.parse(parsed).texts;
}

function titled(
  locale: Locale,
  { angle, text }: { angle: SelfPresentationAngle; text: string }
): TitledText {
  return { text, title: getDictionary(locale).portfolio.self.angles[angle] };
}

/** The approved text of the same chapter, or any of them if it has none. */
function pairWithApproved(locale: Locale, texts: readonly EvalText[]): Pair[] {
  return texts.map((text, index) => {
    const opponent =
      approvedTexts.find(({ angle }) => angle === text.angle) ??
      approvedTexts[index % approvedTexts.length];
    if (!opponent) {
      throw new Error("There are no approved texts to compare with");
    }
    return {
      challenger: titled(locale, text),
      opponent: titled(locale, opponent),
    };
  });
}

function sameQuestion(a: EvalText, b: EvalText): boolean {
  return a.angle === b.angle && a.focus === b.focus && a.model === b.model;
}

/** Pairs texts on the same question and model, in the order they were written. */
function pairWithBaseline(
  locale: Locale,
  texts: readonly EvalText[],
  baseline: readonly EvalText[]
): Pair[] {
  return texts.map((text, index) => {
    const nth = texts
      .slice(0, index)
      .filter((other) => sameQuestion(other, text)).length;
    const opponent = baseline.filter((other) => sameQuestion(other, text))[nth];
    if (!opponent) {
      throw new Error(
        `The baseline has no text ${nth + 1} for ${text.model}, ${text.angle} ${text.focus}`
      );
    }
    return {
      challenger: titled(locale, text),
      opponent: titled(locale, opponent),
    };
  });
}

/** Does the judge prefer the texts Manuel preferred? */
async function calibrate(judges: readonly string[]): Promise<void> {
  const pairs = humanVerdicts.map(({ angle, better, worse }) => ({
    challenger: titled("de", { angle, text: better }),
    opponent: titled("de", { angle, text: worse }),
  }));
  for (const judge of judges) {
    // oxlint-disable-next-line no-await-in-loop
    const results = await judgePairs(pairs, [judge]);
    print(
      `${judge}: agrees with Manuel in ${percent(results.map(({ score }) => score))} of the judgements`
    );
  }
}

function printReport(results: readonly EvalResult[]): void {
  for (const result of results) {
    print(`\n## ${result.angle} ${result.focus}, ${result.model}\n`);
    print(result.text);
    const findings = [
      ...result.problems,
      ...result.unsupported.map((claim) => `not in the documents: ${claim}`),
      ...(result.versusApproved?.weaknesses ?? []).map(
        (weakness) => `judge: ${weakness}`
      ),
    ];
    if (findings.length > 0) {
      print(`\n${findings.map((finding) => `- ${finding}`).join("\n")}`);
    }
  }

  const approved = results.flatMap(({ versusApproved }) =>
    versusApproved ? [versusApproved.score] : []
  );
  const baseline = results.flatMap(({ versusBaseline }) =>
    versusBaseline ? [versusBaseline.score] : []
  );
  print("\n# Summary\n");
  print(`Texts: ${results.length}`);
  print(
    `Pass the checks: ${percent(results.map(({ problems }) => Number(problems.length === 0)))}`
  );
  print(
    `Covered by the documents: ${percent(results.map(({ unsupported }) => Number(unsupported.length === 0)))}`
  );
  print(
    `Name a client or product: ${percent(results.map(({ nameCount }) => Number(nameCount > 0)))}`
  );
  if (approved.length > 0) {
    print(`Preferred over the approved texts: ${percent(approved)}`);
  }
  if (baseline.length > 0) {
    print(`Preferred over the baseline: ${percent(baseline)}`);
  }
}

async function evaluate(options: {
  baseline: readonly EvalText[] | undefined;
  judges: readonly string[];
  locale: Locale;
  texts: readonly EvalText[];
}): Promise<EvalResult[]> {
  const { baseline, judges, locale, texts } = options;
  const [factChecker] = judges;
  if (!factChecker) {
    throw new Error("Name at least one judge");
  }
  const [cv, skills, notes] = await Promise.all([
    readMarkdownSource("curriculum-vitae", locale),
    readMarkdownSource("skill-profile", locale),
    readMarkdownSource("notes", locale),
  ]);
  const documents = [cv.body, skills.body, notes.body];
  const [unsupported, versusApproved, versusBaseline] = await Promise.all([
    findUnsupportedClaims(
      texts.map(({ text }) => text),
      documents,
      factChecker
    ),
    // The approved texts are German, so other languages go without this score.
    locale === "de" ? judgePairs(pairWithApproved(locale, texts), judges) : [],
    baseline
      ? judgePairs(pairWithBaseline(locale, texts, baseline), judges)
      : [],
  ]);
  return texts.map((text, index) => ({
    ...text,
    ...checkText({
      documents,
      locale,
      notCopiedFrom: [
        cv.body,
        skills.body,
        ...selfPresentationSamples(locale, text.angle),
      ],
      text: text.text,
    }),
    unsupported: unsupported[index] ?? [],
    versusApproved: versusApproved[index],
    versusBaseline: versusBaseline[index],
  }));
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: {
      baseline: { type: "string" },
      calibrate: { default: false, type: "boolean" },
      judge: { default: DEFAULT_JUDGES, multiple: true, type: "string" },
      locale: { default: "de", type: "string" },
      model: { multiple: true, type: "string" },
      samples: { default: "1", type: "string" },
      texts: { type: "string" },
    },
  });
  if (values.calibrate) {
    await calibrate(values.judge);
    return;
  }

  const { locale } = values;
  if (!hasLocale(locale)) {
    throw new Error(`Unknown locale "${locale}"`);
  }
  const models = values.model ?? aiModels.map(({ id }) => id);
  if (!models.every(isAiModelId)) {
    throw new Error("Unknown model, see i18n/ai-models.ts");
  }
  const samples = Number(values.samples);
  if (!Number.isInteger(samples) || samples < 1) {
    throw new Error("--samples needs a whole number from 1");
  }

  const texts = values.texts
    ? await readTexts(values.texts)
    : await writeTexts(locale, models, samples);
  const baseline = values.baseline
    ? await readTexts(values.baseline)
    : undefined;

  const stamp = new Date().toISOString().replaceAll(":", "-");
  const file = path.join(RESULTS_DIR, `${stamp}-${locale}.json`);
  await mkdir(RESULTS_DIR, { recursive: true });
  // Saved before judging, so a failed judge call doesn't lose the texts.
  await writeFile(file, JSON.stringify({ texts }, null, 2));

  const results = await evaluate({
    baseline,
    judges: values.judge,
    locale,
    texts,
  });
  await writeFile(file, JSON.stringify({ texts: results }, null, 2));
  printReport(results);
  print(`\nSaved to ${file}. Pass it as --baseline or --texts next time.`);
}

await main();
