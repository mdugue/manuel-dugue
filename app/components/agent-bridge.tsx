"use client";

import { useEffect } from "react";

/** Strict Mode and locale switches remount the layout; register once per load. */
let registered = false;

async function registerWebMcpTools() {
  try {
    const { createAgent, registerTools } = await import("@ui-sdk/react/agent");
    registerTools(createAgent(), { allow: (step) => !step.confirm });
  } catch (error) {
    console.error(error);
  }
}

/**
 * Offers the page's ui-sdk components to the browser's own agent through
 * WebMCP (`document.modelContext`): it can read them and call their actions
 * instead of clicking through the page. Nothing here needs a person's say,
 * so every step runs unless a control is marked `data-agent-confirm`.
 * Loaded only where the browser has an agent to hand it to. Renders nothing.
 */
export function AgentBridge() {
  useEffect(() => {
    if (registered || !("modelContext" in document)) {
      return;
    }
    registered = true;
    void registerWebMcpTools();
  }, []);

  return null;
}
