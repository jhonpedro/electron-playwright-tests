import path from 'node:path';
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';

import type { FullConfig } from '@playwright/test';

const projectRoot = path.resolve(__dirname, '../../..');

const runNpmScript = (script: string): Promise<void> =>
  new Promise((resolve, reject) => {
    const child = spawn('npm', ['run', script], {
      cwd: projectRoot,
      stdio: 'inherit',
      shell: false,
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      reject(new Error(`npm run ${script} exited with code ${code}`));
    });
  });

const buildArtifactsExist = (): boolean =>
  existsSync(path.join(projectRoot, 'dist/main/index.js')) &&
  existsSync(path.join(projectRoot, 'dist/preload/preload.js')) &&
  existsSync(path.join(projectRoot, 'dist/renderer/index.html'));

const globalSetup = async (_config: FullConfig): Promise<void> => {
  process.env.TZ = 'UTC';

  if (process.env.SKIP_BUILD === 'true' && buildArtifactsExist()) {
    console.log('[globalSetup] reusing existing build (SKIP_BUILD=true)');
    return;
  }

  console.log('[globalSetup] building electron bundles…');
  await runNpmScript('build:main');
  await runNpmScript('build:preload');
  await runNpmScript('build:renderer');
};

export default globalSetup;
