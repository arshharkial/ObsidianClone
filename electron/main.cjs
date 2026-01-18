const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

function createWindow() {
    const mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        backgroundColor: '#1e1e1e', // Dark theme background
        webPreferences: {
            preload: path.join(__dirname, 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
        titleBarStyle: 'hiddenInset', // Mac-style application
    });

    // In development, load from Vite dev server
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

// File System Operations
const fs = require('fs/promises');
const { dialog } = require('electron');

async function handleFileOpen() {
    const { canceled, filePaths } = await dialog.showOpenDialog({
        properties: ['openDirectory'],
    });
    if (!canceled) {
        return filePaths[0];
    }
}

async function handleReadDirectory(event, dirPath) {
    try {
        const entries = await fs.readdir(dirPath, { withFileTypes: true });
        // Simple recursive read or just flat for now? 
        // Let's do flat first, but send type info so frontend can recurse if needed or we expand here.
        // For a real clone, we probably want a recursive tree.
        // Let's implement a simple recursive tree function.

        const getFiles = async (dir) => {
            const dirents = await fs.readdir(dir, { withFileTypes: true });
            const files = await Promise.all(dirents.map((dirent) => {
                const res = path.resolve(dir, dirent.name);
                return dirent.isDirectory() ? getFiles(res).then(children => ({
                    name: dirent.name,
                    path: res,
                    type: 'directory',
                    children
                })) : {
                    name: dirent.name,
                    path: res,
                    type: 'file'
                };
            }));
            return files.flat();
        };

        return await getFiles(dirPath);

    } catch (error) {
        console.error('Failed to read directory:', error);
        return [];
    }
}

async function handleReadFile(event, filePath) {
    return await fs.readFile(filePath, 'utf-8');
}

async function handleWriteFile(event, filePath, content) {
    await fs.writeFile(filePath, content, 'utf-8');
}

async function handleCreateDirectory(event, dirPath) {
    await fs.mkdir(dirPath, { recursive: true });
}


app.whenReady().then(() => {
    ipcMain.handle('dialog:openDirectory', handleFileOpen);
    ipcMain.handle('fs:readDirectory', handleReadDirectory);
    ipcMain.handle('fs:readFile', handleReadFile);
    ipcMain.handle('fs:writeFile', handleWriteFile);
    ipcMain.handle('fs:createDirectory', handleCreateDirectory);

    createWindow();

    app.on('activate', function () {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', function () {
    if (process.platform !== 'darwin') app.quit();
});
