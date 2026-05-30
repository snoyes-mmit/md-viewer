'use strict';

/*
 * Markdown Viewer — Electron main process.
 *
 * Responsibilities:
 *   - Create the application window and load the (adapted) renderer.
 *   - Provide native Open / Save dialogs and read/write files on disk.
 *   - Build the application menu (File / Edit / View) with accelerators.
 *   - Confirm unsaved changes before the window closes.
 *
 * All file access happens here in the main process. The renderer talks to it
 * only through the small, explicit API exposed in preload.js.
 */

const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron');
const fs = require('fs/promises');
const path = require('path');

let mainWindow = null;
let allowClose = false; // flipped to true once the renderer has confirmed the quit

// File-type filters shared by the Open and Save dialogs.
const MD_FILTERS = [
  { name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mkdn', 'mdwn', 'text', 'txt'] },
  { name: 'All Files', extensions: ['*'] }
];

function send(channel) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 480,
    minHeight: 400,
    backgroundColor: '#f5f0e8', // matches the app's light "paper" background to avoid a white flash
    title: 'Markdown Viewer',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, // renderer and preload run in isolated worlds (recommended)
      nodeIntegration: false, // the renderer has no direct Node access
      sandbox: true,          // preload only needs ipcRenderer + contextBridge, so keep the sandbox on
      spellcheck: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Avoid a flash of unstyled/blank content: reveal once the page is ready.
  mainWindow.once('ready-to-show', () => mainWindow.show());

  // Open any external links (e.g. links inside a rendered document) in the
  // user's default browser rather than inside the app window.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });

  // Intercept the close so the renderer can warn about unsaved changes.
  mainWindow.on('close', (e) => {
    if (allowClose) return;
    e.preventDefault();
    send('app-before-quit');
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

/* ----------------------------- IPC handlers ----------------------------- */

// Open dialog -> read the chosen file -> hand its name + text back to the renderer.
ipcMain.handle('open-file-dialog', async () => {
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Open Markdown File',
    properties: ['openFile'],
    filters: MD_FILTERS
  });
  if (res.canceled || !res.filePaths.length) return { canceled: true };
  const filePath = res.filePaths[0];
  try {
    const text = await fs.readFile(filePath, 'utf8');
    return { canceled: false, path: filePath, name: path.basename(filePath), text };
  } catch (err) {
    return { canceled: false, error: String((err && err.message) || err) };
  }
});

// Save-As dialog -> write the content -> return the chosen path/name.
ipcMain.handle('save-file-dialog', async (_e, { suggestedName, content }) => {
  const res = await dialog.showSaveDialog(mainWindow, {
    title: 'Save Markdown File',
    defaultPath: suggestedName || 'document.md',
    filters: MD_FILTERS
  });
  if (res.canceled || !res.filePath) return { canceled: true };
  try {
    await fs.writeFile(res.filePath, content, 'utf8');
    return { canceled: false, path: res.filePath, name: path.basename(res.filePath) };
  } catch (err) {
    return { canceled: false, error: String((err && err.message) || err) };
  }
});

// Direct write to a known path (used for "Save" after the location is established).
ipcMain.handle('write-file', async (_e, { path: filePath, content }) => {
  try {
    await fs.writeFile(filePath, content, 'utf8');
    return { ok: true };
  } catch (err) {
    return { ok: false, error: String((err && err.message) || err) };
  }
});

// The renderer has finished its unsaved-changes check and approves the quit.
ipcMain.on('confirm-quit', () => {
  allowClose = true;
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
});

/* ------------------------------- Menu ----------------------------------- */

function buildMenu() {
  const isMac = process.platform === 'darwin';

  const template = [
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: 'File',
      submenu: [
        { label: 'Open\u2026', accelerator: 'CmdOrCtrl+O', click: () => send('menu-open') },
        { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => send('menu-save') },
        { type: 'separator' },
        {
          label: isMac ? 'Quit Markdown Viewer' : 'Quit',
          accelerator: isMac ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => { if (mainWindow) mainWindow.close(); } // goes through the close-confirm flow
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { label: 'Toggle Theme', accelerator: 'CmdOrCtrl+D', click: () => send('menu-toggle-theme') },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

/* --------------------------- App lifecycle ------------------------------ */

app.whenReady().then(() => {
  buildMenu();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
