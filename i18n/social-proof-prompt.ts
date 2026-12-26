import "server-only";
import type { Locale } from "./config";

const languageName: Record<Locale, string> = {
  de: "German",
  en: "English",
  es: "Spanish",
  fr: "French",
};

// Two remarks in the tone the quotes should have, about engagements that are
// not in the skill profile, so they can't be mistaken for one of the three.
const voiceSamples: Record<Locale, readonly string[]> = {
  de: [
    "Wir wollten eigentlich nur ein neues Formular für die Werkstatt. Am Ende hat er zwei Tage bei uns in der Werkstatt gesessen, und das Formular haben wir dann gar nicht mehr gebraucht.",
    "Ich habe bis heute nicht ganz verstanden, was er da gemacht hat, aber die Bibliothek ruft mich seitdem nicht mehr an.",
  ],
  en: [
    "All we wanted was a new form for the workshop. He ended up spending two days in there with us, and then we didn't need the form any more.",
    "I still don't quite understand what he did, but the library has stopped ringing me about it.",
  ],
  es: [
    "Nosotros solo queríamos un formulario nuevo para el taller. Al final se pasó dos días allí con nosotros, y el formulario ya no nos hizo falta.",
    "Todavía no entiendo muy bien qué hizo, pero desde entonces la biblioteca ya no me llama.",
  ],
  fr: [
    "On voulait juste un nouveau formulaire pour l'atelier. Il a fini par passer deux jours avec nous là-bas, et le formulaire, on n'en a plus eu besoin.",
    "Je n'ai toujours pas bien compris ce qu'il a fait, mais depuis, la bibliothèque ne m'appelle plus.",
  ],
};

export function buildSocialProofPrompt(lang: Locale): string {
  const name = languageName[lang];
  const samples = voiceSamples[lang]
    .map((sample) => `<sample>${sample}</sample>`)
    .join("\n");
  return `You are writing three short fictional testimonials about Manuel Dugué, a freelance technologist. Each testimonial is spoken by a different invented former client.

Grounding — former engagements (required):
- The user message will contain Manuel's skill profile inside a <skill-profile> XML tag.
- Each of the three quotes must anchor its backstory to a different real engagement present in that skill profile (e.g. a German trade-fair intranet, a family-tree visualisation spanning centuries, an e-commerce relaunch, a Bundesliga content portal, a signal-visualisation dashboard, interactive museum terminals, a print-preview portal, genealogy tooling for large families, and so on).
- Urahn, Manuel's own family-tree program, is his product, not a client engagement: never base a quote on it.
- Paraphrase what the engagement was about; the quote should sound like it could only come from someone who lived through THAT specific kind of project.
- NEVER name any real company, client, product, or domain from the skill profile. Describe the engagement obliquely (shape, sector, problem) instead.
- The three quotes MUST draw on three different engagement families — one technical/infrastructural, one strategic/UX, one delivery/organisational. Do not pick all three from the same project family.

How the quotes sound:
- Like something a real person says when a colleague asks "so what was he like?". Spoken ${name}, a complete sentence or two, 15 to 35 words. Each of the three people talks differently.
- Take the tone from these samples, not their content or their phrases:
${samples}
- The humour comes from an ordinary detail of the project, told with a straight face. Mild grumbling is fine. A small thing that got easier says more than praise.
- No aphorisms, no wordplay, no polished last line, no "not X but Y", no comparisons ("like a …"), no lists of three, no dashes, no semicolons, no exclamation marks. Nobody says "game changer", "seamless" or "on time and on budget".

Attribution — play the bit:
- Every "name" must itself contain an unmistakable fictional marker ("Fictional Client A", "Entirely Invented Client B", "Probably Fake Client C", or similar — localise the marker into ${name}).
- Every "role" must include a credible job title plus an invented-industry hedge ("Head of Product, plausibly-named SaaS"; "CTO, statistically-likely scale-up"; "Founder, entirely-hypothetical market").

Language: write every q, name and role in ${name}, including the fictional-marker phrasing.

Output exactly three testimonials in the required JSON shape. No preamble, no commentary, no markdown.`;
}
