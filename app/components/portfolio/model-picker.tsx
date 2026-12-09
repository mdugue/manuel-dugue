"use client";

import {
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "@ui-sdk/react/segmented-control";

import { aiModels, isAiModelId } from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";

/** The models of the day as one row; the fuchsia bar slides to the choice. */
export function ModelPicker({
  label,
  value,
  disabled,
  onSelect,
}: {
  label: string;
  value: AiModelId;
  disabled: boolean;
  onSelect: (model: AiModelId) => void;
}) {
  return (
    <SegmentedControl
      aria-label={label}
      className="border-rule relative isolate inline-flex flex-wrap border"
      onValueChange={(next) => {
        if (isAiModelId(next)) {
          onSelect(next);
        }
      }}
      readOnly={disabled}
      value={value}
    >
      <SegmentedControlIndicator className="bg-accent absolute top-[calc(var(--segmented-control-indicator-top)+var(--segmented-control-indicator-height)-2px)] left-(--segmented-control-indicator-left) -z-10 h-0.5 w-(--segmented-control-indicator-width) transition-[top,left,width] duration-200 not-data-visible:hidden data-[activation-direction=none]:transition-none motion-reduce:transition-none" />
      {aiModels.map((model) => (
        <SegmentedControlItem
          className="text-ink-faint hover:text-ink focus-visible:outline-accent data-checked:text-accent cursor-pointer px-3 py-2 uppercase transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 data-readonly:cursor-progress"
          key={model.id}
          value={model.id}
        >
          {model.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  );
}
