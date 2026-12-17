import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { webRead } from "./tools/web-read.ts";
import { enableCodexWeb } from "./tools/web-read.codex.ts";

export default function (pi: ExtensionAPI) {
  pi.registerTool(webRead);
  enableCodexWeb(pi);
}
