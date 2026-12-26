import "server-only";
import type { SelfPresentationAngle } from "@/lib/self-presentation-angle";

import type { Locale } from "./config";
import { getDictionary } from "./dictionaries";

const languageName: Record<Locale, string> = {
  de: "German",
  en: "English",
  es: "Spanish",
  fr: "French",
};

// What tends to sound translated or canned in each language.
const languageNotes: Record<Locale, string> = {
  de: `Modern written German: clear, compact, not colloquial. No filler words ("halt", "eigentlich", "ziemlich") and no slang. Verbs rather than noun chains ("die Umsetzung von …"). No consultant German ("begleiten", "Mehrwert", "ganzheitlich", "an der Schnittstelle", "Teams befähigen").`,
  en: `British English, clear and compact, contractions are fine. Plain verbs: "use" rather than "leverage", "help" rather than "empower". No consultant English.`,
  es: `Spanish as written in Spain, clear and compact, not colloquial. Drop the subject pronoun where Spanish does. "Cuadros de mando" rather than "dashboards". No consultant Spanish ("acompañar", "aportar valor", "apasionado", "en la intersección de").`,
  fr: `French as written in France, clear and compact, not colloquial, with the usual space before : ? and !. "Tableaux de bord" rather than "dashboards". No consultant French ("accompagner", "apporter de la valeur", "adresser un problème", "impacter").`,
};

// Two texts in the voice the self-portrait should have. A sample sets the
// tone better than any rule. They cover subjects no angle uses (what Manuel
// doesn't do, and his languages), so a model that leans on them too closely
// is easy to spot.
const voiceSamples: Record<Locale, readonly string[]> = {
  de: [
    `Für große verteilte Backend-Systeme bin ich nicht der Richtige. Ich arbeite näher am Produkt, an Architektur, UX und allem, was Menschen am Ende bedienen.

Kubernetes bekomme ich mit KI gut hin, auswendig kann ich es nicht. Und wenn ich in einem Projekt nur ausführen soll, sage ich meistens ab. Mitdenken gehört für mich zum Auftrag.`,
    `Ich arbeite auf Deutsch und Französisch, beides ist meine Muttersprache. Englisch und Spanisch spreche ich fließend. Portugiesisch und Niederländisch reichen für die Grundlagen.`,
  ],
  en: [
    `For large distributed back-end systems, I'm not the right person. I work closer to the product: on architecture, UX and whatever people end up using.

I get Kubernetes working with AI, but I don't know it by heart. And if a project only wants someone to execute, I usually decline. Thinking along is part of the job.`,
    `I work in German and French, and both are my native languages. I'm fluent in English and Spanish. My Portuguese and Dutch cover the basics.`,
  ],
  es: [
    `Para grandes sistemas distribuidos de back-end no soy la persona adecuada. Trabajo más cerca del producto, en la arquitectura, la UX y todo lo que la gente acaba usando.

Con IA me defiendo bien con Kubernetes, pero no me lo sé de memoria. Y si en un proyecto solo tengo que ejecutar, suelo decir que no. Pensar con el equipo forma parte del encargo.`,
    `Trabajo en alemán y en francés, mis dos lenguas maternas. Hablo inglés y español con fluidez. En portugués y neerlandés tengo lo básico.`,
  ],
  fr: [
    `Pour les grands systèmes back-end distribués, je ne suis pas la bonne personne. Je travaille plus près du produit, sur l'architecture, l'UX et tout ce que les gens finissent par utiliser.

Avec l'IA, je m'en sors bien avec Kubernetes, mais je ne le connais pas par cœur. Et si un projet demande seulement d'exécuter, je refuse en général. Réfléchir avec l'équipe fait partie de la mission.`,
    `Je travaille en allemand et en français, mes deux langues maternelles. Je parle couramment anglais et espagnol. En portugais et en néerlandais, j'ai les bases.`,
  ],
};

const INLINE_MARKUP = /<[^>]+>/gu;

// The hero at the top of the page, which the visitor has already read.
function pageHeader(lang: Locale): string {
  const { hero } = getDictionary(lang).portfolio;
  const title = hero.title.join(" ").replaceAll(INLINE_MARKUP, "");
  return [hero.eyebrow, title, hero.lede].join("\n");
}

// The three engagements shown as cards above the self-portrait.
function workSection(lang: Locale): string {
  const { cases } = getDictionary(lang).portfolio.work;
  return Object.values(cases)
    .map(({ client, kind, desc }) => `${client} (${kind}): ${desc}`)
    .join("\n");
}

// The side projects shown further down the page, as material for the
// "curiosity" angle.
function sideProjects(lang: Locale): string {
  const { projects } = getDictionary(lang).portfolio.lab;
  return Object.values(projects)
    .map(({ title, desc }) => `${title}: ${desc}`)
    .join("\n");
}

// What each angle is about. One angle per text, so the self-portraits differ
// in substance across models and days, not only in wording. Where an angle
// has several possible subjects, the day picks one, so the same angle reads
// differently from one day to the next and each text stays on one subject.
const themeFocus = [
  "Family trees. At T-Systems he worked on a large genealogy product (2009 to 2012 and 2014). Since 2020 he has made family trees for four large German families (families, not dynasties), where patchwork families, changed names and relatives in more than one branch have to be shown with care. For Franz Haniel & Cie. he worked on a digital family history covering 350 years. His own family-tree program, Urahn (a Tauri desktop app for macOS and Windows, also in the browser, started in November 2026), keeps the data on the user's computer, without an account or a cloud, and gives every fact a source; it has been in public beta since December 2026.",
  "Making complicated things simple to use. For Saxoprint, an interactive print preview that brings six hundred very different products, from folding tents to books and packaging, into one consistent way of working (2016). For Exelonix, Android tablets for older people, simple to use and maintained remotely by their relatives (2013 to 2014).",
  "Software for research institutes, where he develops and also advises or teaches. At Barkhausen Institut, a portal for business travel, with advising, training and new features (since 2024). At Fraunhofer HHI, a catalogue for 5G components, where he reviewed the architecture, designed the rewrite, works on it and advises the team (since 2025).",
  "Exhibitions and history. Virtual books for the museum terminals of the Military History Museum in Dresden (2011 to 2013). A digital exhibition about political education in Saxony for JoDDiD (2022 to 2023). The digital family history of Franz Haniel & Cie. (2018, 2020).",
];

const collaborationFocus = [
  "He talks directly to the people who use or commission a product, and he would rather show an early prototype than describe a concept at length.",
  "He teaches in almost every project, so that the team can carry on without him. The documents list training, workshops or advising in most engagements.",
  "He prefers fewer parts to clever ones. Where it shows: reducing complexity is part of his approach at Fraunhofer HHI and at Barkhausen Institut.",
  "The moment he likes in a project: things come together, the foundations are in place and the project picks up speed, or a group of individuals turns into a team. The documents don't describe this moment in a particular project, so name no client or engagement and don't invent a scene. A very short text is fine here.",
];

const stanceFocus = [
  "He used to see tests as something added at the end. Now automated tests are what make fast change possible. Where it shows: the automated quality assurance in the travel portal at Barkhausen Institut.",
  "He used to want to write every detail himself. Now he more often writes the rules that coding agents work by. Where it shows: coding agents are part of his current work at Fraunhofer HHI and Barkhausen Institut, and he coaches teams on working with AI (<skill-profile>).",
  "He used to think good software would win people over on its own. Now he knows that coordinating with everyone involved is at least as much work as the code. Where it shows: at Fraunhofer HHI he also advises the team on how to coordinate with everyone involved.",
];

// Always a question from his work first. Private interests may only follow it,
// and as such.
const curiosityFocus = [
  "Where the limits of agents in products lie, and how people actually want to use them. Where he meets agents in his work: agent design is part of his work at Estino (the documents say no more), and in his own coding he now more often writes the rules that coding agents work by (<notes>).",
  "What can be made out of open geodata. Visualising complex and geographic data is one of his professional skills. He tries things out in projects of his own: a digital model of Dresden that is meant to look beautiful without being photorealistic, and Bergauf, which shows which passes are rideable and when. He rides a road bike himself; that belongs in one short remark at most.",
  "What software can look like that keeps people's data on their own computer. His own family-tree program, Urahn, is where he tries this out: no account, no cloud, a source for every fact. It follows years of work on family trees for clients.",
];

function pick(options: readonly string[], focus: number): string {
  return options[focus % options.length] ?? options[0] ?? "";
}

const angleBriefs: Record<SelfPresentationAngle, (focus: number) => string> = {
  collaboration: (focus) => `The question: what is it like to work with Manuel?
The subject of this text, from <notes>: ${pick(collaborationFocus, focus)}
Stay with this subject. You may show it with one engagement where the documents show the same thing.`,
  curiosity: (
    focus
  ) => `The question: what is Manuel trying to find out at the moment?
The subject of this text: ${pick(curiosityFocus, focus)}
Start with the professional question. Introduce a project of his own as what it is, for example as something he works on alongside client projects. The question is still open: don't invent answers or progress, and don't claim that it comes up in a client project.`,
  path: () => `The question: how did Manuel get to where he is now?
Material: computer science alongside art and design, experimental film, the internship at a film production company in Mexico, early work for museums and trade fairs, and what he works on today. Choose two or three stations, and give at least half of the text to his work. Studies and film are there because they explain the eye for design he brings to software.
Not a timeline: at most one year in the whole text. Get the order right, and don't make up why one thing led to another.`,
  stance: (
    focus
  ) => `The question: what does Manuel see differently now than he used to?
The subject of this text, from <notes>: ${pick(stanceFocus, focus)}
Say what he used to think and what he thinks now, and where that shows in his work. Avoid the neat pair "I used to …. Now I …": tell it as something that changed over time. It is his own experience, not a rule for everyone.`,
  theme: (
    focus
  ) => `The question: what does Manuel work on, and what keeps coming back in it?
The subject of this text, from <skill-profile>: ${pick(themeFocus, focus)}
Pick one engagement and tell the reader about it: what the software does, for whom, and Manuel's part in it. A second one can come up in passing.`,
};

// The section around the text and the chapter title shown above it, as the
// visitor sees them.
function sectionFrame(lang: Locale, angle: SelfPresentationAngle) {
  const { self } = getDictionary(lang).portfolio;
  return { heading: self.heading, sub: self.sub, title: self.angles[angle] };
}

// Changing the prompts below? Bump the self-presentation revision in
// lib/ai-cache.ts so texts cached from the old prompt stop being served.
export function buildSelfPresentationInstructions(
  lang: Locale,
  angle: SelfPresentationAngle,
  focus: number
): string {
  const { heading, sub, title } = sectionFrame(lang, angle);
  const samples = voiceSamples[lang]
    .map((sample) => `<sample>\n${sample}\n</sample>`)
    .join("\n");
  return `You write a short text for Manuel Dugué's website, in his own voice, first person. The site is his professional portfolio. Its readers are considering working with him: product leads, CTOs, founders, research teams. After reading, they should know something concrete about how he works or what he is good at, and have a sense of the person.

This is how he sounds: concise, clear, confident without boasting. Take the tone from these samples, not their content or their phrases:
${samples}

Where the text appears
Visitors have already read <page-header> and <work-section>, so don't retell either. Then comes the heading "${heading}" ("${sub}"), the title "${title}", and right below it your text. The title is the question, so answer it without repeating it.

What this text is about
${angleBriefs[angle](focus)}

How to write it
- 35 to 65 words, in one or two paragraphs. Every sentence says something specific. Cut whatever could stand on anyone's portfolio.
- Work is the subject. Hobbies, sport and private life are never the subject or the opening. If one belongs here, it gets a single short remark, introduced as private ("outside work", "in my own time").
- Compact, complete sentences that build on each other. Vary their length. Not a list of facts, not chatty.
- Say what software does for the people who use it, in words a non-developer understands. No frameworks or programming languages.
- Name a client or project only where it proves the point.
- Say it in new words rather than copying phrases from <notes>. Don't address the reader.

Avoid what makes text sound machine-written: slogans, closing lines that sum things up, "not X but Y", lists of three for rhythm, dashes, semicolons, rhetorical questions, metaphors, abstract nouns doing things ("complexity becomes clarity"), and praise of himself.

Keep it true
Every fact about Manuel has to come from <curriculum-vitae>, <skill-profile>, <notes> or <side-projects>. Don't invent projects, numbers, anecdotes, motives or results, don't link two facts with a "that's why" the documents don't support, and don't make a claim bigger than it is there: advising is not leading, and the documents say little about his work on agents, so you can't say more. "Since" means it is still going on. Name at most two clients, and nothing about his family.

Language
Write in ${languageName[lang]}, thought in that language and not translated. ${languageNotes[lang]}

Output only the text as plain text, without the title, quotation marks or markdown.`;
}

// Repeated at the end of the prompt so the angle is the last thing the model
// reads before writing.
const angleQuestions: Record<SelfPresentationAngle, string> = {
  collaboration: "what it is like to work with Manuel",
  curiosity: "what Manuel is trying to find out at the moment",
  path: "how Manuel got to where he is now",
  stance: "what Manuel sees differently now than he used to",
  theme: "what Manuel works on and what keeps coming back in it",
};

export function buildSelfPresentationPrompt(
  lang: Locale,
  angle: SelfPresentationAngle,
  sources: { cv: string; notes: string; skills: string }
): string {
  const { title } = sectionFrame(lang, angle);
  return `<page-header>
${pageHeader(lang)}
</page-header>

<work-section>
${workSection(lang)}
</work-section>

<curriculum-vitae>
${sources.cv}
</curriculum-vitae>

<skill-profile>
${sources.skills}
</skill-profile>

<notes>
${sources.notes}
</notes>

<side-projects>
${sideProjects(lang)}
</side-projects>

Now write the text under the title "${title}" in ${languageName[lang]}, about ${angleQuestions[angle]}: 35 to 65 words, concise, specific, with his work at the centre.`;
}

// The second turn for models that revise their draft before it is shown.
export function buildSelfPresentationReview(lang: Locale): string {
  return `Check your text the way a critical editor would:
- Is his work the subject, and is anything private at most one short remark, introduced as such?
- Would any sentence fit on anyone's portfolio? Make it specific or cut it.
- Is anything chatty, clumsy, a slogan, a clever closing line, "not X but Y" or a list of three? Rewrite it.
- Remove anything about Manuel that <curriculum-vitae>, <skill-profile>, <notes> or <side-projects> don't say.
- Does it stay on the subject under "What this text is about", in 35 to 65 words?
Output only the final text in ${languageName[lang]}, nothing before or after.`;
}
