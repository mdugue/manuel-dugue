import type { SelfPresentationAngle } from "@/lib/self-presentation-angle";

export interface ReferenceText {
  angle: SelfPresentationAngle;
  text: string;
}

// The German texts Manuel approved in December 2026. New texts are measured
// against them. "curiosity" has none, because he turned that chapter down.
export const approvedTexts: readonly ReferenceText[] = [
  {
    angle: "theme",
    text: "Mich reizen Aufgaben, bei denen die Sache selbst kompliziert ist und die Bedienung trotzdem leicht sein muss. Bei Estino etwa wollen Menschen, die Nutzfahrzeuge entwickeln, sehen, was in der Hardware gerade vor sich geht. Das bleibt verwickelt. Ein gutes Dashboard zeigt es so, dass man sich zurechtfindet, ohne so zu tun, als wäre es simpel.",
  },
  {
    angle: "path",
    text: "Neben der Informatik habe ich Kunst und Design studiert und Experimentalfilme gedreht. Der Blick für Bild und Schnitt ist mir geblieben: von den virtuellen Büchern, in denen Besucher des Militärhistorischen Museums in Dresden per Geste blätterten, bis zu den digitalen Produkten, die ich heute von der ersten Skizze bis zur fertigen App entwerfe und entwickle.",
  },
  {
    angle: "collaboration",
    text: "Wer mit mir arbeitet, soll danach auch ohne mich weiterkommen. Deshalb vermittle ich in fast jedem Projekt, was ich weiß, während wir gemeinsam entwickeln. Am Forschungsinstitut Fraunhofer HHI baue ich zum Beispiel gerade einen Katalog für 5G-Komponenten neu und berate dabei das achtköpfige Team, das ihn später ohne mich weiterführen soll.",
  },
  {
    angle: "stance",
    text: "Früher habe ich Tests als etwas gesehen, das am Ende dazukommt. Heute weiß ich: Erst automatisierte Tests erlauben es, Software schnell zu verändern. Wer prüfen kann, ob das Bestehende noch funktioniert, baut mutiger um. An automatisierter Qualitätssicherung habe ich zuletzt am Dienstreiseportal eines Forschungsinstituts gearbeitet.",
  },
];

export interface HumanVerdict {
  angle: SelfPresentationAngle;
  better: string;
  worse: string;
}

// Pairs Manuel has decided. A judge that disagrees with him on these can't be
// trusted on new texts, so `--calibrate` checks it against them. Add a pair
// whenever he prefers one text over another.
export const humanVerdicts: readonly HumanVerdict[] = [
  {
    angle: "theme",
    better:
      "Mich reizen Aufgaben, bei denen die Sache selbst kompliziert ist und die Bedienung trotzdem leicht sein muss. Wer Nutzfahrzeuge entwickelt, will etwa sehen, was in der Hardware gerade vor sich geht. Das bleibt verwickelt. Ein gutes Dashboard dafür zeigt es so, dass man sich zurechtfindet, ohne so zu tun, als wäre es simpel.",
    worse:
      "Ich gestalte gern Oberflächen, auf denen Menschen auch Kompliziertes leicht überblicken. Für Estino entwerfe und entwickle ich seit 2018 Dashboards, mit denen sich bei der Entwicklung von Nutzfahrzeugen verfolgen lässt, was in der Hardware passiert. Schon 2016 entwickelte ich für das Druckportal Saxoprint eine interaktive Vorschau, in der sich sechshundert sehr verschiedene Produkte, vom Faltzelt bis zur Verpackung, auf dieselbe Weise bedienen ließen.",
  },
  {
    angle: "theme",
    better:
      "Familiengeschichten haben mich nicht mehr losgelassen. Echte Familien sind verwickelt: Patchwork, geänderte Namen, Verwandte in mehr als einem Zweig. In den digitalen Stammbäumen, die ich seit 2020 für vier große deutsche Familien entwerfe und entwickle, braucht all das seinen Platz. Und Diskretion.",
    worse:
      "Ich helfe Familien gern dabei, ihre Geschichte so zu bewahren, dass auch Patchworkfamilien und geänderte Namen behutsam darin Platz finden. Für vier große deutsche Familien entwerfe und entwickle ich seit 2020 digitale Stammbäume. Daraus entstand Urahn, mein eigenes Produkt in der Beta, mit dem Menschen ihre Familiengeschichte auf dem eigenen Rechner festhalten und jede Angabe mit einer Quelle belegen.",
  },
  {
    angle: "path",
    better:
      "Neben der Informatik habe ich Kunst und Design studiert und Experimentalfilme gedreht. Der Blick für Bild und Schnitt ist mir geblieben: von einem frühen Auftrag, virtuellen Büchern, in denen Besucher eines Dresdner Museums per Geste blätterten, bis zu den digitalen Produkten, die ich heute von der ersten Skizze bis zur fertigen App entwerfe und entwickle.",
    worse:
      "Bei jedem Dashboard und jeder App frage ich zuerst, wer damit arbeiten wird. Neben Medieninformatik habe ich Kunst und Gestaltung studiert und Experimentalfilme gedreht. Der Blick für Bild und Schnitt ist mir geblieben. Schon 2011 ging es in meiner Arbeit um virtuelle Bücher für die Terminals des Militärhistorischen Museums in Dresden. Heute entwickle ich für Estino Dashboards, die bei Nutzfahrzeugen zeigen, was in der Hardware passiert.",
  },
  {
    angle: "collaboration",
    better:
      "Wer mit mir arbeitet, soll danach auch ohne mich weiterkommen. Deshalb vermittle ich in fast jedem Projekt, was ich weiß, während wir gemeinsam entwickeln. Am Forschungsinstitut Fraunhofer HHI baue ich zum Beispiel gerade einen Katalog für 5G-Komponenten neu und berate dabei das achtköpfige Team, das ihn später ohne mich weiterführen soll.",
    worse:
      "Ein Team, mit dem ich ein Produkt entwickle, soll danach ohne mich weiterkommen. Deshalb schule ich in fast jedem Projekt, etwa in Workshops oder Code Reviews. Beim Dienstreise-Portal eines Forschungsinstituts, des Barkhausen Instituts, habe ich Funktionen entwickelt und zugleich geschult. Dabei ging es auch darum, den Aufbau zu vereinfachen und die Qualität automatisiert zu prüfen.",
  },
  {
    angle: "stance",
    better:
      "Früher habe ich Tests als etwas gesehen, das am Ende dazukommt. Heute weiß ich: Erst automatisierte Tests erlauben es, Software schnell zu verändern. Wer prüfen kann, ob das Bestehende noch funktioniert, baut mutiger um. An automatisierter Qualitätssicherung habe ich zuletzt am Dienstreiseportal eines Forschungsinstituts gearbeitet.",
    worse:
      "Ein Produkt soll sich auch dann noch rasch ändern lassen, wenn Menschen längst damit arbeiten. Automatisierte Tests hielt ich früher für etwas, das man am Ende nachzieht. Mit der Zeit sind sie für mich zur Voraussetzung für solche Änderungen geworden. Für das Barkhausen Institut, ein Forschungsinstitut, habe ich bis Mitte 2026 an der automatisierten Qualitätssicherung seines Dienstreise-Portals gearbeitet.",
  },
];
