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
// A text takes two steps. First the model reads the documents in public/ with
// one question in mind and writes a brief: a thought and an example. Then it
// writes the text from that brief alone. With all documents in view while
// writing, the texts turn into small CVs.
//
// Facts belong in the documents, never in this file. To change what a text is
// about, edit its question. To change how it sounds, edit the samples. Add a
// rule only if neither works. Measure a change with the eval in
// evals/self-presentation before keeping it. After any change, bump the
// self-presentation revision in lib/ai-cache.ts.

const languageNotes: Record<Locale, string> = {
  de: `Clear written German with precise verbs ("entwickeln", "entwerfen", "zeigen" rather than "machen").`,
  en: "British English, with contractions.",
  es: "Spanish as written in Spain.",
  fr: "French as written in France.",
};

interface VoiceSample {
  /** The angle this sample answers. It is left out there, so it can't be copied. */
  angle?: SelfPresentationAngle;
  text: string;
}

// The tone, shown rather than described. The German samples are the ones
// Manuel approved, and new texts are measured against them.
const voiceSamples: Record<Locale, readonly VoiceSample[]> = {
  de: [
    {
      angle: "theme",
      text: `Mich reizen Aufgaben, bei denen die Sache selbst kompliziert ist und die Bedienung trotzdem leicht sein muss. Bei Estino etwa wollen Menschen, die Nutzfahrzeuge entwickeln, sehen, was in der Hardware gerade vor sich geht. Das bleibt verwickelt. Ein gutes Dashboard zeigt es so, dass man sich zurechtfindet, ohne so zu tun, als wäre es simpel.`,
    },
    {
      angle: "path",
      text: `Neben der Informatik habe ich Kunst und Design studiert und Experimentalfilme gedreht. Der Blick für Bild und Schnitt ist mir geblieben: von den virtuellen Büchern, in denen Besucher des Militärhistorischen Museums in Dresden per Geste blätterten, bis zu den digitalen Produkten, die ich heute von der ersten Skizze bis zur fertigen App entwerfe und entwickle.`,
    },
    {
      text: `Für große verteilte Backend-Systeme bin ich nicht der Richtige. Ich arbeite näher am Produkt, an Architektur, UX und allem, was Menschen am Ende bedienen. Und wenn ich in einem Projekt nur ausführen soll, sage ich meistens ab. Mitdenken gehört für mich zum Auftrag.`,
    },
  ],
  en: [
    {
      angle: "theme",
      text: `I'm drawn to work where the subject itself is complicated and using it still has to be easy. At Estino, for instance, people who develop commercial vehicles want to see what's going on inside the hardware. That stays intricate. A good dashboard helps them find their way around without pretending it's simple.`,
    },
    {
      angle: "path",
      text: `Alongside computer science I studied art and design and shot experimental films. The eye for images and editing has stayed with me: from the virtual books that visitors to the military history museum in Dresden leafed through with gestures, to the digital products I design and develop today, from the first sketch to the finished app.`,
    },
    {
      text: `For large distributed back-end systems, I'm not the right person. I work closer to the product: on architecture, UX and whatever people end up using. And if a project only wants someone to execute, I usually decline. Thinking along is part of the job.`,
    },
  ],
  es: [
    {
      angle: "theme",
      text: `Me atraen los encargos en los que el tema es complicado de por sí y, aun así, el manejo tiene que ser fácil. En Estino, por ejemplo, quienes desarrollan vehículos industriales quieren ver qué ocurre dentro del hardware. Eso sigue siendo complejo. Un buen panel ayuda a orientarse sin fingir que es sencillo.`,
    },
    {
      angle: "path",
      text: `Además de informática estudié arte y diseño y rodé películas experimentales. Me ha quedado el ojo para la imagen y el montaje: desde los libros virtuales que los visitantes del museo de historia militar de Dresde hojeaban con gestos hasta los productos digitales que hoy diseño y desarrollo, del primer boceto a la aplicación terminada.`,
    },
    {
      text: `Para grandes sistemas distribuidos de back-end no soy la persona adecuada. Trabajo más cerca del producto, en la arquitectura, la UX y todo lo que la gente acaba usando. Y si en un proyecto solo tengo que ejecutar, suelo decir que no. Pensar con el equipo forma parte del encargo.`,
    },
  ],
  fr: [
    {
      angle: "theme",
      text: `J'aime les projets où le sujet est compliqué en soi et où l'utilisation doit pourtant rester simple. Chez Estino, par exemple, ceux qui développent des véhicules utilitaires veulent voir ce qui se passe dans le matériel. Cela reste complexe. Un bon tableau de bord aide à s'y retrouver sans faire croire que c'est facile.`,
    },
    {
      angle: "path",
      text: `En plus de l'informatique, j'ai étudié l'art et le design et tourné des films expérimentaux. J'en ai gardé l'œil pour l'image et le montage : des livres virtuels que les visiteurs du musée d'histoire militaire de Dresde feuilletaient d'un geste aux produits numériques que je conçois et développe aujourd'hui, du premier croquis à l'application finie.`,
    },
    {
      text: `Pour les grands systèmes back-end distribués, je ne suis pas la bonne personne. Je travaille plus près du produit, sur l'architecture, l'UX et tout ce que les gens finissent par utiliser. Et si un projet demande seulement d'exécuter, je refuse en général. Réfléchir avec l'équipe fait partie de la mission.`,
    },
  ],
};

/** The samples a writer sees for an angle. The angle's own one is held back. */
export function selfPresentationSamples(
  lang: Locale,
  angle: SelfPresentationAngle
): string[] {
  return voiceSamples[lang]
    .filter((sample) => sample.angle !== angle)
    .map(({ text }) => text);
}

export interface SelfPresentationSources {
  cv: string;
  notes: string;
  skills: string;
}

// What the model looks for in the documents. An angle with several questions
// moves on to the next one each day.
const questions: Record<SelfPresentationAngle, readonly string[]> = {
  collaboration: [
    "How does he find out what the people who use or commission a product need?",
    "What does a team have from working with him, also once he has left?",
    "How does he get developers, designers and managers to pull in one direction?",
  ],
  curiosity: [
    "What does he want to find out about AI agents inside the products he builds for clients, and where is he trying them out?",
    "What is he learning from this website, where language models write texts from his documents?",
    "What is he trying out with open geodata and the digital model of Dresden?",
    "What is he working out with Urahn about personal data and who holds it?",
  ],
  path: [
    "What did he bring with him from studying art and design and from film, and where does it show in his work, from the early projects to today?",
  ],
  stance: [
    "How has his own part in programming changed with coding agents?",
    "What does a product need besides good code?",
    "What makes it possible to keep changing a product quickly, and how has his view of that changed?",
  ],
  theme: [
    "Which subjects that are complicated in themselves has he made easy to use?",
    "What keeps drawing him to family histories, and what makes them demanding?",
    "What does he look at first in a project, before any technology?",
    "How does he tell history and culture digitally so that people stay with it?",
  ],
};

/** How many questions an angle rotates through. The eval covers each one. */
export function selfPresentationQuestionCount(
  angle: SelfPresentationAngle
): number {
  return questions[angle].length;
}

function pickQuestion(angle: SelfPresentationAngle, focus: number): string {
  const options = questions[angle];
  const question = options[focus % options.length] ?? options[0];
  if (!question) {
    throw new Error(`No self-portrait question for the angle "${angle}"`);
  }
  return question;
}

/** Step one: from the documents to a brief. */
export function buildSelfPresentationBriefPrompt(
  angle: SelfPresentationAngle,
  focus: number,
  sources: SelfPresentationSources
): string {
  return `<curriculum-vitae>
${sources.cv}
</curriculum-vitae>

<skill-profile>
${sources.skills}
</skill-profile>

<notes>
${sources.notes}
</notes>

These documents are about Manuel Dugué, a product engineer in Dresden. Prepare the brief for a text of 35 to 60 words on his portfolio website, in which he answers one question for a possible client who has never heard of him:

${pickQuestion(angle, focus)}

The writer sees only your brief and knows nothing about Manuel. Explain it to them the way you would tell a friend: in plain words, without job titles, company suffixes or the phrasing of the documents. Use a technical term only where people in the trade would find anything else odd, such as "coding agent". Give them:

Thought: the one insight that answers the question, in one or two sentences. Look in the notes first, they hold how he thinks. Pick what makes someone curious, not a summary of his work.
Example: the engagement or product that proves the thought, so that someone who heard only the example would arrive at the thought too. Go through all of them, the older and smaller ones as well, before you choose. Name the client or product, say in a few words what it is for someone who doesn't know it, and what people do with it. Then give the one detail that carries the proof and leave out its other features. Choose a second one only if the comparison makes the point. If nothing in the documents proves the thought, write "none".
Status: where the example stands, so that the writer gets the tense right: finished, still going on, a prototype, a beta or an internal preview.

Take everything from the documents. Where they don't connect two things, don't connect them either, and don't add a reason, result or lesson of your own. Write the brief in English, in 40 to 80 words.`;
}

/** Step two: from the brief to the text. */
export function buildSelfPresentationInstructions(
  lang: Locale,
  angle: SelfPresentationAngle
): string {
  const samples = selfPresentationSamples(lang, angle)
    .map((text) => `<sample>\n${text}\n</sample>`)
    .join("\n");
  return `You write short texts for the portfolio website of Manuel Dugué, a product engineer in Dresden, in his voice and in the first person.

The goal: a possible client reads the text in twenty seconds, understands one thing about how Manuel works or thinks, and wants to talk to him about it. His projects, dates and skills are listed elsewhere on the page. This is the one place where he speaks for himself.

So each text develops a single thought, the way an experienced professional would put it to someone he has just met. It opens with the thought and stays with it to the end. The example is there to prove it, with the one detail that does so. Dates, features and the state of the project stay out unless the reader would get a wrong idea without them, and the last sentence belongs to the thought, not to the project. Clients and products are called by their names, because a real name gives the thought weight, with a word or two on what they are for a reader who has never heard of them. 35 to 60 words.

This is how he sounds:
${samples}

You get a brief with the thought and usually an example. It is all you know about Manuel and his projects, so add no facts, results or feelings of his. What the thought means you may spell out, as the samples do. You don't have to use all of the brief. Put it in your own words, in sentences that are easy to say aloud, and stop when the thought is told, without addressing the reader or inviting them.

Write in ${languageName[lang]}, as a native speaker would and not as a translation of the brief. ${languageNotes[lang]}

Output only the text, without a title or markdown.`;
}

export function buildSelfPresentationPrompt(
  lang: Locale,
  angle: SelfPresentationAngle,
  brief: string
): string {
  const title = getDictionary(lang).portfolio.self.angles[angle];
  return `The title above the text: ${title}\n\n<brief>\n${brief}\n</brief>`;
}

// The second turn for models that revise their draft before it is shown.
export function buildSelfPresentationReview(lang: Locale): string {
  return `Read your text as a possible client who knows nothing about Manuel. Is there one clear thought, do you understand every reference, and does it sound like a person rather than a brochure or a CV? Does it say anything the brief doesn't? Improve what falls short and output only the final text in ${languageName[lang]}.`;
}
