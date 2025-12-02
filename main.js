const { app, BrowserWindow } = require('electron')
const path = require('path')

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      webviewTag: true
    }
  })

  win.loadFile('index.html')
}

app.whenReady().then(() => {
  createWindow()

  const { session } = require('electron')
  let currentVideoUrl = null

  const filter = {
    urls: ['<all_urls>']
  }

  session.defaultSession.webRequest.onHeadersReceived(filter, (details, callback) => {
    const responseHeaders = details.responseHeaders
    let contentType = ''

    if (responseHeaders) {
      // Headers can be arrays, and keys are case-insensitive in Electron but usually normalized
      const contentTypeKey = Object.keys(responseHeaders).find(key => key.toLowerCase() === 'content-type')
      if (contentTypeKey) {
        contentType = responseHeaders[contentTypeKey][0]
      }
    }

    const isVideo = contentType.startsWith('video/') ||
      contentType === 'application/vnd.apple.mpegurl' ||
      contentType === 'application/x-mpegURL'

    if (isVideo && !details.url.startsWith('blob:')) {
      currentVideoUrl = details.url
      console.log('Video detected:', currentVideoUrl, 'Type:', contentType)

      const wins = BrowserWindow.getAllWindows()
      if (wins.length > 0) {
        wins[0].webContents.send('video-detected', currentVideoUrl)
      }
    }

    callback({ cancel: false, responseHeaders: details.responseHeaders })
  })

  const ChromecastAPI = require('chromecast-api')
  const { ipcMain } = require('electron')

  ipcMain.on('cast-video', () => {
    if (!currentVideoUrl) {
      console.log('No video URL to cast')
      return
    }

    console.log('Scanning for Chromecasts...')
    const client = new ChromecastAPI()

    client.on('device', function (device) {
      console.log('Device found:', device.friendlyName)

      device.play(currentVideoUrl, function (err) {
        if (!err) {
          console.log('Playing on device:', device.friendlyName)
        } else {
          console.error('Error playing on device:', err)
        }
      })

      // Stop searching after finding one device for now
      // client.destroy() // Optional: keep searching or stop
    })
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
