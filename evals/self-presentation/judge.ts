import { generateText, Output } from "ai";
import { z } from "zod";

/** A text with the title a visitor sees above it. */
export interface TitledText {
  text: string;
  title: string;
}

export interface Pair {
  challenger: TitledText;
  opponent: TitledText;
}

export interface PairResult {
  /** 1 if every judgement preferred the challenger, 0 if none did. */
  score: number;
  /** What the judges held against the challenger. */
  weaknesses: string[];
}

const PAIRS_PER_CALL = 8;

const verdictsSchema = z.object({
  verdicts: z.array(
    z.object({
      better: z.enum(["A", "B"]),
      pair: z.number().int(),
      weaknessA: z.string(),
      weaknessB: z.string(),
    })
  ),
});

export type Verdicts = z.infer<typeof verdictsSchema>["verdicts"];

/**
 * The judge learns nothing about where the texts come from. `swapped` puts the
 * challenger second, so a preference for the first text cancels out.
 */
export function buildJudgePrompt(
  pairs: readonly Pair[],
  swapped: boolean
): string {
  const list = pairs
    .map(({ challenger, opponent }, index) => {
      const [a, b] = swapped ? [opponent, challenger] : [challenger, opponent];
      return `<pair number="${index + 1}">
A, under the title "${a.title}":
${a.text}

B, under the title "${b.title}":
${b.text}
</pair>`;
    })
    .join("\n\n");
  return `You compare short texts from the portfolio website of a freelance product engineer. Read them as a possible client who has never heard of him and has twenty seconds. The better text

- has one clear thought that answers its title and carries it to the end,
- sounds like an experienced professional talking, not like a CV, a brochure or a translation,
- shows the thought in a tangible example that a reader without prior knowledge understands,
- gives a reason to want to talk to him about it.

Length doesn't matter, and neither does which subject you find more interesting. Judge each pair on its own. Decide even if it is close.

${list}

For every pair, give the number, the better text (A or B) and the biggest weakness of each text in at most twelve words, with a quote from it.`;
}

async function askJudge(model: string, prompt: string): Promise<Verdicts> {
  const { output } = await generateText({
    model,
    output: Output.object({ schema: verdictsSchema }),
    prompt,
  });
  return output.verdicts;
}

/** Combines the verdicts of the two orders into one result per pair. */
export function scorePairs(
  pairs: readonly Pair[],
  rounds: readonly { swapped: boolean; verdicts: Verdicts }[]
): PairResult[] {
  return pairs.map((_, index) => {
    const judgements = rounds.map(({ swapped, verdicts }) => {
      const verdict = verdicts.find(({ pair }) => pair === index + 1);
      if (!verdict) {
        throw new Error(`The judge skipped pair ${index + 1}`);
      }
      return {
        weakness: swapped ? verdict.weaknessB : verdict.weaknessA,
        won: verdict.better === (swapped ? "B" : "A"),
      };
    });
    return {
      score: judgements.filter(({ won }) => won).length / judgements.length,
      weaknesses: judgements.map(({ weakness }) => weakness),
    };
  });
}

/** Every judge model sees every pair in both orders. */
export async function judgePairs(
  pairs: readonly Pair[],
  models: readonly string[]
): Promise<PairResult[]> {
  const batches: Pair[][] = [];
  for (let start = 0; start < pairs.length; start += PAIRS_PER_CALL) {
    batches.push(pairs.slice(start, start + PAIRS_PER_CALL));
  }
  const results = await Promise.all(
    batches.map(async (batch) => {
      const rounds = await Promise.all(
        models.flatMap((model) =>
          [false, true].map(async (swapped) => ({
            swapped,
            verdicts: await askJudge(model, buildJudgePrompt(batch, swapped)),
          }))
        )
      );
      return scorePairs(batch, rounds);
    })
  );
  return results.flat();
}

const claimsSchema = z.object({
  texts: z.array(
    z.object({ number: z.number().int(), unsupported: z.array(z.string()) })
  ),
});

export function buildFactPrompt(
  texts: readonly string[],
  documents: readonly string[]
): string {
  return `${documents.map((document) => `<document>\n${document}\n</document>`).join("\n\n")}

These documents are the only source for the texts below, which were written about the same person.

${texts.map((text, index) => `<text number="${index + 1}">\n${text}\n</text>`).join("\n\n")}

For each text, list the claims the documents don't support: invented facts, a wrong status (finished or still going on, prototype, beta, internal preview), and reasons, results or connections the documents don't make. Rewording and harmless simplification are fine. Quote the claim and say in a few words what is wrong. Give an empty list if everything is covered.`;
}

/** The unsupported claims per text, in the order of the texts. */
export async function findUnsupportedClaims(
  texts: readonly string[],
  documents: readonly string[],
  model: string
): Promise<string[][]> {
  const { output } = await generateText({
    model,
    output: Output.object({ schema: claimsSchema }),
    prompt: buildFactPrompt(texts, documents),
  });
  return texts.map((_, index) => {
    const entry = output.texts.find(({ number }) => number === index + 1);
    if (!entry) {
      throw new Error(`The fact check skipped text ${index + 1}`);
    }
    return entry.unsupported;
  });
}
