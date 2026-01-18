import React, { useState, useEffect, useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { languages } from '@codemirror/language-data';
import { EditorView } from '@codemirror/view';
import { oneDark } from '@codemirror/theme-one-dark'; // Similar to Obsidian Dark
import { wikiLinkPlugin } from '../extensions/wikiLinks';
import './Editor.css';

// Debounce helper
const useDebounce = (callback, delay) => {
    const callbackRef = React.useRef(callback);
    React.useLayoutEffect(() => {
        callbackRef.current = callback;
    });
    return React.useMemo(() =>
        (...args) => {
            const handler = setTimeout(() => {
                callbackRef.current(...args);
            }, delay);
            return () => clearTimeout(handler);
        },
        [delay]);
};

// Simple debounce function for non-hook usage or cleaner implementation
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}


const Editor = ({ filePath, onNavigate }) => {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);

    // Function to save content
    const saveContent = useCallback(async (path, newContent) => {
        if (path) {
            console.log('Saving...', path);
            await window.electronAPI.writeFile(path, newContent);
        }
    }, []);

    // Create debounced saver
    const debouncedSave = useCallback(debounce((path, val) => saveContent(path, val), 1000), [saveContent]);

    useEffect(() => {
        let active = true;
        const loadFile = async () => {
            if (!filePath) return;
            setLoading(true);
            try {
                const text = await window.electronAPI.readFile(filePath);
                if (active) {
                    setContent(text);
                }
            } catch (err) {
                console.error("Failed to load file", err);
            } finally {
                if (active) setLoading(false);
            }
        };
        loadFile();
        return () => { active = false; };
    }, [filePath]);

    const handleChange = (val) => {
        setContent(val);
        debouncedSave(filePath, val);
    };

    if (loading) return <div className="editor-loading">Loading...</div>;

    return (
        <div className="editor-container">
            <div className="editor-header">
                <span className="file-name">{filePath.split('/').pop()}</span>
            </div>
            <div className="editor-scroll">
                <CodeMirror
                    value={content}
                    height="100%"
                    theme={oneDark}
                    extensions={[
                        markdown({ base: markdownLanguage, codeLanguages: languages }),
                        EditorView.lineWrapping,
                        wikiLinkPlugin(onNavigate)
                    ]}
                    onChange={handleChange}
                    className="codemirror-wrapper"
                />
            </div>
        </div>
    );
};

export default Editor;
