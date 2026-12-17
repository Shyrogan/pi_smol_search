# pi-readability

![pi-readability — The web, in Markdown. Pixel-art sunset over a mountain lake.](assets/banner.png)

Give [Pi](https://pi.dev/) a URL and get back Markdown. Give it a function name, too, and skip straight to the relevant lines. Think `grep -Fi -C 5` for documentation pages.

## Try it

From the repo root:

```sh
npm ci
pi -e ./src/index.ts
```

Then ask Pi:

> Use `web_read` to find `Path.read_text` in https://docs.python.org/3/library/pathlib.html. Show me how to read a UTF-8 file in one line.

Pi can look up just that method, even if it’s thousands of lines into the page. The trick: **`web_read` searches before it truncates.**

## Two tools, one model

| Tool | What it does | Availability |
| --- | --- | --- |
| [`web_read`](src/tools/web-read.ts) | Fetches a public HTML page locally and converts it to Markdown | All providers, including via Codemode |
| [`web_search`](src/providers/openai.ts) | Finds sources on the live web | Supported Codex and OpenAI Responses models |

Your active model chooses queries, follows links, and writes the answer. There’s no separate research agent.

OpenAI runs `web_search` using your existing credentials. API search charges may apply. The model can request a search directly, but Codemode can’t call it as a function. Other providers keep their existing search capabilities.

## Read a page from Codemode

```js
const url = "https://docs.python.org/3/library/pathlib.html";
return await tools.web_read({ url, pattern: "Path.read_text" });
```

`pattern` is a case-insensitive **literal**. The dot in `Path.read_text` matches a dot. Each match includes five lines on either side, and overlapping excerpts are merged.

Omit `pattern` to read from the top. You get a single Markdown string with the page title in YAML frontmatter and absolute links:

```js
return await tools.web_read({ url: "https://example.com/" });
```

```markdown
---
title: "Example Domain"
---

This domain is for use in documentation examples without needing permission. This is not a service; avoid relying on it for testing and monitoring purposes.
```

## Limits and gotchas

- **`[Page truncated]`?** Output stops at 2,000 lines or 50 KiB, whichever comes first. Retry with a heading or symbol as `pattern` to search the full Markdown body.
- **Missing content?** The [reader](src/read-page.ts) uses JSDOM to resolve links and Kreuzberg to strip boilerplate and convert HTML. It skips inline SVGs and doesn’t run page scripts. Use a browser for JavaScript-rendered pages.
- **Fetch failed?** `web_read` accepts public HTTP(S) URLs serving `text/html`. Downloads are capped at 5 MiB and 15 seconds.

## Nix

The default flake package bundles the extension and its runtime dependencies. With `pi-readability` as a flake input, Home Manager can install it without touching Pi’s settings:

```nix
home.file.".pi/agent/extensions/pi-readability".source =
  inputs.pi-readability.packages.${pkgs.stdenv.hostPlatform.system}.default;
```

## Development

Run `nix develop` for Node.js 24 and npm, or `direnv allow` with nix-direnv. Then run `npm install` to install dependencies, including the Pi and TypeBox peer packages.

Use `nix fmt` to format Nix files and `nix flake check` to check formatting.
