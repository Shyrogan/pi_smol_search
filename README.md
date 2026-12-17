# pi-readability

A [Pi](https://pi.dev/) extension for provider-native web search and local
page reading. The active model chooses queries, follows sources, and
synthesizes answers. The extension doesn't run a separate research agent.

## Usage

Run `npm ci` in the checkout, then start Pi with `pi -e ./src/index.ts`.

### web_search — OpenAI

The [OpenAI integration](src/providers/openai.ts) enables live search for
Codex and OpenAI Responses models that support it. OpenAI executes the
search using your existing credentials. API search charges may apply.
The model can use it directly, but Codemode cannot call it as a function.
Other providers keep their existing search capabilities.

### web_read — all providers

Use this local tool when you need the actual Markdown for a known URL,
including from Codemode via `tools.web_read({ url })`.

`web_read` takes one public HTTP or HTTPS URL and returns a single
Markdown string with the page title in YAML frontmatter, followed by
the main content with absolute links.

```json
{ "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP" }
```

For targeted lookups, pass a case-insensitive literal `pattern`. The tool
searches the Markdown body **before truncation** and returns matching lines
with five lines on either side. Overlapping excerpts are merged.

```json
{ "url": "https://docs.python.org/3/library/pathlib.html", "pattern": "Path.move_into" }
```

Example output without a pattern:

```markdown
---
title: "HTTP: Hypertext Transfer Protocol"
---

HTTP is a protocol for fetching resources such as HTML documents.
```

JSDOM resolves relative URLs without running page scripts. Kreuzberg
filters boilerplate and converts the page body to Markdown. Inline SVGs
are omitted to avoid embedding large data URLs.
Downloads are limited to 5 MiB and 15 seconds. Output is truncated at
Pi's default limit (2,000 lines or 50 KiB).

## Nix

The default flake package is a Pi extension directory with its runtime
dependencies. With this flake as a `pi-readability` input, Home Manager
can install it without managing Pi's settings:

```nix
home.file.".pi/agent/extensions/pi-readability".source =
  inputs.pi-readability.packages.${pkgs.stdenv.hostPlatform.system}.default;
```

## Development

Run `nix develop` for Node.js 24 and npm, or use `direnv allow` if you
have nix-direnv configured. Run `npm install` to install the Pi and TypeBox
packages locally for development.

Use `nix fmt` to format Nix files and `nix flake check` to check formatting.
