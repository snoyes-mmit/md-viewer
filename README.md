# Markdown Viewer

A lightweight, single-file Markdown viewer. Drag a `.md` file onto the page and
read it, rendered with comfortable typography. No installation, no build step,
no dependencies, and it works offline.

The entire application — markup, styles, parser, and logic — lives in one
self-contained `md-viewer.html` file.

---

## Features

- **Drag and drop** a Markdown file anywhere on the page, or click to browse.
- **Swap files at any time** by dropping a new one — no need to reload.
- **Self-contained and offline.** A single HTML file with zero dependencies.
  Web fonts load from a CDN when you are online and fall back to clean system
  fonts when you are not.
- **Light and dark themes** that follow your operating system preference, with a
  manual toggle for the current session.
- **Reading stats** — word count and estimated reading time in the header.
- **Print friendly.** `Ctrl` / `Cmd` + `P` produces a clean PDF of the rendered
  document (interface chrome is hidden automatically).
- **Accessible.** Semantic HTML, visible focus outlines, ARIA labelling, a
  keyboard-operable drop zone, and `prefers-reduced-motion` support.
- **Safe by default.** Embedded HTML is shown literally rather than executed, and
  dangerous URL schemes are neutralized (see [Security and privacy](#security-and-privacy)).

---

## Getting started

1. Save `md-viewer.html` anywhere on your machine.
2. Open it in a modern browser (double-click, or right-click and choose your
   browser).
3. Drag a `.md` file onto the page, or click the drop zone to pick one.

That is the whole setup. Nothing is uploaded, installed, or sent anywhere.

> **Tip:** To swap documents, just drag another file onto the window at any
> time. The view updates in place and scrolls back to the top.

---

## Interface

| Control | Location | What it does |
|---------|----------|--------------|
| Drop zone | Center (empty state) | Click to browse, or drag a file onto it |
| File name and stats | Top-left bar | Shows the current file plus word count and reading time |
| **Open file** | Top-right bar | Opens the file picker to load a different document |
| Theme toggle | Top-right bar | Switches between light and dark for the session |

---

## Supported Markdown

The built-in parser covers the common Markdown and GitHub-Flavored Markdown
(GFM) constructs you are most likely to use:

- **Headings** — `#` through `######` (ATX style).
- **Emphasis** — `**bold**`, `*italic*`, `***bold italic***`, and `~~strikethrough~~`.
  Underscores (`_italic_`, `__bold__`) work too, with word-boundary handling so
  `snake_case_names` are left alone.
- **Inline code** — `` `like this` ``.
- **Fenced code blocks** — with an optional language label shown in the corner.
- **Links and images** — `[text](url "optional title")` and
  `![alt](url "optional title")`.
- **Blockquotes** — `>`, including nesting and other blocks inside them.
- **Lists** — unordered (`-`, `*`, `+`) and ordered (`1.`, `1)`), with arbitrary
  nesting by indentation.
- **Task lists** — `- [ ]` and `- [x]`, rendered as checkboxes.
- **Tables** — GFM tables with per-column alignment (`:---`, `:--:`, `---:`).
- **Horizontal rules** — `---`, `***`, or `___`.
- **Line breaks** — two trailing spaces force a hard break; single newlines
  inside a paragraph collapse to a space.

Fenced code and tables look like this in source form:

~~~
```js
const greeting = "hello";
```

| Item  | Qty | Price |
|:------|:---:|------:|
| Apple |  3  |  1.20 |
~~~

---

## Not supported (by design or scope)

To keep the file small and predictable, a few things are intentionally left out:

- **Rendering of raw or embedded HTML.** Any HTML in a document is displayed as
  literal text, not executed. This is a deliberate safety choice; see
  [Customization](#customization) if you need to change it.
- **Syntax highlighting.** Code blocks show a language label but are not
  token-colored.
- **Bare-URL autolinking.** Only explicit `[text](url)` links become clickable.
- **Indented (four-space) code blocks** — use fenced blocks instead.
- **Setext headings** (`===` / `---` underlines) — a line of dashes is treated
  as a horizontal rule.
- **YAML front matter, footnotes, definition lists, math/LaTeX, and admonition
  or callout blocks.**
- **Code blocks nested inside list items** may not render as expected.

If any of these would be useful, they can be added — see the notes below.

---

## Security and privacy

- **Everything is local.** Files are read in the browser with the `FileReader`
  API. Nothing is uploaded, and there is no analytics or telemetry of any kind.
- **HTML is escaped.** Source text is HTML-escaped before parsing, so a `.md`
  file cannot inject or run markup or scripts in the viewer.
- **URL screening.** `javascript:`, `vbscript:`, and `data:text/html` URLs in
  links and images are replaced with a harmless `#`.

These defaults make the viewer safe to use with documents from varied or
untrusted sources.

---

## Browser support

Designed for current, evergreen browsers (recent Chrome, Edge, Firefox, and
Safari). The styling uses modern CSS — `color-mix()`, `:has()`, and
`backdrop-filter` — which degrade gracefully on older engines: visual polish may
be reduced, but the layout and rendering remain usable.

Because local files open under the `file://` protocol, **relative image paths**
in a document only resolve if the referenced images sit alongside the file.
Absolute URLs (e.g. `https://...`) always work.

---

## Customization

The most common adjustments are quick edits inside `md-viewer.html`.

- **Colors and fonts.** Edit the CSS custom properties near the top of the
  `<style>` block. `--accent` controls the highlight color; `--font-display`,
  `--font-body`, and `--font-mono` set the typefaces; `--measure` controls the
  reading column width.
- **Swap the fonts entirely.** Replace the Google Fonts `<link>` in the
  `<head>` and update the matching `--font-*` variables. The fallback stacks
  keep things readable if you remove the link altogether.
- **Reading speed.** The estimate assumes ~225 words per minute. Change the
  divisor in the `readingStats` function to adjust.
- **Render raw HTML instead of escaping it.** This is possible but changes the
  security posture: a document could then run embedded scripts. Only do this for
  fully trusted files, and verify the change with your team before using it in a
  regulated or shared context.

---

## How it is built

`md-viewer.html` is a single file with three parts: the page markup and CSS, a
small hand-written Markdown-to-HTML parser, and the drag-and-drop application
logic. The parser is pure (string in, string out) and was validated against a
suite of test cases covering escaping, nested lists and blockquotes, table
alignment, fenced code, task lists, and URL-scheme handling.

### Project files

~~~
md-viewer.html   # the entire application — open this in a browser
README.md        # this file
~~~

---

## License

This tool is yours to use and modify. Drop in your organization's standard
license here if you plan to share or distribute it.