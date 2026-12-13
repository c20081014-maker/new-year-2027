const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const https = require('https');

const REMOTE_URL = 'https://new-year.bluehour1675.workers.dev/';
const DATA_FILE = path.join(app.getPath('userData'), 'ny2027_local_store.json');
const CACHE_HTML = path.join(app.getPath('userData'), 'ny2027_cached_app.html');
const BUNDLED_HTML = path.join(__dirname, 'index.html');

let mainWin = null;

function sha256(str) {
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

function fetchRemoteHtml() {
  return new Promise((resolve, reject) => {
    const req = https.get(REMOTE_URL + '?t=' + Date.now(), { timeout: 8000 }, (res) => {
      if (res.statusCode !== 200) return reject(new Error('HTTP ' + res.statusCode));
      let raw = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { raw += chunk; });
      res.on('end', () => {
        if (raw.includes('<!DOCTYPE html>') && raw.includes('grid-stage')) resolve(raw);
        else reject(new Error('Invalid HTML'));
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('Timeout')); });
  });
}

async function checkAndUpdateHtml(reloadIfChanged = false) {
  try {
    const remoteHtml = await fetchRemoteHtml();
    const curPath = fs.existsSync(CACHE_HTML) ? CACHE_HTML : BUNDLED_HTML;
    const curHtml = fs.readFileSync(curPath, 'utf8');
    if (sha256(remoteHtml) !== sha256(curHtml)) {
      fs.writeFileSync(CACHE_HTML, remoteHtml, 'utf8');
      if (reloadIfChanged && mainWin && !mainWin.isDestroyed()) {
        mainWin.loadFile(CACHE_HTML);
      }
      return true;
    }
  } catch (_) {}
  return false;
}

ipcMain.on('ny-load-data', (event) => {
  try {
    event.returnValue = fs.existsSync(DATA_FILE) ? fs.readFileSync(DATA_FILE, 'utf8') : null;
  } catch (_) {
    event.returnValue = null;
  }
});

ipcMain.on('ny-save-data', (_event, jsonStr) => {
  try {
    if (typeof jsonStr === 'string' && jsonStr.length > 2) {
      fs.writeFileSync(DATA_FILE, jsonStr, 'utf8');
    }
  } catch (_) {}
});

ipcMain.handle('ny-check-update', () => checkAndUpdateHtml(true));

app.whenReady().then(async () => {
  mainWin = new BrowserWindow({
    width: 1280,
    height: 760,
    backgroundColor: '#121212',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  await checkAndUpdateHtml(false);
  const entry = fs.existsSync(CACHE_HTML) ? CACHE_HTML : BUNDLED_HTML;
  mainWin.loadFile(entry);

  // 每 60 秒自动后台检查云端新版本并更新本地缓存
  setInterval(() => { checkAndUpdateHtml(true); }, 60000);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
