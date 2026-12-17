import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { webRead } from "./tools/web-read.ts";

export default function (pi: ExtensionAPI) {
  pi.registerTool(webRead);
}
