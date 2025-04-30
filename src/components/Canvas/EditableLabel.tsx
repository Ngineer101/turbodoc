'use client';

import React, { useRef, useEffect } from 'react';

interface EditableLabelProps {
  id: string;
  position: { x: number; y: number };
  value: string;
  onSave: (id: string, newValue: string) => void;
  onCancel: () => void;
}

const EditableLabel: React.FC<EditableLabelProps> = ({ 
  id, 
  position, 
  value, 
  onSave, 
  onCancel 
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, []);
  
  // Handle ESC and Enter keys
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel();
    } else if (e.key === 'Enter') {
      onSave(id, inputRef.current?.value || value);
    }
  };
  
  return (
    <div
      style={{
        position: 'absolute',
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          width: 'auto',
          minWidth: '120px',
          borderRadius: '4px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05)',
        }}
      >
        <input
          ref={inputRef}
          type="text"
          defaultValue={value}
          onKeyDown={handleKeyDown}
          onBlur={() => onSave(id, inputRef.current?.value || value)}
          style={{
            fontSize: '14px',
            padding: '8px 12px',
            width: '100%',
            border: 'none',
            borderRadius: '4px',
            backgroundColor: 'white',
            color: '#1a1a1a',
            outline: 'none',
            transition: 'all 0.2s',
            boxSizing: 'border-box',
            minWidth: '100%', 
          }}
        />
      </div>
    </div>
  );
};

export default EditableLabel;
