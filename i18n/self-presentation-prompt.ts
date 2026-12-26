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

// The goal, and the test for every change to this file: a possible client reads
// the text in twenty seconds, understands one thing about how Manuel works or
// thinks, and wants to talk to him about it. Projects, dates and skills are
// covered by the rest of the page.
//
// To change what a text says, edit its brief. To change how it sounds, edit
// the samples. Add a rule only if neither works. After any change, bump the
// self-presentation revision in lib/ai-cache.ts.

const languageNotes: Record<Locale, string> = {
  de: `Clear written German with precise verbs ("entwickeln", "entwerfen", "zeigen" rather than "machen").`,
  en: "British English, with contractions.",
  es: "Spanish as written in Spain.",
  fr: "French as written in France.",
};

// The tone, shown rather than described. The subjects (what Manuel doesn't do,
// his languages) are ones no brief uses, so copying is easy to spot.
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

interface Brief {
  /** Where the thought shows in his work, described for someone who knows none of it. */
  example?: string;
  /** The one thing the reader should take away. */
  thought: string;
}

// One brief per text, and it holds everything the model learns about Manuel:
// what isn't here can't end up in a text by accident. The facts come from the
// documents in public/, so keep them in step. An angle with several briefs
// moves on to the next one each day.
const briefs: Record<SelfPresentationAngle, readonly Brief[]> = {
  collaboration: [
    {
      example:
        "The dashboards for Estino, a company in commercial-vehicle development: short cycles and direct contact with the customers, since 2018.",
      thought:
        "He prefers to talk directly to the people who use or commission a product, and he would rather show an early prototype than describe a concept at length.",
    },
    {
      example:
        "At Fraunhofer HHI, a research institute, he is rebuilding a catalogue for 5G components and advises the team of eight along the way.",
      thought:
        "He teaches in almost every project. The team should be able to carry on without him afterwards.",
    },
    {
      example:
        "The catalogue for 5G components at Fraunhofer HHI, a research institute: he reviewed the architecture first, and the new version is less complex.",
      thought:
        "He prefers fewer parts to clever ones, and a structure in which new people quickly find their way around.",
    },
    {
      thought:
        "The moment he likes best in a project: the foundations are in place, things come together and the work picks up speed. Or a group of individuals turns into a team.",
    },
  ],
  curiosity: [
    {
      example:
        "He knows agents from both sides: he builds them into products, and when programming he works with them himself.",
      thought:
        "Where are the limits of AI agents in products, and how do people actually want to use them? He doesn't know yet.",
    },
    {
      example:
        "In his own time he is working on a digital model of Dresden made from open geodata, which can be explored in the browser.",
      thought:
        "Can a digital twin of a city be beautiful without being photorealistic?",
    },
    {
      example:
        "Urahn, an app of his own, in public beta: the data stays on people's own computers, and every fact has a source. It grew out of years of making family trees for clients.",
      thought:
        "How can people record their family's history without handing something so personal over to a platform?",
    },
  ],
  path: [
    {
      example:
        "One early job: virtual books for the terminals of a museum in Dresden, which visitors leafed through with gestures. Today he designs and develops digital products, from the first sketch to the finished app.",
      thought:
        "Alongside computer science he studied art and design and shot experimental films. The eye for images and editing has stayed with him.",
    },
  ],
  stance: [
    {
      example:
        "A research institute's portal for business travel, where he worked on automated quality assurance until recently.",
      thought:
        "He used to see tests as something you add at the end. Over time he learned that automated tests are what allow you to change things quickly.",
    },
    {
      example:
        "The catalogue he is rebuilding at Fraunhofer HHI is laid out so that coding agents can contribute, and he coaches teams on AI-assisted development.",
      thought:
        "He used to want to write every detail himself. Now he more often writes the rules that coding agents work by.",
    },
    {
      example:
        "At Fraunhofer HHI he advises developers, designers and management, on coordination as well as on architecture.",
      thought:
        "He used to think a good product would win people over on its own. Now he knows that getting everyone involved to agree is at least as much work as the code.",
    },
  ],
  theme: [
    {
      example:
        "Since 2020 he has designed and developed digital family trees for four large German families. He first worked on the subject in 2009.",
      thought:
        "Family histories have stayed with him. Real families are complicated: patchwork families, changed names, relatives in more than one branch. All of that needs its place, and discretion.",
    },
    {
      example:
        "The dashboards for Estino, which show people who develop commercial vehicles what is happening inside the hardware. Or, back in 2016, a print preview in which six hundred products, from folding tents to packaging, all worked the same way.",
      thought:
        "He is drawn to subjects that are complicated in themselves and still have to be easy to use.",
    },
    {
      example:
        "The catalogue for 5G components at Fraunhofer HHI, where he reviewed the architecture, designed the new version, develops it and advises the team.",
      thought:
        "He starts with who has to read or use something, and only then thinks about the technology, however technical the subject is.",
    },
    {
      example:
        "350 years of family and company history for Haniel, told digitally. Or an online exhibition about political education in Saxony.",
      thought:
        "Again and again he has worked on history and culture: how do you tell something with a lot of substance so that people stay with it?",
    },
  ],
};

function pickBrief(angle: SelfPresentationAngle, focus: number): Brief {
  const options = briefs[angle];
  const brief = options[focus % options.length] ?? options[0];
  if (!brief) {
    throw new Error(`No self-portrait brief for the angle "${angle}"`);
  }
  return brief;
}

export function buildSelfPresentationInstructions(lang: Locale): string {
  const samples = voiceSamples[lang]
    .map((sample) => `<sample>\n${sample}\n</sample>`)
    .join("\n");
  return `You write short texts for the portfolio website of Manuel Dugué, a product engineer in Dresden, in his voice and in the first person.

The goal: a possible client reads the text in twenty seconds, understands one thing about how Manuel works or thinks, and wants to talk to him about it. His projects, dates and skills are listed elsewhere on the page. This is the one place where he speaks for himself.

So each text develops a single thought, the way an experienced professional would put it to someone he has just met. It opens with the thought and stays with it to the end. The example is woven in where it makes the thought clearer, in as few details as that takes and for a reader who has never heard of the client or the subject. It isn't a reference tacked on at the end. 35 to 60 words.

This is how he sounds:
${samples}

You get a brief with the thought and usually an example. It is all you know about Manuel, so add no facts, reasons, results or feelings. You don't have to use all of it. Put it in your own words.

Write in ${languageName[lang]}, as a native speaker would and not as a translation of the brief. ${languageNotes[lang]}

Output only the text, without a title or markdown.`;
}

export function buildSelfPresentationPrompt(
  lang: Locale,
  angle: SelfPresentationAngle,
  focus: number
): string {
  const { example, thought } = pickBrief(angle, focus);
  const title = getDictionary(lang).portfolio.self.angles[angle];
  return [
    `The title above the text: ${title}`,
    `The thought: ${thought}`,
    ...(example ? [`An example: ${example}`] : []),
  ].join("\n\n");
}

// The second turn for models that revise their draft before it is shown.
export function buildSelfPresentationReview(lang: Locale): string {
  return `Read your text as a possible client who knows nothing about Manuel. Is there one clear thought, do you understand every reference, and does it sound like a person rather than a brochure or a CV? Does it say anything the brief doesn't? Improve what falls short and output only the final text in ${languageName[lang]}.`;
}
