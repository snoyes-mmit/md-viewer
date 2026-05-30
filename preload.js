'use strict';

/*
 * Preload script — the only bridge between the (isolated) renderer and the
 * main process. It exposes a small, explicit API on window.desktopBridge.
 * The renderer cannot reach Node or the filesystem directly; it can only call
 * these named functions, each of which round-trips to a handler in main.js.
 */

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopBridge', {
  isDesktop: true,

  // File operations (resolve to plain objects defined in main.js).
  openFile: () => ipcRenderer.invoke('open-file-dialog'),
  saveFileAs: (suggestedName, content) =>
    ipcRenderer.invoke('save-file-dialog', { suggestedName, content }),
  writeFile: (filePath, content) =>
    ipcRenderer.invoke('write-file', { path: filePath, content }),

  // Quit handshake: the renderer confirms, then main closes the window.
  confirmQuit: () => ipcRenderer.send('confirm-quit'),

  // Menu / lifecycle events pushed from main -> renderer.
  onMenuOpen: (cb) => ipcRenderer.on('menu-open', () => cb()),
  onMenuSave: (cb) => ipcRenderer.on('menu-save', () => cb()),
  onMenuToggleTheme: (cb) => ipcRenderer.on('menu-toggle-theme', () => cb()),
  onBeforeQuit: (cb) => ipcRenderer.on('app-before-quit', () => cb())
});
