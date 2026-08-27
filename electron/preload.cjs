const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('researchBridge', { runProvider: (input) => ipcRenderer.invoke('provider:run', input) })
