// Canvas utility functions

// Function to create a straight line path
export const straightLine = (pointA: { x: number; y: number }, pointB: { x: number; y: number }): string => {
  return `M${pointA.x},${pointA.y} L${pointB.x},${pointB.y}`;
};

// Function to create a Manhattan-style (square) path with rounded corners
export const squareLine = (pointA: { x: number; y: number }, pointB: { x: number; y: number }): string => {
  const midX = (pointA.x + pointB.x) / 2;
  const radius = 15; // Corner radius for the rounded edges

  // Calculate direction to determine the right way to draw arcs
  const dirX = pointB.x > pointA.x ? 1 : -1;
  const dirY = pointB.y > pointA.y ? 1 : -1;

  // Start at point A
  let path = `M${pointA.x},${pointA.y}`;

  // Draw horizontal line from point A to the midpoint (x-axis)
  // But stop radius distance before to make room for the arc
  if (Math.abs(midX - pointA.x) > radius) {
    path += ` L${midX - dirX * radius},${pointA.y}`;
  }

  // Add arc at the corner (first turn)
  path += ` Q${midX},${pointA.y} ${midX},${pointA.y + dirY * radius}`;

  // Draw vertical line from midpoint down/up to near point B's y-coordinate
  // But stop radius distance before to make room for the arc
  if (Math.abs(pointB.y - (pointA.y + dirY * radius)) > radius) {
    path += ` L${midX},${pointB.y - dirY * radius}`;
  }

  // Add arc at the corner (second turn)
  path += ` Q${midX},${pointB.y} ${midX + dirX * radius},${pointB.y}`;

  // Draw final horizontal line to point B
  if (Math.abs(pointB.x - (midX + dirX * radius)) > 0) {
    path += ` L${pointB.x},${pointB.y}`;
  }

  return path;
};

// Choose the connection line style based on configuration
import { CONNECTION_STYLE, CONNECTION_STYLE_STRAIGHT, ConnectionStyle, Node, NODE_RADIUS } from './types';

// Calculate anchor points for a connection between two nodes
export const calculateConnectionPoints = (
  sourceNode: Node,
  targetNode: Node
): { sourcePoint: { x: number; y: number }, targetPoint: { x: number; y: number } } => {
  // Get node dimensions, using defaults if not specified
  const sourceWidth = sourceNode.width || NODE_RADIUS * 2;
  const sourceHeight = sourceNode.height || NODE_RADIUS * 2;
  const targetWidth = targetNode.width || NODE_RADIUS * 2;
  const targetHeight = targetNode.height || NODE_RADIUS * 2;
  
  // Calculate half dimensions for easier reference
  const sourceHalfWidth = sourceWidth / 2;
  const sourceHalfHeight = sourceHeight / 2;
  const targetHalfWidth = targetWidth / 2;
  const targetHalfHeight = targetHeight / 2;
  
  // Calculate center points
  const sourceCenter = { x: sourceNode.x, y: sourceNode.y };
  const targetCenter = { x: targetNode.x, y: targetNode.y };
  
  // Calculate angle between centers
  const angle = Math.atan2(targetCenter.y - sourceCenter.y, targetCenter.x - sourceCenter.x);
  
  // Determine which side of each node to connect to based on the angle
  let sourcePoint, targetPoint;
  
  // For source node
  if (Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle))) {
    // Connect to left or right side (horizontal)
    const side = Math.cos(angle) > 0 ? 1 : -1; // 1 for right, -1 for left
    sourcePoint = {
      x: sourceCenter.x + side * sourceHalfWidth,
      y: sourceCenter.y
    };
  } else {
    // Connect to top or bottom side (vertical)
    const side = Math.sin(angle) > 0 ? 1 : -1; // 1 for bottom, -1 for top
    sourcePoint = {
      x: sourceCenter.x,
      y: sourceCenter.y + side * sourceHalfHeight
    };
  }
  
  // For target node (reverse the angle)
  if (Math.abs(Math.cos(angle)) > Math.abs(Math.sin(angle))) {
    // Connect to left or right side (horizontal)
    const side = Math.cos(angle) > 0 ? -1 : 1; // opposite of source
    targetPoint = {
      x: targetCenter.x + side * targetHalfWidth,
      y: targetCenter.y
    };
  } else {
    // Connect to top or bottom side (vertical)
    const side = Math.sin(angle) > 0 ? -1 : 1; // opposite of source
    targetPoint = {
      x: targetCenter.x,
      y: targetCenter.y + side * targetHalfHeight
    };
  }
  
  return { sourcePoint, targetPoint };
};

export const connectionLine = (pointA: { x: number; y: number }, pointB: { x: number; y: number }): string => {
  // Use straight lines if the points are vertically or horizontally aligned (with small tolerance)
  const tolerance = 5; // pixels of tolerance for alignment
  const isHorizontallyAligned = Math.abs(pointA.y - pointB.y) <= tolerance;
  const isVerticallyAligned = Math.abs(pointA.x - pointB.x) <= tolerance;
  
  if (isHorizontallyAligned || isVerticallyAligned) {
    return straightLine(pointA, pointB);
  } else {
    return squareLine(pointA, pointB);
  }
};
