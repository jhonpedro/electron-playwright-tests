import { app, BrowserWindow } from 'electron';

import { closeDatabase, openDatabase } from './db/database';
import { createTodo, purgeAll } from './db/todoRepository';
import { connectHandlers } from './connectHandlers';
import { createWindow, resolveAssetPaths } from './createWindow';
import { parseOptions, toTestInitialisation } from './options';

const cliOptions = parseOptions(process.argv);

if (cliOptions.userDataPath !== null) {
  app.setPath('userData', cliOptions.userDataPath);
}

const headless = process.env.HEADLESS === 'true';

let mainWindow: BrowserWindow | null = null;
const getMainWindow = (): BrowserWindow | null => mainWindow;

connectHandlers({
  testInitialisation: toTestInitialisation(cliOptions),
  getMainWindow,
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  closeDatabase();
});

void app.whenReady().then(async () => {
  const userDataPath = app.getPath('userData');
  openDatabase(userDataPath);

  if (cliOptions.purgeDatabase) {
    purgeAll();
  }

  for (const seed of cliOptions.seedTodos) {
    createTodo(seed);
  }

  const { preloadPath, rendererHtmlPath } = resolveAssetPaths(__dirname);

  mainWindow = await createWindow({
    preloadPath,
    rendererUrl: cliOptions.rendererUrl,
    rendererHtmlPath,
    startPage: cliOptions.startPage,
    headless,
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
});
