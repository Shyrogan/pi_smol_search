import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { webRead } from "./tools/web-read.ts";
import { enableCodexSearch } from "./tools/web-search.ts";

export default function (pi: ExtensionAPI) {
  pi.registerTool(webRead);
  pi.on("before_provider_request", enableCodexSearch);
}
