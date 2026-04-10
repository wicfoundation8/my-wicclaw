import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Expose electron APIs to renderer
contextBridge.exposeInMainWorld('electron', electronAPI)

// Expose avatar state channel from main process
contextBridge.exposeInMainWorld('wicclaw', {
  onAvatarState: (callback: (state: string) => void) => {
    ipcRenderer.on('avatar-state', (_event, state) => callback(state))
  }
})
