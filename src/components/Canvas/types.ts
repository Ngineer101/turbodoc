// Canvas Types and Interfaces
import Konva from 'konva';

// Type definitions
export interface Node {
  x: number;
  y: number;
  label: string;
  shape: NodeShape;
  fill: string;
  width?: number;
  height?: number;
  rotation?: number;
}

// Available node shapes
export type NodeShape = 'circle' | 'rectangle' | 'triangle' | 'star' | 'diamond';

// Default values for new nodes
export const DEFAULT_NODE_FILL = '#9BD0F5'; // Light blue color
export const DEFAULT_NODE_SHAPE: NodeShape = 'circle';

// Available node colors
export const NODE_COLORS = [
  '#9BD0F5', // Light blue
  '#FFB6C1', // Light pink
  '#98FB98', // Pale green
  '#FFFACD', // Lemon chiffon
  '#E6E6FA', // Lavender
  '#FFA07A', // Light salmon
  '#AFEEEE', // Pale turquoise
  '#D8BFD8', // Thistle
  '#FFDAB9', // Peach puff
  '#F0E68C', // Khaki
];

export interface Connection {
  id: string;
  startNodeId: string;
  endNodeId?: string;
  end?: { x: number; y: number };
  points?: string;
}

export interface LineStart {
  nodeId: string;
  x: number;
  y: number;
}

export interface DraggedNodePosition {
  id: string;
  x: number;
  y: number;
}

export interface EditingLabel {
  id: string;
  position: { x: number; y: number };
  value: string;
}

// Interaction modes for the canvas
export type InteractionMode = 'default' | 'add' | 'connect' | 'delete';

// Constants
export const NODE_RADIUS = 15;
export const LABEL_OFFSET_Y = 20;
export const LINE_STROKE_WIDTH = 3;
export const LINE_STROKE_COLOR = 'black';
export const NODE_STROKE_COLOR = 'black';
export const NODE_STROKE_WIDTH = 2;
export const TEXT_FONT_SIZE = 14;
export const CONNECTION_SOURCE_COLOR = 'orange';

// Connection style constants
export const CONNECTION_STYLE_STRAIGHT = 'straight' as const;
export const CONNECTION_STYLE_SQUARE = 'square' as const;
export type ConnectionStyle = 'straight' | 'square';
export const CONNECTION_STYLE: ConnectionStyle = CONNECTION_STYLE_SQUARE;

// Data structure for diagram persistence
export interface DiagramData {
  nodes: Record<string, Node>;
  connections: Connection[];
  viewState?: {
    x: number;
    y: number;
    scale: number;
  };
  lastModified: number;
}

// Default local storage key
export const STORAGE_KEY = 'turbodoc_diagram';
