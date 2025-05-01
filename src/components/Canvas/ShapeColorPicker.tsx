'use client';

import React, { useEffect, useState } from 'react';
import { NodeShape, NODE_COLORS } from './types';

interface ShapeColorPickerProps {
  selectedShape: NodeShape;
  onShapeSelect: (shape: NodeShape) => void;
  selectedColor: string;
  onColorSelect: (color: string) => void;
}

const ShapeColorPicker: React.FC<ShapeColorPickerProps> = ({
  selectedShape,
  onShapeSelect,
  selectedColor,
  onColorSelect
}) => {
  const shapes: NodeShape[] = ['circle', 'rectangle', 'triangle', 'diamond', 'star'];
  const [isVisible, setIsVisible] = useState(false);

  // Animation effect when component mounts
  useEffect(() => {
    // Small delay before animation starts for better effect
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`bg-white rounded-lg shadow-lg p-3 fixed z-40 transition-all duration-300 ease-out ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-[-30px] opacity-0'
        }`}
      style={{
        left: '85px',
        top: 'calc(50% - 100px)', // Align with the + button
        width: '220px',
        borderRadius: '8px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
      }}
    >
      <div className="mb-4">
        <div className="text-sm font-bold mb-2 text-gray-800 border-b pb-1 border-gray-200">Shape</div>
        <div className="flex space-x-2">
          {shapes.map((shape) => (
            <button
              key={shape}
              onClick={() => onShapeSelect(shape)}
              className={`w-8 h-8 flex items-center justify-center border ${selectedShape === shape
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:bg-gray-50'
                } rounded-md transition-colors`}
              title={shape.charAt(0).toUpperCase() + shape.slice(1)}
            >
              <ShapeIcon shape={shape} />
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-sm font-bold mb-2 text-gray-800 border-b pb-1 border-gray-200">Color</div>
        <div className="flex flex-wrap gap-2">
          {NODE_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => onColorSelect(color)}
              className={`w-6 h-6 rounded-full ${selectedColor === color ? 'ring-2 ring-blue-500' : ''
                }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>
      </div>

      {/* Add a visual connection to the + button */}
      <div
        className="absolute left-[-10px] top-[40px]"
        style={{
          width: 0,
          height: 0,
          borderTop: '8px solid transparent',
          borderBottom: '8px solid transparent',
          borderRight: '10px solid white'
        }}
      />
    </div>
  );
};

// Simple component to render shape icons
const ShapeIcon: React.FC<{ shape: NodeShape }> = ({ shape }) => {
  switch (shape) {
    case 'circle':
      return <div className="w-5 h-5 rounded-full border-2 border-gray-800"></div>;
    case 'rectangle':
      return <div className="w-5 h-4 border-2 border-gray-800 rounded-sm"></div>;
    case 'triangle':
      return (
        <div className="w-5 h-5 flex items-center justify-center">
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderBottom: '15px solid #1f2937',
            }}
          />
        </div>
      );
    case 'star':
      return (
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-gray-800">
          <path d="M12,17.27L18.18,21L16.54,13.97L22,9.24L14.81,8.62L12,2L9.19,8.62L2,9.24L7.45,13.97L5.82,21L12,17.27Z" />
        </svg>
      );
    case 'diamond':
      return (
        <div className="w-5 h-5 flex items-center justify-center">
          <div
            style={{
              width: '14px',
              height: '14px',
              backgroundColor: '#1f2937',
              transform: 'rotate(45deg)',
            }}
          />
        </div>
      );
    default:
      return <div className="w-5 h-5 rounded-full border-2 border-gray-800"></div>;
  }
};

export default ShapeColorPicker;
