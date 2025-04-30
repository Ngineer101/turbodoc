'use client';

import React from 'react';
import { Circle, Group, Text, Rect, Star, RegularPolygon } from 'react-konva';
import Konva from 'konva';
import { NODE_RADIUS, NODE_STROKE_COLOR, NODE_STROKE_WIDTH, 
         TEXT_FONT_SIZE, CONNECTION_SOURCE_COLOR, LABEL_OFFSET_Y, NodeShape } from './types';

interface CanvasNodeProps {
  id: string;
  x: number;
  y: number;
  label: string;
  shape: NodeShape;
  fill: string;
  isSelected: boolean;
  isConnectionSource: boolean;
  onDragMove: (id: string, x: number, y: number) => void;
  onDragEnd: () => void;
  onClick: (id: string) => void;
  onDoubleClick: (id: string) => void;
  onLabelDoubleClick: (id: string, e: Konva.KonvaEventObject<MouseEvent>) => void;
}

const CanvasNode: React.FC<CanvasNodeProps> = ({
  id,
  x,
  y,
  label,
  shape,
  fill,
  isSelected,
  isConnectionSource,
  onDragMove,
  onDragEnd,
  onClick,
  onDoubleClick,
  onLabelDoubleClick
}) => {
  // Node appearance based on state
  const strokeColor = isConnectionSource 
    ? CONNECTION_SOURCE_COLOR
    : isSelected 
      ? 'blue' 
      : NODE_STROKE_COLOR;
  
  const strokeWidth = isSelected || isConnectionSource ? NODE_STROKE_WIDTH * 1.5 : NODE_STROKE_WIDTH;
  
  // Render the appropriate shape based on the shape prop
  const renderShape = () => {
    switch(shape) {
      case 'circle':
        return (
          <Circle
            radius={NODE_RADIUS}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        );
      case 'rectangle':
        return (
          <Rect
            width={NODE_RADIUS * 2}
            height={NODE_RADIUS * 1.6}
            offsetX={NODE_RADIUS}
            offsetY={NODE_RADIUS * 0.8}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            cornerRadius={3}
          />
        );
      case 'triangle':
        return (
          <RegularPolygon
            sides={3}
            radius={NODE_RADIUS * 1.1}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            rotation={-30}
          />
        );
      case 'diamond':
        return (
          <RegularPolygon
            sides={4}
            radius={NODE_RADIUS * 1.1}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            rotation={45}
          />
        );
      case 'star':
        return (
          <Star
            numPoints={5}
            innerRadius={NODE_RADIUS * 0.5}
            outerRadius={NODE_RADIUS * 1.1}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        );
      default:
        return (
          <Circle
            radius={NODE_RADIUS}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        );
    }
  };
  
  return (
    <Group
      draggable
      x={x}
      y={y}
      onDragMove={(e) => {
        onDragMove(id, e.target.x(), e.target.y());
      }}
      onDragEnd={onDragEnd}
      onClick={() => onClick(id)}
      onDblClick={() => onDoubleClick(id)}
    >
      {renderShape()}
      <Text
        text={label}
        fontSize={TEXT_FONT_SIZE}
        fill="black"
        align="center"
        y={LABEL_OFFSET_Y}
        width={NODE_RADIUS * 5}
        offsetX={NODE_RADIUS * 2.5}
        onDblClick={(e) => onLabelDoubleClick(id, e)}
      />
    </Group>
  );
};

export default CanvasNode;
