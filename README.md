# pi-readability

A [Pi](https://pi.dev/) extension in development for reading public web pages
as Markdown with [Kreuzberg](https://github.com/kreuzberg-dev/html-to-markdown).

## Usage

Run `npm ci` in the checkout, then start Pi with `pi -e ./src/index.ts`.

### OpenAI Codex

Codex searches the web and opens URLs through OpenAI's native `web_search`
using your existing login. This replaces local extraction: `web_read` is
not exposed to Codex, and native search isn't callable from Codemode.

### Other providers

`web_read` takes one public HTTP or HTTPS URL and returns a single
Markdown string with the page title in YAML frontmatter, followed by
the main content with absolute links.

```json
{ "url": "https://developer.mozilla.org/en-US/docs/Web/HTTP" }
```

Example output:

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

## Development

Run `nix develop` for Node.js 24 and npm, or use `direnv allow` if you
have nix-direnv configured. Run `npm install` to install the Pi and TypeBox
packages locally for development.

Use `nix fmt` to format Nix files and `nix flake check` to check formatting.
