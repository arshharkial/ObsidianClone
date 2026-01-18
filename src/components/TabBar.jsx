import React from 'react';
import { X } from 'lucide-react';
import './TabBar.css';

const TabBar = ({ tabs, activeTabIndex, onTabSelect, onTabClose }) => {
    return (
        <div className="tab-bar">
            {tabs.map((tab, index) => (
                <div
                    key={tab.path || index}
                    className={`tab ${index === activeTabIndex ? 'active' : ''}`}
                    onClick={() => onTabSelect(index)}
                >
                    <span className="tab-name">{tab.name}</span>
                    <span
                        className="close-tab-btn"
                        onClick={(e) => {
                            e.stopPropagation();
                            onTabClose(index);
                        }}
                    >
                        <X size={12} />
                    </span>
                </div>
            ))}
        </div>
    );
};

export default TabBar;
