# Obsidian Clone Implementation Guide

This guide details the step-by-step process used to build this application, including the reasoning behind key technical decisions.

## Phase 1: Project Setup & Architecture

### 1.1 Tech Stack Selection
**Reasoning**: We needed a stack that supports cross-platform desktop development, has a rich ecosystem for UI components, and can handle complex text editing.
-   **Electron**: The standard for building cross-platform desktop apps with web technologies.
-   **React**: For building a component-based, reactive user interface.
-   **Vite**: For fast development server start-up and optimized builds.
-   **CodeMirror 6**: A modern, extensible code editor perfect for robust Markdown support.

### 1.2 Initial Scaffolding
-   Initialized a generic React + Vite project.
-   Added Electron and configured the main process (`electron/main.cjs`) to create a browser window.
-   **Challenge**: ES Module (`type: "module"`) vs CommonJS conflict.
-   **Solution**: Renamed Electron files to `.cjs` to explicitly use CommonJS, compatible with Electron's main process requirements while keeping the React app as ESM.

---

## Phase 2: Core Functionality (Backend)

### 2.1 Native File System Access
**Reasoning**: A note-taking app needs full access to the user's local file system, which browsers cannot provide directly.
-   Implemented IPC (Inter-Process Communication) handlers in `main.cjs` for:
    -   `dialog:openDirectory`: To select a Vault.
    -   `fs:readDirectory`: Recursively reads folders to build the file tree.
    -   `fs:readFile` & `fs:writeFile`: Basic CRUD operations.
    -   `fs:createDirectory`: For creating new folders.

### 2.2 Secure Preload Script
**Reasoning**: Direct Node.js access in the renderer is a security risk.
-   Used `contextBridge` in `preload.cjs` to expose a safe `window.electronAPI` to the React frontend. This keeps the renderer isolated from full system access.

---

## Phase 3: Frontend & UI

### 3.1 Layout & Theming
-   Designed a 3-pane layout (Sidebar, Tab Bar, Editor).
-   Implemented a **Dark Theme** using CSS variables (`--bg-primary`, `--accent-color`, etc.) to mimic the aesthetic of Obsidian, providing a comfortable writing environment.

### 3.2 File Explorer (Sidebar)
-   Built a recursive component to display the file tree.
-   **Feature**: Clicking a file tells `App.jsx` to open it.

### 3.3 The Editor
-   Integrated `@uiw/react-codemirror`.
-   Configured the `markdown` language extension.
-   Added the `One Dark` theme to match the app's look.

---

## Phase 4: Advanced Features

### 4.1 Wiki-Links (`[[Link]]`)
**Reasoning**: This is the core "Second Brain" feature—connecting ideas.
-   **Implementation**: A custom CodeMirror extension (`wikiLinks.js`).
    -   Uses a regex matcher `\[\[([^\]]+)\]\]` to find links.
    -   Decorates them with a generic CSS class.
    -   Attaches event listeners (Click / Cmd+Click) to trigger navigation.

### 4.2 Auto-Creation
-   **Reasoning**: Frictionless note-taking. If you link to a concept that doesn't exist, you should be able to create it instantly.
-   **Logic**: When a link is clicked, `App.jsx` checks if the file exists. If not, it uses `fs:writeFile` to create it immediately before opening.

### 4.3 Tabbed Interface
-   **Reasoning**: Users often need to reference multiple notes at once.
-   **Implementation**: 
    -   Lifted state to `App.jsx` to hold an array of `tabs`.
    -   Created a `TabBar` component to display open files.
    -   Switching tabs swaps the `activeTabIndex` and re-renders the Editor with the new file path.

---

## Phase 5: Polish & UX

### 5.1 Inline File/Folder Creation
-   Instead of browser prompts (`alert`/`prompt`), we implemented an inline input field in the Sidebar for a smoother experience.

### 5.2 Navigation UX
-   Reverted standard "Click" navigation to **Cmd/Ctrl + Click**.
-   **Reasoning**: This is standard behavior for editors (like VS Code or Obsidian in Live Preview) so users can place their cursor inside the link text to edit it without accidentally navigating away.

---

## Future Considerations
-   **Parsing**: We currently use a basic regex. A cleaner implementation might involve a full Markdown parser (like `remark`) for more robustness.
-   **Performance**: Reading huge vaults recursively at startup might be slow. Implementing virtual scrolling or lazy loading for the file explorer would be next.
