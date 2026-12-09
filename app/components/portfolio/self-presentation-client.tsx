"use client";

import { useCompletion } from "@ai-sdk/react";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaViewport,
} from "@ui-sdk/react/scroll-area";
import {
  createToaster,
  Toast,
  ToastAction,
  ToastRegion,
  ToastTitle,
} from "@ui-sdk/react/toast";
import { useEffect, useMemo, useRef, useState } from "react";

import { aiModels } from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { selfPresentationAngle } from "@/lib/self-presentation-angle";
import type { SelfPresentationAngle } from "@/lib/self-presentation-angle";

import { AiControls } from "./ai-controls";
import { ModelPicker } from "./model-picker";
import { SectionHead } from "./section-head";
import { useAiCacheStatuses } from "./use-ai-cache-statuses";
import { useModelCycler } from "./use-model-cycler";

/** What the box showed before a change a person asked for, to undo it. */
interface Shown {
  angle: SelfPresentationAngle | null;
  model: AiModelId;
  text: string;
}

function modelLabel(id: AiModelId) {
  return aiModels.find((m) => m.id === id)?.label ?? id;
}

export function SelfPresentationClient({
  lang,
  self,
  initialText,
  initialAngle,
}: {
  lang: Locale;
  self: Dictionary["portfolio"]["self"];
  initialText: string;
  /** Set when `initialText` is a cached model text rather than the fallback. */
  initialAngle?: SelfPresentationAngle;
}) {
  const { statuses, markGenerated } = useAiCacheStatuses(
    "self-presentation",
    lang
  );

  const requestedModelRef = useRef<AiModelId | null>(null);
  // The chapter title above the text. The fallback text has none.
  const [angle, setAngle] = useState<SelfPresentationAngle | null>(
    initialAngle ?? null
  );

  const toaster = useMemo(() => createToaster(), []);
  useEffect(
    () => () => {
      toaster.dismiss();
    },
    [toaster]
  );
  // Set when a person picks a model; the toast offers to bring it back.
  const undoRef = useRef<Shown | null>(null);
  const [finished, setFinished] = useState<{
    before: Shown;
    model: AiModelId;
  } | null>(null);

  const { completion, complete, isLoading, error, setCompletion } =
    useCompletion({
      api: "/api/self-presentation",
      initialCompletion: initialText,
      onFinish: (_prompt, text) => {
        const model = requestedModelRef.current;
        if (model) {
          markGenerated(model);
        }
        const before = undoRef.current;
        undoRef.current = null;
        if (before && model && text) {
          setFinished({ before, model });
        }
      },
      streamProtocol: "text",
    });

  // A provider error after the response has started ends the stream without
  // text and without an error, which would otherwise leave the box blank.
  const endedEmpty = !(isLoading || error) && completion === "";

  const onModelChange = (model: AiModelId, from?: AiModelId) => {
    undoRef.current = from ? { angle, model: from, text: completion } : null;
    requestedModelRef.current = model;
    setAngle(selfPresentationAngle(model));
    void complete("", { body: { lang, model } });
  };

  const { currentModel, nextModel, regenerate, restore, select } =
    useModelCycler(onModelChange, {
      requestOnMount: initialAngle === undefined,
    });

  // One toast per finished chapter a person asked for, with a way back.
  const toastedRef = useRef<typeof finished>(null);
  useEffect(() => {
    if (!finished || toastedRef.current === finished) {
      return;
    }
    toastedRef.current = finished;
    const { before, model } = finished;
    toaster(self.toast.title.replace("{model}", modelLabel(model)), {
      action: {
        label: self.toast.undo,
        onAction: () => {
          restore(before.model);
          setAngle(before.angle);
          setCompletion(before.text);
        },
      },
    });
  }, [finished, toaster, self.toast, restore, setCompletion]);

  return (
    <section className="py-[clamp(60px,9vw,130px)]" id="self">
      <SectionHead heading={self.heading} label={self.label} sub={self.sub} />

      <div className="border-rule bg-paper before:bg-accent relative max-w-195 border p-[clamp(28px,3.5vw,44px)] before:absolute before:-inset-px before:bottom-auto before:left-auto before:h-3.5 before:w-3.5 before:content-['']">
        <div className="bg-bg text-ink-faint text-nano tracking-heading absolute -top-2.25 left-6 inline-flex items-center gap-2 px-2.5 font-mono uppercase">
          <span
            aria-hidden="true"
            className="animate-blink bg-accent h-1.5 w-1.5 rounded-full"
          />
          {self.tag}
        </div>

        {angle ? (
          <h3 className="font-display text-ink m-0 mb-5 text-[clamp(22px,2vw,26px)] leading-[1.15] font-normal italic">
            {self.angles[angle]}
          </h3>
        ) : null}

        {/* Follows a streaming chapter to its last line, and lets go as
            soon as the reader scrolls back up. */}
        <ScrollArea
          className="after:from-paper relative max-h-[min(60vh,32rem)] after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-[min(2rem,var(--scroll-area-overflow-y-end))] after:bg-linear-to-t after:content-['']"
          stickToEnd={isLoading}
        >
          <ScrollAreaViewport
            aria-label={self.heading}
            className="max-h-[inherit] overscroll-contain"
            render={<section />}
          >
            <ScrollAreaContent>
              <p
                aria-busy={isLoading}
                aria-live="polite"
                className="font-display text-ink m-0 min-h-[7em] text-[clamp(19px,1.75vw,24px)] leading-[1.55] whitespace-pre-line"
              >
                {completion ?? initialText}
                {isLoading ? (
                  <span
                    aria-hidden="true"
                    className="animate-pulse-dot bg-accent ml-1.5 inline-block h-[0.45em] w-[0.45em] rounded-full align-middle motion-reduce:hidden"
                  />
                ) : null}
              </p>
            </ScrollAreaContent>
          </ScrollAreaViewport>
        </ScrollArea>

        {error || endedEmpty ? (
          <p
            className="text-accent text-micro mt-4 font-mono tracking-widest uppercase"
            role="alert"
          >
            {self.errorRetry}
          </p>
        ) : null}

        <AiControls
          className="border-rule mt-7 border-t border-dashed pt-5"
          cycleLabel={self.cycle}
          disabled={isLoading}
          lead={
            <ModelPicker
              disabled={isLoading}
              label={self.picker}
              onSelect={select}
              value={currentModel.id}
            />
          }
          onRegenerate={regenerate}
          tooltip={{
            labels: self.tooltip,
            locale: lang,
            nextModelExpiresAt: statuses[nextModel.id]?.expiresAt ?? null,
            nextModelLabel: nextModel.label,
          }}
        />
      </div>

      <ToastRegion
        align="center"
        className="fixed bottom-6 left-1/2 z-50 h-(--toast-front-height) w-[min(92vw,380px)] -translate-x-1/2"
        side="bottom"
        toaster={toaster}
      >
        {() => (
          <Toast className="border-rule bg-paper text-ink-soft text-micro tracking-label absolute inset-x-0 bottom-0 flex h-(--toast-height) translate-x-(--toast-swipe-x,0px) items-center justify-between gap-4 border px-4 py-3 font-mono uppercase shadow-[0_10px_30px_-12px_rgba(30,22,14,0.35)] transition-[translate,opacity] duration-300 select-none data-ending-style:opacity-0 data-starting-style:translate-y-full data-starting-style:opacity-0 data-swiping:transition-none motion-reduce:transition-opacity">
            <ToastTitle />
            <ToastAction className="text-accent hover:text-ink focus-visible:outline-accent cursor-pointer uppercase focus-visible:outline-2 focus-visible:outline-offset-2" />
          </Toast>
        )}
      </ToastRegion>
    </section>
  );
}
