const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('NYNativeBridge', {
  loadData: () => ipcRenderer.sendSync('ny-load-data'),
  saveData: (jsonStr) => ipcRenderer.send('ny-save-data', jsonStr),
  checkUpdateNow: () => ipcRenderer.invoke('ny-check-update')
});
