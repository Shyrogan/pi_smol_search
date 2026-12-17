import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { webRead } from "./web-read.ts";

type CodexTool = { type: string; name?: string };

export function enableCodexWeb(pi: ExtensionAPI) {
  // Codex opens URLs through native search instead of executing web_read locally.
  pi.on("before_agent_start", ({ systemPromptOptions }, ctx) => {
    if (ctx.model?.api !== "openai-codex-responses") return;
    systemPromptOptions.selectedTools = systemPromptOptions.selectedTools.filter(
      name => name !== webRead.name,
    );
  });

  pi.on("before_provider_request", ({ payload }, ctx) => {
    if (ctx.model?.api !== "openai-codex-responses") return;

    const request = payload as { tools?: CodexTool[] };
    const tools = request.tools ?? [];
    const hasSearch = tools.some(({ type, name }) =>
      type === "web_search" || type === "web_search_preview" || name === "web_search"
    );
    if (hasSearch) return;

    const search = { type: "web_search", external_web_access: true };
    return { ...request, tools: [...tools, search] };
  });
}
