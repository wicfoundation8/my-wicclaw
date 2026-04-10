import { app, BrowserWindow, Menu, Tray, nativeImage, ipcMain, screen } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null
let alwaysOnTopEnabled = true

function createWindow(): void {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  const WIN_W = 300
  const WIN_H = 480

  mainWindow = new BrowserWindow({
    width: WIN_W,
    height: WIN_H,
    x: screenWidth - WIN_W - 20,
    y: screenHeight - WIN_H - 20,
    transparent: true,
    frame: false,
    alwaysOnTop: alwaysOnTopEnabled,
    hasShadow: false,
    skipTaskbar: false,
    resizable: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  // Allow dragging via the title bar area (handled in renderer with -webkit-app-region)
  mainWindow.setIgnoreMouseEvents(false)

  // Right-click context menu
  mainWindow.webContents.on('context-menu', () => {
    const contextMenu = Menu.buildFromTemplate([
      {
        label: alwaysOnTopEnabled ? 'Disable Always on Top' : 'Enable Always on Top',
        click: () => {
          alwaysOnTopEnabled = !alwaysOnTopEnabled
          mainWindow?.setAlwaysOnTop(alwaysOnTopEnabled)
        }
      },
      {
        label: 'Minimize',
        click: () => mainWindow?.minimize()
      },
      { type: 'separator' },
      {
        label: 'Quit MY WICCLAW',
        click: () => {
          app.quit()
        }
      }
    ])
    contextMenu.popup({ window: mainWindow! })
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createTray(): void {
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)
  tray.setToolTip('MY WICCLAW — WicChain AI Avatar')

  const trayMenu = Menu.buildFromTemplate([
    {
      label: 'Show MY WICCLAW',
      click: () => mainWindow?.show()
    },
    {
      label: 'Quit',
      click: () => app.quit()
    }
  ])
  tray.setContextMenu(trayMenu)
  tray.on('click', () => mainWindow?.show())
}

app.whenReady().then(() => {
  createWindow()
  // Tray is optional — only create if icon asset exists
  try {
    createTray()
  } catch {
    // No icon asset yet; tray skipped
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC: avatar state from external sources (future use)
ipcMain.on('set-avatar-state', (_event, state: string) => {
  mainWindow?.webContents.send('avatar-state', state)
})
