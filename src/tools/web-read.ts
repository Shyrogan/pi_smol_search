import { truncateHead, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import markdown from "@kreuzberg/html-to-markdown-node";
import { JSDOM } from "jsdom";
import fetch from "node-fetch";
import { useAgent } from "request-filtering-agent";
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
    const page = await fetchPage(url, signal);
    const result = truncateHead(toMarkdown(page));
    const text = result.content + (result.truncated ? "\n\n[Page truncated]" : "");
    return { content: [{ type: "text", text }], details: undefined };
  },
} satisfies ToolDefinition<typeof parameters>;

async function fetchPage(url: string, signal?: AbortSignal) {
  const timeout = AbortSignal.timeout(15_000);
  const response = await fetch(url, {
    agent: target => useAgent(target.href),
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    size: 5 * 1024 * 1024,
  });
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  if (!/^text\/html\b/i.test(response.headers.get("content-type") ?? "")) {
    throw new Error("Expected an HTML page.");
  }

  return { html: await response.arrayBuffer(), url: response.url };
}

function toMarkdown({ html, url }: { html: ArrayBuffer; url: string }) {
  const { document } = new JSDOM(html, { url }).window;
  // Serialize the absolute URLs resolved by the DOM, not the original attributes.
  for (const link of document.links) link.setAttribute("href", link.href);
  for (const image of document.images) if (image.src) image.setAttribute("src", image.src);

  const { content } = markdown.convert(document.body.innerHTML, {
    preprocessing: { enabled: true, preset: markdown.PreprocessingPreset.Aggressive },
    stripTags: ["svg"],
    compactTables: true,
    preserveTags: ["sub", "sup"],
  });
  if (!content) throw new Error("No Markdown content found.");

  const title = JSON.stringify(document.title);
  return `---\ntitle: ${title}\n---\n\n${content}`;
}
