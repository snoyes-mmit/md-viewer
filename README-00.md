# Markdown Viewer — Desktop (.exe) build

This project wraps the single-file Markdown Viewer in [Electron](https://www.electronjs.org/)
and packages it as a Windows desktop application. All original functionality is
preserved: drag-and-drop **upload**, **edit**/preview toggle, and **save**. In the
desktop build these now use native Windows dialogs and write directly to disk.

---

## What you need

- A computer with **[Node.js](https://nodejs.org/) 18 or newer** (includes `npm`).
  Building the Windows `.exe` is simplest **on a Windows machine**.
- That's it — `npm install` pulls Electron and the packager.

> The `.exe` is a compiled binary, so it has to be produced by the packaging
> step below; it can't be shipped pre-built from a text-only environment.

---

## Build the `.exe` (two steps)

Open a terminal **in this folder** and run:

```bash
npm install        # downloads Electron + electron-builder (first time only)
npm run dist       # builds the Windows app into the dist/ folder
```

When it finishes, look in **`dist/`**. You'll get two ways to run the app — use
whichever suits you:

| File | What it is |
|------|------------|
| `MarkdownViewer-Setup-1.0.0.exe` | **Installer.** Double-click to install; adds Start-menu and desktop shortcuts; can be uninstalled from *Apps & features*. Best for most users. |
| `MarkdownViewer-Portable-1.0.0.exe` | **Portable.** A single self-contained `.exe`. No install — copy it anywhere (or a USB stick) and double-click to run. |

To build just one of them:

```bash
npm run dist:installer    # installer only
npm run dist:portable     # portable .exe only
```

## Try it before packaging

To run the app from source (no build, useful for a quick look or tweaks):

```bash
npm install
npm start
```

---

## How upload / edit / save behave in the desktop app

- **Upload / Open** — drag a `.md` file onto the window, or use **File → Open**
  (`Ctrl+O`) / the **Open** button for a native file picker.
- **Edit** — the **Edit / Preview** toggle works exactly as before.
- **Save** (`Ctrl+S`, the **Save** button, or **File → Save**) — the first save
  prompts for a location with a native *Save As* dialog. After that, saving
  writes straight back to the same file (no repeated prompts), mirroring the
  original app. Opening a file remembers its location, so an edit-then-save
  goes back to the original file.
- **Unsaved-changes warning** — closing the window with unsaved edits asks for
  confirmation first.
- **Theme** — **View → Toggle Theme** (`Ctrl+D`) or the header button.

---

## Customizing

These are safe to edit in `package.json` under `"build"`:

- `productName` — the app/window name and shortcut label.
- `appId` — reverse-DNS identifier (`com.mmitnetwork.markdownviewer`).
- `author` / `copyright` — shown in file properties.
- Replace `build/icon.ico` with your own icon (256×256 recommended) to rebrand.

---

## Notes worth flagging

- **Offline by design.** The app runs fully offline. The only outbound request
  is for web fonts from Google's CDN; when that's unavailable the bundled font
  fallbacks are used, so nothing breaks. For a fully air-gapped build, remove
  the three `<link rel="...fonts.googleapis...">` tags near the top of
  `renderer/index.html` (the system-font fallbacks remain).
- **Code signing.** This build is unsigned, so Windows SmartScreen may show an
  "unknown publisher" prompt on first run, and some managed environments block
  unsigned executables. If you plan to distribute this beyond your own machine,
  please confirm code-signing requirements with your IT/security team — they can
  advise on a certificate and signing process appropriate for your organization.
- **Cross-building.** electron-builder *can* produce Windows targets from macOS
  or Linux, but that needs extra setup (Wine/Docker). Building on Windows avoids
  all of that.

---

## Project layout

```
markdown-viewer-desktop/
├── package.json        # app metadata + electron-builder Windows config
├── main.js             # Electron main process (window, dialogs, file I/O, menu)
├── preload.js          # secure bridge exposing window.desktopBridge to the page
├── renderer/
│   └── index.html      # the Markdown Viewer (adapted for native open/save)
└── build/
    ├── icon.ico        # Windows app icon
    └── icon.png        # icon source (non-Windows targets)
```

The changes to `renderer/index.html` are small and clearly commented — every
desktop-only branch is guarded by `if (window.desktopBridge)`, so the file still
works unchanged when opened directly in a browser.
