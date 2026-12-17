import { truncateHead, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import { Type, type Static } from "typebox";

const parameters = Type.Object({
  url: Type.String({
    description: "Absolute HTTP or HTTPS URL of the public page to read.",
    pattern: "^[Hh][Tt][Tt][Pp][Ss]?://[^\\s]+$",
  }),
}, { additionalProperties: false });

export type WebReadParams = Static<typeof parameters>;

export const webRead = {
  name: "web_read",
  label: "Read web page",
  description:
    "Return a public web page as Markdown with the title in YAML frontmatter and absolute links. Limited to 2,000 lines or 50 KiB. " +
    "If the page requires JavaScript, try agent-browser if available.",
  parameters,
  async execute(_id, { url }, signal) {
    const { readPage } = await import("./web-read.default.ts");
    const result = truncateHead(await readPage(url, signal));
    const text = result.content + (result.truncated ? "\n\n[Page truncated]" : "");
    return { content: [{ type: "text", text }], details: undefined };
  },
} satisfies ToolDefinition<typeof parameters>;
