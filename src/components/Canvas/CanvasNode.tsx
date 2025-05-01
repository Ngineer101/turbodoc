'use client';

import React, { useState } from 'react';
import { Circle, Group, Text, Rect, Star, RegularPolygon, Transformer } from 'react-konva';
import Konva from 'konva';
import {
  NODE_RADIUS, NODE_STROKE_COLOR, NODE_STROKE_WIDTH,
  TEXT_FONT_SIZE, CONNECTION_SOURCE_COLOR, LABEL_OFFSET_Y, NodeShape
} from './types';

interface CanvasNodeProps {
  id: string;
  x: number;
  y: number;
  label: string;
  shape: NodeShape;
  fill: string;
  width?: number;
  height?: number;
  rotation?: number;
  isSelected: boolean;
  isConnectionSource: boolean;
  draggable?: boolean;
  onDragMove: (id: string, x: number, y: number) => void;
  onDragEnd: () => void;
  onClick: (id: string) => void;
  onDoubleClick: (id: string) => void;
  onLabelDoubleClick: (id: string, e: Konva.KonvaEventObject<MouseEvent>) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onRotate?: (id: string, rotation: number) => void;
}

const CanvasNode: React.FC<CanvasNodeProps> = ({
  id,
  x,
  y,
  label,
  shape,
  fill,
  width: customWidth,
  height: customHeight,
  rotation = 0,
  isSelected,
  isConnectionSource,
  draggable = true,
  onDragMove,
  onDragEnd,
  onClick,
  onDoubleClick,
  onLabelDoubleClick,
  onResize,
  onRotate
}) => {
  // Default sizes if not provided
  const width = customWidth || NODE_RADIUS * 2;
  const height = customHeight || NODE_RADIUS * 2;

  // Reference to the shape for the transformer
  const circleRef = React.useRef<Konva.Circle | null>(null);
  const rectRef = React.useRef<Konva.Rect | null>(null);
  const triangleRef = React.useRef<Konva.RegularPolygon | null>(null);
  const diamondRef = React.useRef<Konva.RegularPolygon | null>(null);
  const starRef = React.useRef<Konva.Star | null>(null);
  const transformerRef = React.useRef<Konva.Transformer | null>(null);

  // Node appearance based on state
  const strokeColor = isConnectionSource
    ? CONNECTION_SOURCE_COLOR
    : isSelected
      ? 'blue'
      : NODE_STROKE_COLOR;

  const strokeWidth = isSelected || isConnectionSource ? NODE_STROKE_WIDTH * 1.5 : NODE_STROKE_WIDTH;

  // Attach transformer when selected
  React.useEffect(() => {
    if (!isSelected || !transformerRef.current) return;

    // Determine which ref to use based on shape
    let shapeNode = null;
    switch (shape) {
      case 'circle': shapeNode = circleRef.current; break;
      case 'rectangle': shapeNode = rectRef.current; break;
      case 'triangle': shapeNode = triangleRef.current; break;
      case 'diamond': shapeNode = diamondRef.current; break;
      case 'star': shapeNode = starRef.current; break;
    }

    if (shapeNode) {
      // Attach transformer to the shape
      transformerRef.current.nodes([shapeNode]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, shape]);

  // Handler for transform end
  const handleTransformEnd = () => {
    // For rectangle shape, handle it separately since it behaves differently
    if (shape === 'rectangle' && rectRef.current && onResize) {
      const rect = rectRef.current;
      const scaleX = rect.scaleX();
      const scaleY = rect.scaleY();
      
      // Calculate new dimensions based on the original size and scale
      const newWidth = Math.round(width * scaleX);
      const newHeight = Math.round(height * scaleY);
      
      console.log('Rectangle transform end (BEFORE):', {
        id,
        originalWidth: width,
        originalHeight: height,
        scaleX,
        scaleY,
        newWidth,
        newHeight
      });
      
      // Reset scale to avoid compound scaling
      rect.scaleX(1);
      rect.scaleY(1);
      
      // Set the actual size
      rect.width(newWidth);
      rect.height(newHeight);
      
      // Call the resize handler with the new dimensions
      onResize(id, newWidth, newHeight);
      
      // Force a refresh of the stage
      const parent = rect.getParent();
      if (parent) {
        parent.getStage()?.batchDraw();
      }
      
      console.log('Rectangle transform end (AFTER):', {
        id,
        width: rect.width(),
        height: rect.height(),
        scaleX: rect.scaleX(),
        scaleY: rect.scaleY()
      });
      
      // Handle rotation if necessary
      if (onRotate) {
        const group = rect.getParent();
        if (group) {
          const newRotation = group.rotation();
          onRotate(id, newRotation);
        }
      }
      
      return;
    }
    
    // Handle other shapes
    let node = null;
    switch (shape) {
      case 'circle': node = circleRef.current; break;
      case 'triangle': node = triangleRef.current; break;
      case 'diamond': node = diamondRef.current; break;
      case 'star': node = starRef.current; break;
    }

    if (!node) return;

    // Handle resize if handler provided
    if (onResize) {
      let newWidth, newHeight;

      // For circular shapes, we use scaleX to determine the new size uniformly
      if (shape === 'circle' || shape === 'star') {
        newWidth = node.scaleX() * width;
        newHeight = node.scaleY() * height;

        // Reset scale to avoid compound scaling
        node.scaleX(1);
        node.scaleY(1);
      } else {
        // Other shapes use scale
        newWidth = node.scaleX() * width;
        newHeight = node.scaleY() * height;
        
        // Reset scale for non-rectangle shapes
        node.scaleX(1);
        node.scaleY(1);
      }

      // Call the resize handler with the new dimensions
      onResize(id, newWidth, newHeight);
    }

    // Handle rotation if handler provided
    if (onRotate) {
      // Get rotation from the parent group since that's where rotation is applied
      const group = node.getParent();
      if (group) {
        const newRotation = group.rotation();
        onRotate(id, newRotation);
      }
    }
  };

  // Render the appropriate shape based on the shape prop
  const renderShape = () => {
    switch (shape) {
      case 'circle':
        return (
          <Circle
            ref={circleRef}
            radius={Math.max(width, height) / 2}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            perfectDrawEnabled={false}
            draggable={false}
          />
        );
      case 'rectangle':
        return (
          <Rect
            ref={rectRef}
            width={width}
            height={height}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            cornerRadius={5}
            perfectDrawEnabled={false}
            draggable={false}
            x={0}
            y={0}
          />
        );
      case 'triangle':
        return (
          <RegularPolygon
            ref={triangleRef}
            sides={3}
            radius={Math.max(width, height) / 2}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            rotation={-30}
            draggable={false}
          />
        );
      case 'diamond':
        return (
          <RegularPolygon
            ref={diamondRef}
            sides={4}
            radius={Math.max(width, height) / 2}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            rotation={45}
            draggable={false}
          />
        );
      case 'star':
        return (
          <Star
            ref={starRef}
            numPoints={5}
            innerRadius={(Math.min(width, height) / 2) * 0.5}
            outerRadius={Math.max(width, height) / 2}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            draggable={false}
          />
        );
      default:
        return (
          <Circle
            ref={circleRef}
            radius={width / 2}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            draggable={false}
          />
        );
    }
  };

  return (
    <Group
      x={x}
      y={y}
      draggable={draggable}
      onDragMove={(e) => {
        e.cancelBubble = true; // Stop propagation
        onDragMove(id, e.target.x(), e.target.y());
      }}
      onDragEnd={onDragEnd}
      onClick={(e) => {
        e.cancelBubble = true; // Stop event propagation
        onClick(id);
      }}
      onDblClick={(e) => {
        e.cancelBubble = true; // Stop event propagation
        onDoubleClick(id);
      }}
      rotation={rotation}
      offsetX={shape === 'rectangle' ? width / 2 : 0}
      offsetY={shape === 'rectangle' ? height / 2 : 0}
    >
      {renderShape()}

      <Text
        text={label}
        fontSize={TEXT_FONT_SIZE}
        fill="black"
        align="center"
        y={Math.max(height / 2, NODE_RADIUS) + LABEL_OFFSET_Y}
        width={Math.max(width, NODE_RADIUS * 5)}
        offsetX={Math.max(width, NODE_RADIUS * 5) / 2}
        onDblClick={(e) => onLabelDoubleClick(id, e)}
      />

      {isSelected && (
        <Transformer
          ref={transformerRef}
          rotateEnabled={true}
          borderDash={[2, 2]}
          anchorSize={7}
          anchorCornerRadius={2}
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          boundBoxFunc={(oldBox, newBox) => {
            // Enforce minimum size
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }
            return newBox;
          }}
          onTransformEnd={handleTransformEnd}
          rotationSnaps={[0, 45, 90, 135, 180, 225, 270, 315]}
          rotationSnapTolerance={10}
        />
      )}
    </Group>
  );
};

export default CanvasNode;
