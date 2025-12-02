const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
    onVideoDetected: (callback) => ipcRenderer.on('video-detected', (_event, value) => callback(value)),
    castVideo: () => ipcRenderer.send('cast-video')
})
