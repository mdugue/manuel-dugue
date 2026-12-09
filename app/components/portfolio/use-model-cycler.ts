"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { aiModels } from "@/i18n/ai-models";
import type { AiModelId } from "@/i18n/ai-models";

const MODEL_COUNT = aiModels.length;

/**
 * Cycles through the models, or picks one. The first model is requested on
 * mount unless `requestOnMount` is false, for when the server already rendered
 * its text. A change a person asks for says which model it moves `from`.
 */
export function useModelCycler(
  onModelChange: (_model: AiModelId, _from?: AiModelId) => void,
  { requestOnMount = true }: { requestOnMount?: boolean } = {}
) {
  const [modelIndex, setModelIndex] = useState(0);

  const currentModel = aiModels[modelIndex];
  const nextIndex = (modelIndex + 1) % MODEL_COUNT;
  const nextModel = aiModels[nextIndex];

  const requestFirstModel = useEffectEvent(onModelChange);
  const didInit = useRef(false);
  useEffect(() => {
    if (!currentModel) {
      return;
    }
    if (didInit.current) {
      return;
    }
    didInit.current = true;
    if (requestOnMount) {
      requestFirstModel(currentModel.id);
    }
  }, [currentModel, requestOnMount]);

  const select = (id: AiModelId) => {
    const index = aiModels.findIndex((m) => m.id === id);
    if (index === -1 || !currentModel) {
      return;
    }
    setModelIndex(index);
    onModelChange(id, currentModel.id);
  };

  const regenerate = () => {
    const model = aiModels[nextIndex];
    if (model) {
      select(model.id);
    }
  };

  /** Shows `id` as the current model again without requesting a text. */
  const restore = (id: AiModelId) => {
    const index = aiModels.findIndex((m) => m.id === id);
    if (index !== -1) {
      setModelIndex(index);
    }
  };

  const position = `${String(modelIndex + 1).padStart(2, "0")}/${String(MODEL_COUNT).padStart(2, "0")}`;

  if (currentModel === undefined || nextModel === undefined) {
    throw new Error("useModelCycler: invalid model index");
  }

  return { currentModel, nextModel, position, regenerate, restore, select };
}
