import React, { useState } from 'react';
import { Folder, FileText, ChevronRight, ChevronDown } from 'lucide-react';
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

const Sidebar = ({ files, onFileSelect, vaultPath, currentPath }) => {
    return (
        <div className="sidebar">
            <div className="sidebar-header">
                <span className="vault-name">{vaultPath ? vaultPath.split('/').pop() : 'Vault'}</span>
            </div>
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
