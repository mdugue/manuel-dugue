import type { Locale } from "@/i18n/config";

const MIN_WORDS = 35;
const MAX_WORDS = 60;
const MAX_NAMES = 2;
const COPIED_WORDS = 9;

const WHITESPACE = /\s+/u;
const NON_WORD = /[^\p{L}\p{N}]+/gu;
const NUMBER = /\d+/gu;
const MARKDOWN = /[*_#`]|\n\s*\n|^[-„"«“]/u;

// Clients and own products as the documents name them. Extend the list when a
// client is added to the skill profile.
const names: readonly RegExp[] = [
  /fraunhofer|\bHHI\b/iu,
  /estino/iu,
  /barkhausen/iu,
  /urahn/iu,
  /weg\.de|comvel|lastminute/iu,
  /saxoprint/iu,
  /fioscope/iu,
  /wildstyle/iu,
  /joddid|gut gemacht/iu,
  /oxolo|\bvime\b/iu,
  /baselworld/iu,
  /haniel/iu,
  /schacht one/iu,
  /glashaus/iu,
  /bundesliga|\bkti\b/iu,
  /hq plus/iu,
  /millemedia/iu,
  /t-systems/iu,
  /exelonix/iu,
  /avanga/iu,
  /milit[äa]r|sandstein/iu,
  /vodafone/iu,
];

// Manuel turned these down: admitting ignorance instead of offering a finding,
// and speaking to the reader directly.
const unwanted: Record<Locale, readonly RegExp[]> = {
  de: [
    /weiß (?:es|das|ich) (?:noch )?nicht/iu,
    /[\p{L},] (?:Sie|Ihnen|Ihre?[mnrs]?)\b/u,
  ],
  en: [/don['’]t know(?: yet)?/iu, /\byou(?:r team)\b/iu],
  es: [/no lo sé/iu, /\b(?:usted|vuestro)\b/iu],
  fr: [/je ne (?:le )?sais pas/iu, /\bvotre équipe\b/iu],
};

function normalize(text: string): string {
  return text.toLowerCase().replaceAll(NON_WORD, " ").trim();
}

/** The first run of words the text shares with one of the sources. */
function findCopiedRun(
  text: string,
  sources: readonly string[]
): string | undefined {
  const words = normalize(text).split(" ");
  const haystack = sources.map((source) => ` ${normalize(source)} `);
  for (let start = 0; start + COPIED_WORDS <= words.length; start += 1) {
    const run = words.slice(start, start + COPIED_WORDS).join(" ");
    if (haystack.some((source) => source.includes(` ${run} `))) {
      return run;
    }
  }
  return undefined;
}

export interface CheckResult {
  /** Clients and products the text names. Reported, since not every text needs one. */
  nameCount: number;
  /** Empty when the text passes. */
  problems: string[];
  words: number;
}

/** What can be decided without a model. */
export function checkText({
  documents,
  locale,
  notCopiedFrom,
  text,
}: {
  documents: readonly string[];
  locale: Locale;
  /** The style samples, the CV and the skill profile. The notes are Manuel's own words, so a phrase from there is fine. */
  notCopiedFrom: readonly string[];
  text: string;
}): CheckResult {
  const problems: string[] = [];
  const words = text.trim().split(WHITESPACE).length;
  if (words < MIN_WORDS || words > MAX_WORDS) {
    problems.push(`${words} words instead of ${MIN_WORDS} to ${MAX_WORDS}`);
  }
  if (MARKDOWN.test(text.trim())) {
    problems.push("markdown, quotation marks or several paragraphs");
  }
  const nameCount = names.filter((name) => name.test(text)).length;
  if (nameCount > MAX_NAMES) {
    problems.push(`${nameCount} client names, reads like a list`);
  }
  for (const pattern of unwanted[locale]) {
    const [match] = pattern.exec(text) ?? [];
    if (match) {
      problems.push(`unwanted phrase "${match}"`);
    }
  }
  const knownNumbers = new Set(documents.join(" ").match(NUMBER));
  for (const number of text.match(NUMBER) ?? []) {
    if (!knownNumbers.has(number)) {
      problems.push(`"${number}" is not in the documents`);
    }
  }
  const copied = findCopiedRun(text, notCopiedFrom);
  if (copied) {
    problems.push(`copied word for word: "${copied}"`);
  }
  return { nameCount, problems, words };
}
