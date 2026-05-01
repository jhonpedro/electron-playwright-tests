import path from 'node:path';
import { BrowserWindow } from 'electron';

interface CreateWindowOptions {
  preloadPath: string;
  rendererUrl: string | null;
  rendererHtmlPath: string;
  startPage: string;
  headless: boolean;
}

export const createWindow = async (opts: CreateWindowOptions): Promise<BrowserWindow> => {
  const window = new BrowserWindow({
    width: 1100,
    height: 800,
    show: !opts.headless,
    webPreferences: {
      preload: opts.preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  if (opts.rendererUrl !== null) {
    const url = new URL(opts.startPage, opts.rendererUrl).toString();
    await window.loadURL(url);
  } else {
    await window.loadFile(opts.rendererHtmlPath, {
      hash: opts.startPage === '/' ? undefined : opts.startPage,
    });
  }

  if (process.env.OPEN_DEVTOOLS === 'true') {
    window.webContents.openDevTools({ mode: 'detach' });
  }

  return window;
};

export const PRELOAD_FILENAME = 'preload.js';
export const RENDERER_HTML_FILENAME = 'index.html';

export const resolveAssetPaths = (appPath: string) => ({
  preloadPath: path.join(appPath, '..', 'preload', PRELOAD_FILENAME),
  rendererHtmlPath: path.join(appPath, '..', 'renderer', RENDERER_HTML_FILENAME),
});
