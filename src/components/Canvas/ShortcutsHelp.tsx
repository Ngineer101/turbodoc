import React from 'react';
import { ShortcutHelp } from './hooks/useCanvasKeyboardShortcuts';

interface ShortcutsHelpProps {
  shortcuts: ShortcutHelp[];
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutsHelp: React.FC<ShortcutsHelpProps> = ({ shortcuts, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="shortcuts-help-overlay">
      <div className="shortcuts-help-modal">
        <div className="shortcuts-help-header">
          <h2>Keyboard Shortcuts</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        <div className="shortcuts-help-content">
          {shortcuts.map((category) => (
            <div key={category.category} className="shortcut-category">
              <h3>{category.category}</h3>
              <ul>
                {category.shortcuts.map((shortcut, index) => (
                  <li key={index}>
                    <kbd>{shortcut.keys}</kbd>
                    <span>{shortcut.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="shortcuts-help-footer">
          <p>Press <kbd>?</kbd> to toggle this help screen</p>
        </div>
      </div>
      <style jsx>{`
        .shortcuts-help-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        
        .shortcuts-help-modal {
          background-color: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          width: 600px;
          max-width: 90vw;
          max-height: 80vh;
          display: flex;
          flex-direction: column;
          color: #333; /* Ensure all text has a dark color */
        }
        
        .shortcuts-help-header {
          padding: 16px 20px;
          border-bottom: 1px solid #eee;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: #f8f9fa;
          border-top-left-radius: 8px;
          border-top-right-radius: 8px;
        }
        
        .shortcuts-help-header h2 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
          color: #333;
        }
        
        .close-button {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #666;
          padding: 0 8px;
          border-radius: 4px;
        }
        
        .close-button:hover {
          background-color: #f0f0f0;
          color: #333;
        }
        
        .shortcuts-help-content {
          padding: 20px;
          overflow-y: auto;
          background-color: white;
        }
        
        .shortcut-category {
          margin-bottom: 24px;
        }
        
        .shortcut-category h3 {
          margin-top: 0;
          margin-bottom: 12px;
          font-size: 16px;
          color: #333;
          border-bottom: 1px solid #eee;
          padding-bottom: 6px;
        }
        
        .shortcut-category ul {
          list-style: none;
          padding: 0;
          margin: 0;
        }
        
        .shortcut-category li {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
          padding: 4px 0;
        }
        
        .shortcut-category li:hover {
          background-color: #f8f9fa;
          border-radius: 4px;
        }
        
        kbd {
          display: inline-block;
          background-color: #2c3e50;
          color: white;
          border: 1px solid #1a2530;
          border-radius: 3px;
          box-shadow: 0 2px 0 rgba(0,0,0,0.2);
          font-family: monospace;
          font-size: 12px;
          font-weight: bold;
          line-height: 1.4;
          margin: 0 4px;
          padding: 3px 8px;
          white-space: nowrap;
          min-width: 60px;
          text-align: center;
        }
        
        .shortcut-category li span {
          margin-left: 16px;
          color: #444;
          font-size: 14px;
        }
        
        .shortcuts-help-footer {
          padding: 12px 20px;
          border-top: 1px solid #eee;
          text-align: center;
          color: #666;
          font-size: 13px;
          background-color: #f8f9fa;
          border-bottom-left-radius: 8px;
          border-bottom-right-radius: 8px;
        }
        
        .shortcuts-help-footer kbd {
          font-size: 12px;
          padding: 2px 6px;
          background-color: #2c3e50;
          color: white;
          margin: 0 2px;
        }
      `}</style>
    </div>
  );
};

export default ShortcutsHelp;
