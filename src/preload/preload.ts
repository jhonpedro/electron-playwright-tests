import { contextBridge } from 'electron';

import { electronApi } from './electronApi';

contextBridge.exposeInMainWorld('electronAPI', electronApi);
