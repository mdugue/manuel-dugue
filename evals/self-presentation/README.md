# Eval for the self-portrait texts

Measures how close the generated texts come to the ones Manuel approved, so a change to the prompt can be judged by numbers and not by one lucky sample. It writes the texts with the same code as the site (`lib/self-presentation-writer.ts`), from the same documents.

## What it measures

| Score | How | Aim |
| --- | --- | --- |
| Pass the checks | Length, plain text, at most two client names, no "I don't know", no addressing the reader, numbers that appear in the documents, nothing copied word for word from the CV, the skill profile or the style samples (`checks.ts`) | close to 100 % |
| Covered by the documents | A model lists claims the documents don't support (`judge.ts`) | close to 100 %, read every finding |
| Name a client or product | Counted, not required: some chapters work without | most texts |
| Preferred over the approved texts | Two judge models compare each text with an approved one (`references.ts`), in both orders and without knowing which is which | 50 % means as good as the approved texts |
| Preferred over the baseline | The same comparison against an earlier run | clearly above 50 %, or the change isn't worth it |

The approved texts are German, so other languages only get the first three scores and the baseline comparison.

## Running it

It needs AI Gateway credentials: `vercel env pull`, or `AI_GATEWAY_API_KEY`. Every run is billed there. One run writes a text for every question with every model in `i18n/ai-models.ts`.

```sh
bun run eval:self-presentation --calibrate            # do the judges agree with Manuel?
bun run eval:self-presentation                        # write and score
bun run eval:self-presentation --model anthropic/claude-sonnet-5.6 --samples 2
bun run eval:self-presentation --baseline evals/self-presentation/results/<file>.json
bun run eval:self-presentation --texts <file>.json    # score texts that exist already
```

Results go to `results/`, which is not committed.

## Improving the prompt with it

1. Run the eval on the current prompt. This is the baseline.
2. Read the judges' weaknesses and look for one that recurs. Read the brief next to the text: most weak texts start with a weak brief.
3. Change one thing, in this order of preference: the question, the document, the style sample, the goal in the prompt. A further rule comes last.
4. Run again with `--baseline`. Keep the change if the texts are clearly preferred, the unsupported claims haven't increased and the checks still pass. Otherwise revert it.
5. Bump the revision in `lib/ai-cache.ts`.

An agent can run this loop by itself. Two things stay with Manuel: whether the judges have his taste, and whether a new text may become an approved one. Whenever he prefers one text over another, add the pair to `humanVerdicts` and run `--calibrate`. The judges are only as good as that list, and a prompt tuned against them for long will start to please the judges instead of him.
