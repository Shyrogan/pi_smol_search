import type { BeforeProviderRequestEvent, ExtensionContext } from "@earendil-works/pi-coding-agent";

type CodexTool = { type: string; name?: string };

// OpenAI executes search server-side. Pi only needs to request it, not register a local tool.
export function enableCodexSearch({ payload }: BeforeProviderRequestEvent, ctx: ExtensionContext) {
  if (ctx.model?.api !== "openai-codex-responses") return;

  const request = payload as { tools?: CodexTool[] };
  const tools = request.tools ?? [];
  const hasSearch = tools.some(({ type, name }) =>
    type === "web_search" || type === "web_search_preview" || name === "web_search"
  );
  if (hasSearch) return;

  const search = { type: "web_search", external_web_access: true };
  return { ...request, tools: [...tools, search] };
}
