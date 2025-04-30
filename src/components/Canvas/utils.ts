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
import { CONNECTION_STYLE, CONNECTION_STYLE_STRAIGHT, ConnectionStyle } from './types';

export const connectionLine = (pointA: { x: number; y: number }, pointB: { x: number; y: number }): string => {
  if (CONNECTION_STYLE === CONNECTION_STYLE_STRAIGHT) {
    return straightLine(pointA, pointB);
  } else {
    return squareLine(pointA, pointB);
  }
};
