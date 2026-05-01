import type { ElectronApi } from '../preload/electronApi';

declare global {
  interface Window {
    electronAPI: ElectronApi;
  }
}

export {};
