import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown, Plus } from 'lucide-react';
import './Sidebar.css';

const FileItem = ({ item, level, onSelect, currentPath }) => {
    const [isOpen, setIsOpen] = useState(false);
    const isSelected = item.path === currentPath;

    const handleClick = (e) => {
        e.stopPropagation();
        if (item.type === 'directory') {
            setIsOpen(!isOpen);
        } else {
            onSelect(item);
        }
    };

    return (
        <div className="file-item-container">
            <div
                className={`file-item ${isSelected ? 'selected' : ''}`}
                style={{ paddingLeft: `${level * 12 + 10}px` }}
                onClick={handleClick}
            >
                <span className="icon">
                    {item.type === 'directory' ? (
                        isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />
                    ) : (
                        <FileText size={14} />
                    )}
                </span>
                <span className="name">{item.name}</span>
            </div>

            {item.type === 'directory' && isOpen && item.children && (
                <div className="children">
                    {item.children.map((child) => (
                        <FileItem
                            key={child.path}
                            item={child}
                            level={level + 1}
                            onSelect={onSelect}
                            currentPath={currentPath}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

const Sidebar = ({ files, onFileSelect, vaultPath, currentPath, onCreateFile, onCreateFolder }) => {
    const [isCreating, setIsCreating] = useState(null); // 'file' or 'folder' or null
    const [newItemName, setNewItemName] = useState('');

    const handleCreateStart = (type) => {
        setIsCreating(type);
        setNewItemName('');
    };

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        if (!newItemName) {
            setIsCreating(null);
            return;
        }
        if (isCreating === 'file') {
            onCreateFile(newItemName);
        } else if (isCreating === 'folder') {
            onCreateFolder(newItemName);
        }
        setIsCreating(null);
        setNewItemName('');
    };

    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <span className="vault-name">{vaultPath ? vaultPath.split('/').pop() : 'Vault'}</span>
                <div className="sidebar-actions">
                    <button onClick={() => handleCreateStart('file')} className="action-btn" title="New Note">
                        <FileText size={16} /> <Plus size={10} className="mini-plus" />
                    </button>
                    <button onClick={() => handleCreateStart('folder')} className="action-btn" title="New Folder">
                        <Folder size={16} /> <Plus size={10} className="mini-plus" />
                    </button>
                </div>
            </div>

            {isCreating && (
                <div className="creation-input-container">
                    <form onSubmit={handleCreateSubmit}>
                        <input
                            autoFocus
                            type="text"
                            placeholder={isCreating === 'file' ? "Note name..." : "Folder name..."}
                            value={newItemName}
                            onChange={(e) => setNewItemName(e.target.value)}
                            onBlur={() => setIsCreating(null)} // Cancel on blur? Optional, maybe annoying if clicked out by accident
                            onKeyDown={(e) => { if (e.key === 'Escape') setIsCreating(null); }}
                        />
                    </form>
                </div>
            )}

            <div className="file-list">
                {files.map((file) => (
                    <FileItem
                        key={file.path}
                        item={file}
                        level={0}
                        onSelect={onFileSelect}
                        currentPath={currentPath}
                    />
                ))}
            </div>
        </div>
    );
};

export default Sidebar;
