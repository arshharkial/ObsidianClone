import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import './App.css';

function App() {
  const [currentPath, setCurrentPath] = useState(null); // Path of currently open file
  const [vaultPath, setVaultPath] = useState(null); // Root folder
  const [files, setFiles] = useState([]); // File tree

  useEffect(() => {
    // Initial setup or checking if we have a stored vault path
    // For now, we'll let user select one.
  }, []);

  const handleOpenVault = async () => {
    const path = await window.electronAPI.selectDirectory();
    if (path) {
      setVaultPath(path);
      refreshFiles(path);
    }
  };

  const refreshFiles = async (path) => {
    const fileList = await window.electronAPI.readDirectory(path);
    setFiles(fileList);
  };

  const handleFileSelect = (file) => {
    if (file.type === 'file') {
      setCurrentPath(file.path);
    }
  };

  const handleNavigate = (linkTarget) => {
    // Simple recursive search through files
    const findFile = (items) => {
      for (const item of items) {
        // Check exact match or match with .md extension
        // Assuming linkTarget doesn't include .md usually
        if (item.type === 'file' && (item.name === linkTarget || item.name === `${linkTarget}.md`)) {
          return item;
        }
        if (item.type === 'directory' && item.children) {
          const found = findFile(item.children);
          if (found) return found;
        }
      }
      return null;
    };

    const targetFile = findFile(files);
    if (targetFile) {
      setCurrentPath(targetFile.path);
    } else {
      // Optional: Suggest creation or create it immediately.
      // For now, just log or show a polite alert?
      console.log(`File not found: ${linkTarget}`);
      // TODO: Implement file creation logic here
      // e.g. window.electronAPI.writeFile(path.join(vaultPath, linkTarget + '.md'), '')
    }
  };

  return (
    <div className="app-container">
      {vaultPath ? (
        <>
          <Sidebar
            files={files}
            onFileSelect={handleFileSelect}
            vaultPath={vaultPath}
            currentPath={currentPath}
          />
          <main className="main-content">
            {currentPath ? (
              <Editor filePath={currentPath} onNavigate={handleNavigate} />
            ) : (
              <div className="empty-state">
                <p>No file open</p>
              </div>
            )}
          </main>
        </>
      ) : (
        <div className="welcome-screen">
          <h1>Welcome to Obsidian Clone</h1>
          <button onClick={handleOpenVault}>Open Vault</button>
        </div>
      )}
    </div>
  );
}

export default App;
