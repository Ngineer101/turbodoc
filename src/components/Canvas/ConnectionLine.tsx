'use client';

import React from 'react';
import { Line, Path } from 'react-konva';
import { LINE_STROKE_WIDTH, LINE_STROKE_COLOR } from './types';

interface ConnectionLineProps {
  id: string;
  path: string;
  onRightClick: (id: string) => void;
}

const ConnectionLine: React.FC<ConnectionLineProps> = ({ id, path, onRightClick }) => {
  return (
    <Path
      key={id}
      data={path}
      stroke={LINE_STROKE_COLOR}
      strokeWidth={LINE_STROKE_WIDTH}
      onContextMenu={(e) => {
        e.evt.preventDefault();
        onRightClick(id);
      }}
    />
  );
};

export default ConnectionLine;
