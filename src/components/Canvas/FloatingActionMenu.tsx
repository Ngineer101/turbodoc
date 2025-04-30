'use client';

import React from 'react';
import { InteractionMode } from './types';

interface FloatingActionMenuProps {
  currentMode: InteractionMode;
  onModeChange: (mode: InteractionMode) => void;
  hasSelection: boolean;
  onDeleteSelected: () => void;
}

const FloatingActionMenu: React.FC<FloatingActionMenuProps> = ({ 
  currentMode, 
  onModeChange,
  hasSelection,
  onDeleteSelected
}) => {
  const getButtonStyle = (mode: InteractionMode) => ({
    width: '40px',
    height: '40px',
    borderRadius: '6px',
    backgroundColor: currentMode === mode ? '#e0f2fe' : '#f0f0f0',
    border: currentMode === mode ? '1px solid #38bdf8' : 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s',
    color: currentMode === mode ? '#0284c7' : '#333',
    fontSize: '18px',
  });

  return (
    <div style={{
      position: 'fixed',
      left: '20px',
      top: '50%',
      transform: 'translateY(-50%)',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      backgroundColor: 'white',
      borderRadius: '8px',
      padding: '10px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      zIndex: 1000,
    }}>
      <button 
        style={getButtonStyle('add')}
        title="Add Element Mode"
        onClick={() => onModeChange(currentMode === 'add' ? 'default' : 'add')}
      >
        +
      </button>
      <button 
        style={getButtonStyle('connect')}
        title="Connect Elements Mode"
        onClick={() => onModeChange(currentMode === 'connect' ? 'default' : 'connect')}
      >
        ↔
      </button>
      <button 
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '6px',
          backgroundColor: hasSelection ? '#fee2e2' : '#f0f0f0',
          border: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: hasSelection ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          color: hasSelection ? '#b91c1c' : '#9ca3af',
          fontSize: '18px',
          opacity: hasSelection ? 1 : 0.5,
        }}
        title={hasSelection ? "Delete Selected" : "Select an element to delete"}
        onClick={hasSelection ? onDeleteSelected : undefined}
      >
        ×
      </button>
    </div>
  );
};

export default FloatingActionMenu;
