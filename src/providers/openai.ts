import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

type OpenAITool = { type: string; name?: string };

export function enableOpenAISearch(pi: ExtensionAPI) {
  // OpenAI executes web_search on the model's request, not through Pi's local tools.
  pi.on("before_provider_request", ({ payload }, { model }) => {
    const codex = model?.api === "openai-codex-responses";
    const openai = model?.provider === "openai" && model.api === "openai-responses";
    if (!codex && !openai) return;

    const request = payload as { tools?: OpenAITool[] };
    const tools = request.tools ?? [];
    const hasSearch = tools.some(({ type, name }) =>
      type === "web_search" || type === "web_search_preview" || name === "web_search"
    );
    if (hasSearch) return;

    const search = { type: "web_search", external_web_access: true };
    return { ...request, tools: [...tools, search] };
  });
}
