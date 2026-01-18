import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import TabBar from './components/TabBar';
import './App.css';

function App() {
  const [tabs, setTabs] = useState([]); // Array of { name, path }
  const [activeTabIndex, setActiveTabIndex] = useState(-1);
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
      openFile(file.name, file.path);
    }
  };

  const openFile = (name, path) => {
    const existingTabIndex = tabs.findIndex(t => t.path === path);
    if (existingTabIndex !== -1) {
      setActiveTabIndex(existingTabIndex);
    } else {
      const newTabs = [...tabs, { name, path }];
      setTabs(newTabs);
      setActiveTabIndex(newTabs.length - 1);
    }
  };

  const closeTab = (index) => {
    const newTabs = tabs.filter((_, i) => i !== index);
    setTabs(newTabs);
    if (activeTabIndex >= index) {
      // Adjust active index
      if (newTabs.length === 0) {
        setActiveTabIndex(-1);
      } else if (activeTabIndex === index) {
        // If we closed the active tab, go to previous, or 0
        setActiveTabIndex(Math.max(0, index - 1));
      } else {
        // We closed a tab before the active one
        setActiveTabIndex(activeTabIndex - 1);
      }
    }
  };

  const handleNavigate = async (linkTarget) => {
    console.log("Navigating to:", linkTarget);

    // 1. Check if file exists in our file list (recursive search)
    const findFile = (items) => {
      for (const item of items) {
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
      // File exists, open it in new tab (or switch)
      // User requested "open in a new tab"
      openFile(targetFile.name, targetFile.path);
    } else {
      // File does not exist. Create, then open.
      console.log(`File not found: ${linkTarget}, creating...`);
      const fileName = linkTarget.endsWith('.md') ? linkTarget : `${linkTarget}.md`;
      const newPath = `${vaultPath}/${fileName}`;

      try {
        await window.electronAPI.writeFile(newPath, `# ${linkTarget}\n\nCreated automatically.`);
        await refreshFiles(vaultPath);
        // After refresh, we can open it.
        // We know the path and name.
        openFile(fileName, newPath);
      } catch (e) {
        console.error("Failed to auto-create file", e);
      }
    }
  };

  const handleCreateFile = async (fileName) => {
    // fileName comes from Sidebar input now
    if (fileName) {
      const finalName = fileName.endsWith('.md') ? fileName : `${fileName}.md`;
      const newPath = `${vaultPath}/${finalName}`;


      try {
        await window.electronAPI.writeFile(newPath, '');
        await refreshFiles(vaultPath);
        openFile(finalName, newPath);
      } catch (e) {
        console.error("Failed to create file", e);
        // alert("Failed to create file"); // Remove alert for smoother UX or show toast later
      }
    }
  };

  const handleCreateFolder = async (folderName) => {
    if (folderName) {
      const newPath = `${vaultPath}/${folderName}`;
      try {
        await window.electronAPI.createDirectory(newPath);
        await refreshFiles(vaultPath);
      } catch (e) {
        console.error("Failed to create folder", e);
      }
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
            currentPath={tabs[activeTabIndex]?.path}
            onCreateFile={handleCreateFile}
            onCreateFolder={handleCreateFolder}
          />
          <main className="main-content">
            <TabBar
              tabs={tabs}
              activeTabIndex={activeTabIndex}
              onTabSelect={setActiveTabIndex}
              onTabClose={closeTab}
            />
            {activeTabIndex !== -1 && tabs[activeTabIndex] ? (
              <Editor
                key={tabs[activeTabIndex].path} // Key guarantees re-mount on tab switch if needed or proper diffing
                filePath={tabs[activeTabIndex].path}
                onNavigate={handleNavigate}
              />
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
