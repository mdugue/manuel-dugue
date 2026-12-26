import { z } from "zod";

export const socialProofSchema = z.object({
  testimonials: z
    .array(
      z.object({
        name: z
          .string()
          .describe(
            'A plausible-sounding fictional person whose name itself contains an unmistakable fictional marker (e.g. "Fictional Client A", "Entirely Invented …", "Probably Fake …"). Localise the marker to the output language.'
          ),
        q: z
          .string()
          .describe(
            "What the person says about working with Manuel, in one or two complete spoken sentences, 15 to 35 words. Everyday language, dry humour, no slogan and no punchline."
          ),
        role: z
          .string()
          .describe(
            'A credible role and sector clue, with a hedging invented-industry phrasing (e.g. "Head of Product, plausibly-named SaaS"; "CTO, statistically-likely scale-up"). Never mention a real company name.'
          ),
      })
    )
    .length(3),
});

export type SocialProofObject = z.infer<typeof socialProofSchema>;
