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
  de: `Everyday German as people in Germany speak it with a colleague. Perfect tense for the past, as in speech ("habe ich gemacht", not "machte ich"). A single small word like "halt", "eigentlich" or "ziemlich" can stay if the sentence needs it, but most texts need none. "Leute" rather than "Menschen", "benutzen" rather than "nutzen". No noun chains ("die Umsetzung von …"), no consultant German ("begleiten", "Mehrwert", "an der Schnittstelle", "Teams befähigen").`,
  en: `Everyday British English as people speak it with a colleague, with contractions. "Use" rather than "leverage", "help" rather than "empower". No consultant English.`,
  es: `Everyday Spanish as people in Spain speak it with a colleague. Drop the subject pronoun where Spanish does. "Cuadros de mando" rather than "dashboards". No consultant Spanish ("acompañar", "aportar valor", "apasionado", "en la intersección de").`,
  fr: `Everyday French as people in France speak it with a colleague, but in correct written form, with the usual space before : ? and !. "Tableaux de bord" rather than "dashboards". No consultant French ("accompagner", "apporter de la valeur", "adresser un problème", "impacter").`,
};

// Two texts in the voice the self-portrait should have. A sample sets the
// tone better than any rule. They cover subjects no angle uses (what Manuel
// doesn't do, and his languages), so a model that leans on them too closely
// is easy to spot.
const voiceSamples: Record<Locale, readonly string[]> = {
  de: [
    `Für große verteilte Systeme im Backend bin ich nicht der Richtige, das sage ich lieber gleich. Kubernetes bekomme ich mit KI schon hin, und ich verstehe hinterher auch, was da steht. Aber die ganzen Befehle auswendig lernen will ich nicht.

Was ich auch ungern mache, sind Projekte, in denen ich nur ausführen soll. Ich denke halt gern mit.`,
    `Bei mir sind Deutsch und Französisch beide Muttersprache. Englisch und Spanisch spreche ich fließend, und für Portugiesisch und Niederländisch reicht es immerhin so ein bisschen.`,
  ],
  en: [
    `If you need someone for the back end of a large distributed system, I'm not the right person, and I'd rather say so straight away. I can get Kubernetes working with AI, and I do understand what it says afterwards. I just don't want to learn all the commands by heart.

I'm also not keen on projects where I'm only supposed to carry things out. I like to think along.`,
    `German and French are both my native languages. I'm fluent in English and Spanish too, and I know a bit of Portuguese and Dutch, though really just the basics.`,
  ],
  es: [
    `Para el back-end de un gran sistema distribuido no soy la persona adecuada, y prefiero decirlo desde el principio. Con IA consigo que Kubernetes funcione, y luego entiendo lo que pone. Pero aprenderme todos los comandos de memoria, la verdad, no me apetece.

Tampoco me gustan mucho los proyectos en los que solo tengo que ejecutar. Prefiero pensar con los demás.`,
    `El alemán y el francés son mis dos lenguas maternas. Hablo también inglés y español con soltura, y de portugués y neerlandés sé un poco, pero solo lo básico.`,
  ],
  fr: [
    `Pour le back-end d'un grand système distribué, je ne suis pas la bonne personne, et je préfère le dire tout de suite. Avec l'IA, j'arrive à faire tourner Kubernetes, et je comprends ensuite ce qui est écrit. Mais apprendre toutes les commandes par cœur, non, ça ne me dit rien.

Je n'aime pas trop non plus les projets où je dois seulement exécuter. J'ai envie de réfléchir avec les autres.`,
    `L'allemand et le français sont tous les deux mes langues maternelles. Je parle aussi couramment anglais et espagnol, et je me débrouille un peu en portugais et en néerlandais, mais vraiment un peu.`,
  ],
};

const INLINE_MARKUP = /<[^>]+>/gu;

// The hero the visitor has just read when they reach the self-portrait.
function pageHeader(lang: Locale): string {
  const { hero } = getDictionary(lang).portfolio;
  const title = hero.title.join(" ").replaceAll(INLINE_MARKUP, "");
  return [hero.eyebrow, title, hero.lede].join("\n");
}

// The three engagements shown as cards directly below the self-portrait.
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

const curiosityFocus = [
  "Where the limits of agents in products lie, and how people actually want to use them. Where he meets agents in his work: agent design is part of his work at Estino (the documents say no more), and in his own coding he now more often writes the rules that coding agents work by (<notes>).",
  "Whether open geodata can make a digital model of Dresden that looks beautiful without being photorealistic (the Dresden side project). Leave out the bridge debate.",
  "Where to take the road bike, and when: which passes and climbs are rideable in a given half-month, in the Alps and beyond (the Ore Mountains, Mallorca and more), and where to stay for them (the Bergauf side project). He rides a road bike.",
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
Stay with this one question. It is still open: don't invent answers or progress, and don't claim that it comes up in a client project. You may say how he goes about it, as far as <side-projects> or the documents state it.`,
  path: () => `The question: how did Manuel get to where he is now?
Material: computer science alongside art and design, experimental film, the internship at a film production company in Mexico and what Latin America meant to him (in <notes>), early work for museums and trade fairs, and what he works on today. Choose two or three stations, not the whole CV.
Tell it the way you'd tell it over lunch, not as a timeline: at most one year in the whole text. Get the order right, and don't make up why one thing led to another.`,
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
  return `You write a short text for Manuel Dugué's personal website, in his own voice, first person. Imagine someone who may work with him has just asked him a question over coffee, and this is what he says. He is friendly and relaxed, says what he means, and doesn't try to impress anyone.

This is how he sounds. Take the tone from these samples, not their content or their phrases:
${samples}

Where the text appears
Under the heading "${heading}" ("${sub}") comes the title "${title}", and right below it your text. The title is the question, so just answer it, without repeating it. Visitors have already read <page-header>, and below your text they see <work-section>, so don't retell either. Many of them are not developers.

What this text is about
${angleBriefs[angle](focus)}

How to write it
- 40 to 80 words, in one or two paragraphs. Stop when you've said it.
- Write connected sentences, the way people talk: one thought leads to the next with "and", "but", "because" or "so". Mix longer and shorter sentences. A row of short, separate statements reads like a list of facts, and one long chain of clauses reads like rambling.
- Use everyday words. Say what a piece of software does for the people who use it, not what it is called in the trade. No frameworks or programming languages.
- Pick a few details and leave the rest out. You don't have to mention roles, years or full names of institutes unless they matter for what you're saying.
- A personal remark is welcome ("I like that", "that took me a while") as long as <notes> supports it.
- Retell <notes> in new words. If you catch yourself copying a phrase from there, say it differently.
- He talks about himself and his work, so don't address the reader.

What gives a text away as machine-written, so don't do it:
- slogans, aphorisms and closing lines that sum things up or sound clever
- "not X but Y", neat contrasts, and three things in a row
- dashes, semicolons, colons before a punchline, rhetorical questions
- fragments without a verb
- abstract nouns doing things ("complexity becomes clarity") and metaphors
- praise of himself or of the result

Keep it true
Every fact about Manuel has to come from <curriculum-vitae>, <skill-profile>, <notes> or <side-projects>. Don't invent projects, numbers, anecdotes, motives or results, don't link two facts with a "that's why" the documents don't support, and don't make a claim bigger than it is there: advising is not leading, and the documents say little about his work on agents, so you can't say more. "Since" means it is still going on. Name at most two clients, and leave out his family and private life beyond <notes>.

Before you answer, read the text aloud in your head. If Manuel wouldn't say a sentence like that to someone sitting opposite him, rewrite it.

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

Now write the text under the title "${title}" in ${languageName[lang]}: Manuel telling someone ${angleQuestions[angle]}, in 40 to 80 words, in connected, everyday sentences.`;
}

// The second turn for models that revise their draft before it is shown.
export function buildSelfPresentationReview(lang: Locale): string {
  return `Read your text aloud in your head, as if Manuel were saying it to someone sitting opposite him.
- Rewrite every sentence he wouldn't say like that: too formal, too polished, a slogan, a clever closing line, "not X but Y", three things in a row.
- If it is a row of short separate statements, connect them.
- Remove anything about Manuel that <curriculum-vitae>, <skill-profile>, <notes> or <side-projects> don't say.
- Check that it stays on the subject under "What this text is about" and has 40 to 80 words.
Output only the final text in ${languageName[lang]}, nothing before or after.`;
}
