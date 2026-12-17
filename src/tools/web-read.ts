import { truncateHead, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import { Type, type Static } from "typebox";

const parameters = Type.Object({
  url: Type.String({
    description: "Absolute HTTP or HTTPS URL of the public page to read.",
    pattern: "^[Hh][Tt][Tt][Pp][Ss]?://[^\\s]+$",
  }),
  pattern: Type.Optional(Type.String({
    description: "Find literal text (case-insensitive) in the full Markdown and return matches with five lines of context on each side.",
    pattern: "\\S",
  })),
}, { additionalProperties: false });

export type WebReadParams = Static<typeof parameters>;

export const webRead = {
  name: "web_read",
  label: "Read web page",
  description:
    "Read a public URL as Markdown with the title in YAML frontmatter and absolute links. " +
    "Output stops at 2,000 lines or 50 KiB, whichever comes first. " +
    "For a targeted lookup or if you see [Page truncated], call web_read with the same URL and a short literal pattern, " +
    "such as a heading or function name. Pi searches the full Markdown before applying the output limit. " +
    "If the page requires JavaScript, try agent-browser if available.",
  parameters,
  async execute(_id, { url, pattern }, signal) {
    const { readPage } = await import("../read-page.ts");
    const { title, content } = await readPage(url, signal);
    const body = pattern ? findInPage(content, pattern) : content;
    const result = truncateHead(`---\ntitle: ${JSON.stringify(title)}\n---\n\n${body}`);
    const text = result.content + (result.truncated ? "\n\n[Page truncated]" : "");
    return { content: [{ type: "text", text }], details: undefined };
  },
} satisfies ToolDefinition<typeof parameters>;

function findInPage(page: string, pattern: string) {
  const lines = page.split("\n");
  const needle = pattern.toLowerCase();
  const matches: string[] = [];
  let next = 0;

  // Merge overlapping context windows so nearby hits don't repeat lines.
  for (const [i, line] of lines.entries()) {
    if (!line.toLowerCase().includes(needle)) continue;
    const start = Math.max(next, i - 5);
    if (matches.length && start > next) matches.push("\n…\n");
    next = i + 6;
    matches.push(...lines.slice(start, next));
  }

  return matches.join("\n").trimEnd() || "No matches found.";
}
