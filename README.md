# Obsidian Clone

A local, offline-first Markdown note-taking application inspired by Obsidian. Built with Electron, React, and CodeMirror.

## Features

### Implemented ✅
-   **Cross-Platform Desktop App**: Built with Electron, compatible with macOS, Windows, and Linux.
-   **Markdown Editing**: Powered by CodeMirror 6 with syntax highlighting and line wrapping.
-   **Dark Theme**: A polished, comfortable dark mode inspired by Obsidian.
-   **File Explorer**: Recursive file tree to view and manage your vault's structure.
-   **File & Folder Management**: 
    -   Create new notes and folders directly from the sidebar.
    -   Inline naming input for seamless workflow.
-   **Tabbed Interface**: Open multiple files simultaneously in a tabbed view.
-   **Wiki-Linking**: 
    -   Use `[[Link]]` syntax to connect notes.
    -   **Cmd/Ctrl + Click** to navigate to links.
    -   **Auto-Creation**: Clicking a link to a non-existent note automatically creates and opens it.
-   **Auto-Save**: Changes are automatically saved to your local disk.

### Roadmap (Common "Second Brain" Features) 🚧
-   **Graph View**: Visual representation of the connections between your notes.
-   **Backlinks Panel**: See which notes link to the current note.
-   **Global Search**: Full-text search across all files in the vault.
-   **Tag Support**: Indexing and searching via hashtags (`#tag`).
-   **Daily Notes**: Shortcut to create/open a note for the current date.
-   **Templates**: Insert predefined content snippets.
-   **Split Views**: Edit notes side-by-side.
-   **Plugin System**: Extensibility for community features.
-   **Image Support**: Drag and drop images into the editor.
-   **Syncing**: Native Git syncing or Cloud sync integration.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App

To start the application in development mode (with hot-reload):

```bash
npm run electron:dev
```

### Building for Production

To build the application for your OS (macOS/Windows/Linux):

```bash
npm run electron:build
```

The output will be in the `dist_electron` (or `dist`) folder.

## User Manual

### Opening a Vault
1. Launch the application.
2. Click "Open Vault" on the welcome screen.
3. Select a folder on your computer where you want to store your notes.

### Creating Links
To link to another note, type `[[Name of Note]]`. 
- If the note exists, clicking it will navigate to it.
- If it doesn't exist, you will currently see a log message (automatic creation coming soon).

### Navigation
- Use the Sidebar to browse files.
- Click on internal links to jump between notes.

## Architecture

- **Main Process**: `electron/main.js` - Handles file system operations safe from the renderer.
- **Renderer**: `src/` - React application.
  - `components/Editor.jsx`: CodeMirror instance with custom wiki-link plugin.
  - `components/Sidebar.jsx`: Recursive file tree.
