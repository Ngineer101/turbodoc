'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Stage, Layer, Rect } from 'react-konva';
import Konva from 'konva';
import { v4 as uuidv4 } from 'uuid';
import { useHotkeys } from 'react-hotkeys-hook';
import {
  Node, Connection, DraggedNodePosition, EditingLabel, InteractionMode,
  NODE_RADIUS, DiagramData, STORAGE_KEY, NodeShape, DEFAULT_NODE_SHAPE, DEFAULT_NODE_FILL, NODE_COLORS
} from './types';
import { connectionLine, calculateConnectionPoints } from './utils';
import EditableLabel from './EditableLabel';
import FloatingActionMenu from './FloatingActionMenu';
import CanvasNode from './CanvasNode';
import ConnectionLine from './ConnectionLine';
import ShapeColorPicker from './ShapeColorPicker';
import ShortcutsHelp from './ShortcutsHelp';
import { useCanvasKeyboardShortcuts } from './hooks/useCanvasKeyboardShortcuts';

const InfiniteCanvas: React.FC = () => {
  // Refs
  const stageRef = useRef<Konva.Stage | null>(null);

  // State for the canvas
  const [stageX, setStageX] = useState(0);
  const [stageY, setStageY] = useState(0);
  const [stageScale, setStageScale] = useState(1);
  const [isCanvasDragging, setIsCanvasDragging] = useState(false);
  const [lastPointerPosition, setLastPointerPosition] = useState<{ x: number; y: number } | null>(null);

  // State for canvas dimensions
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 }); // Default fallback size

  // State for current node shape and color
  const [currentNodeShape, setCurrentNodeShape] = useState<NodeShape>(DEFAULT_NODE_SHAPE);
  const [currentNodeColor, setCurrentNodeColor] = useState<string>(DEFAULT_NODE_FILL);

  // State for nodes and connections
  const [nodes, setNodes] = useState<Record<string, Node>>({});
  const [connections, setConnections] = useState<Connection[]>([]);
  const [draggedNodePositions, setDraggedNodePositions] = useState<DraggedNodePosition[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [multiSelectedNodeIds, setMultiSelectedNodeIds] = useState<Set<string>>(new Set());
  const [connectionSourceId, setConnectionSourceId] = useState<string | null>(null);

  // State for UI interactions
  const [editingLabel, setEditingLabel] = useState<EditingLabel | null>(null);
  const [interactionMode, setInteractionMode] = useState<InteractionMode>('default');

  // State for clipboard operations
  const [copiedNodes, setCopiedNodes] = useState<Node[]>([]);

  // State for keyboard shortcuts help
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);

  // Function to save diagram data to localStorage
  const saveDiagramToLocalStorage = useCallback((nodes: Record<string, Node>, connections: Connection[]) => {
    try {
      // Only save in client-side environment
      if (typeof window === 'undefined') return;

      const diagramData: DiagramData = {
        nodes,
        connections,
        viewState: {
          x: stageX,
          y: stageY,
          scale: stageScale
        },
        lastModified: Date.now()
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(diagramData));
    } catch (error) {
      console.error('Error saving diagram to localStorage:', error);
    }
  }, [stageX, stageY, stageScale]);

  // Function to load diagram data from localStorage
  const loadDiagramFromLocalStorage = useCallback(() => {
    try {
      // Only load in client-side environment
      if (typeof window === 'undefined') return false;

      const savedData = localStorage.getItem(STORAGE_KEY);
      if (!savedData) return false;

      const parsedData: DiagramData = JSON.parse(savedData);

      // Handle backward compatibility with nodes that don't have shape or fill properties
      const updatedNodes: Record<string, Node> = {};
      Object.entries(parsedData.nodes).forEach(([id, node]) => {
        updatedNodes[id] = {
          ...node,
          shape: node.shape || DEFAULT_NODE_SHAPE,
          fill: node.fill || DEFAULT_NODE_FILL,
          rotation: node.rotation || 0, // Add rotation property if missing
        };
      });

      setNodes(updatedNodes);
      setConnections(parsedData.connections || []);

      // Restore view state if available
      if (parsedData.viewState) {
        setStageX(parsedData.viewState.x);
        setStageY(parsedData.viewState.y);
        setStageScale(parsedData.viewState.scale);
      }

      return true;
    } catch (error) {
      console.error('Failed to load diagram from localStorage:', error);
      return false;
    }
  }, []);

  // Help modal toggle
  const toggleShortcutsHelp = useCallback(() => {
    setShowShortcutsHelp(prev => !prev);
  }, []);

  // Add shortcut for help modal
  useHotkeys('?', toggleShortcutsHelp, {});

  // Handle mode change
  const handleModeChange = useCallback((mode: InteractionMode) => {
    setInteractionMode(mode);
  }, []);

  // Handle background canvas click to clear multi-selection
  const handleStageClick = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    // Only clear if clicking on the stage background (not a node)
    if (e.target === e.currentTarget) {
      setMultiSelectedNodeIds(new Set());
      setSelectedNodeId(null);
    }
  }, []);

  // Handle deleting a selected node and all its connections
  const handleDeleteSelected = useCallback(() => {
    if (!selectedNodeId) return;

    // Remove the node
    setNodes(prevNodes => {
      const newNodes = { ...prevNodes };
      delete newNodes[selectedNodeId];
      return newNodes;
    });

    // Remove all connections to/from this node
    setConnections(prevConnections =>
      prevConnections.filter(
        conn => conn.startNodeId !== selectedNodeId && conn.endNodeId !== selectedNodeId
      )
    );

    // Clear selection
    setSelectedNodeId(null);
  }, [selectedNodeId]);

  // Handle deleting multiple selected nodes
  const handleDeleteMultipleSelected = useCallback(() => {
    if (multiSelectedNodeIds.size === 0) return;

    // Remove the selected nodes
    setNodes(prevNodes => {
      const newNodes = { ...prevNodes };
      multiSelectedNodeIds.forEach(id => {
        delete newNodes[id];
      });
      return newNodes;
    });

    // Remove connections involving these nodes
    setConnections(prevConnections =>
      prevConnections.filter(
        conn => !multiSelectedNodeIds.has(conn.startNodeId) &&
          (!conn.endNodeId || !multiSelectedNodeIds.has(conn.endNodeId))
      )
    );

    // Clear multi-selection
    setMultiSelectedNodeIds(new Set());
  }, [multiSelectedNodeIds]);

  // Handle zoom actions
  const handleZoomIn = useCallback(() => {
    setStageScale(prev => Math.min(prev * 1.2, 3)); // Limit max zoom
  }, []);

  const handleZoomOut = useCallback(() => {
    setStageScale(prev => Math.max(prev / 1.2, 0.3)); // Limit min zoom
  }, []);

  const handleResetZoom = useCallback(() => {
    setStageScale(1);
  }, []);

  const handleResetPan = useCallback(() => {
    setStageX(0);
    setStageY(0);
  }, []);

  // Handle selection actions
  const handleSelectAll = useCallback(() => {
    const allNodeIds = Object.keys(nodes);
    setMultiSelectedNodeIds(new Set(allNodeIds));
  }, [nodes]);

  const handleDeselectAll = useCallback(() => {
    setSelectedNodeId(null);
    setMultiSelectedNodeIds(new Set());
  }, []);

  // Handle clipboard actions
  const handleCopy = useCallback(() => {
    const nodesToCopy: Node[] = [];

    // Collect all selected nodes
    if (multiSelectedNodeIds.size > 0) {
      multiSelectedNodeIds.forEach(id => {
        if (nodes[id]) {
          nodesToCopy.push({ ...nodes[id] });
        }
      });
    } else if (selectedNodeId && nodes[selectedNodeId]) {
      nodesToCopy.push({ ...nodes[selectedNodeId] });
    }

    if (nodesToCopy.length > 0) {
      setCopiedNodes(nodesToCopy);
    }
  }, [nodes, selectedNodeId, multiSelectedNodeIds]);

  const handlePaste = useCallback(() => {
    if (copiedNodes.length === 0) return;

    const newNodes = { ...nodes };
    const pastedNodeIds: string[] = [];

    // Create new nodes based on copied ones with offset
    copiedNodes.forEach(node => {
      const newId = uuidv4();
      pastedNodeIds.push(newId);
      newNodes[newId] = {
        ...node,
        x: node.x + 20, // Offset slightly for visual clarity
        y: node.y + 20
      };
    });

    // Update nodes
    setNodes(newNodes);

    // Select newly pasted nodes
    setMultiSelectedNodeIds(new Set(pastedNodeIds));

    // If only pasted one node, also set it as primary selection
    if (pastedNodeIds.length === 1) {
      setSelectedNodeId(pastedNodeIds[0]);
    }
  }, [copiedNodes, nodes]);

  const handleCut = useCallback(() => {
    handleCopy();

    if (multiSelectedNodeIds.size > 0) {
      handleDeleteMultipleSelected();
    } else if (selectedNodeId) {
      handleDeleteSelected();
    }
  }, [handleCopy, multiSelectedNodeIds, selectedNodeId, handleDeleteMultipleSelected, handleDeleteSelected]);

  // Set up all keyboard shortcuts
  const { shortcuts } = useCanvasKeyboardShortcuts({
    // Selection actions
    selectAll: handleSelectAll,
    deselectAll: handleDeselectAll,
    deleteSelected: multiSelectedNodeIds.size > 0 ? handleDeleteMultipleSelected : handleDeleteSelected,

    // Clipboard actions
    copy: handleCopy,
    paste: handlePaste,
    cut: handleCut,

    // Canvas navigation
    zoomIn: handleZoomIn,
    zoomOut: handleZoomOut,
    resetZoom: handleResetZoom,
    resetPan: handleResetPan,

    // Mode switching
    setMode: handleModeChange,

    // TODO: Implement history (undo/redo) actions
    undo: () => console.log('Undo - not implemented yet'),
    redo: () => console.log('Redo - not implemented yet'),
  }, {
    nodes,
    selectedNodeId,
    multiSelectedNodeIds,
    mode: interactionMode
  });

  // Initialize canvas size after mounting (client-side only)
  useEffect(() => {
    setStageSize({
      width: window.innerWidth,
      height: window.innerHeight
    });

    const handleResize = () => {
      setStageSize({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    window.addEventListener('resize', handleResize);

    // Load saved diagram data (if any)
    loadDiagramFromLocalStorage();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [loadDiagramFromLocalStorage]);

  // Update connections when nodes change position
  useEffect(() => {
    // Only run this effect if there are dragged node positions
    if (draggedNodePositions.length === 0) return;

    // Update connections based on dragged nodes
    const updatedConnections = connections.map(connection => {
      let startPos = {
        x: nodes[connection.startNodeId]?.x || 0,
        y: nodes[connection.startNodeId]?.y || 0
      };

      let endPos = connection.endNodeId
        ? { x: nodes[connection.endNodeId]?.x || 0, y: nodes[connection.endNodeId]?.y || 0 }
        : connection.end || { x: 0, y: 0 };

      // Check if start node is being dragged
      const draggedStart = draggedNodePositions.find(pos => pos.id === connection.startNodeId);
      if (draggedStart) {
        startPos = { x: draggedStart.x, y: draggedStart.y };
      }

      // Check if end node is being dragged
      if (connection.endNodeId) {
        const draggedEnd = draggedNodePositions.find(pos => pos.id === connection.endNodeId);
        if (draggedEnd) {
          endPos = { x: draggedEnd.x, y: draggedEnd.y };
        }
      }

      // Generate the path for the connection
      const path = connectionLine(startPos, endPos);

      return {
        ...connection,
        points: path
      };
    });

    setConnections(updatedConnections);
  }, [draggedNodePositions, nodes]);

  // Monitor nodes state changes and immediately save to localStorage
  useEffect(() => {
    // Skip initial render or if we're in middle of another operation
    if (Object.keys(nodes).length === 0 || draggedNodePositions.length > 0) return;
    
    // Create a deep copy of nodes to ensure all properties are explicitly set
    const nodesToSave = { ...nodes };
    
    // Ensure width, height and rotation are explicitly set for ALL nodes
    Object.entries(nodesToSave).forEach(([id, node]) => {
      // Make sure there are never any undefined values
      if (node.width === undefined) nodesToSave[id] = { ...node, width: NODE_RADIUS * 2 };
      if (node.height === undefined) nodesToSave[id] = { ...nodesToSave[id], height: NODE_RADIUS * 2 };
      if (node.rotation === undefined) nodesToSave[id] = { ...nodesToSave[id], rotation: 0 };
    });
    
    // Direct save to localStorage
    if (typeof window !== 'undefined') {
      try {
        const diagramData: DiagramData = {
          nodes: nodesToSave,
          connections,
          viewState: {
            x: stageX,
            y: stageY,
            scale: stageScale
          },
          lastModified: Date.now()
        };
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(diagramData));
        console.log('Saved diagram state after nodes changed:', Object.keys(nodesToSave).length);
      } catch (error) {
        console.error('Error in direct localStorage save:', error);
      }
    }
  }, [nodes, connections, stageX, stageY, stageScale, draggedNodePositions.length]);

  // Save diagram data whenever nodes or connections change
  useEffect(() => {
    // Don't save during dragging operations (too many updates)
    if (draggedNodePositions.length > 0) return;

    saveDiagramToLocalStorage(nodes, connections);
  }, [nodes, connections, draggedNodePositions.length, saveDiagramToLocalStorage]);

  // Also save diagram when view state changes (less frequently)
  useEffect(() => {
    // Debounce the view state changes to avoid excessive saves
    const saveTimer = setTimeout(() => {
      saveDiagramToLocalStorage(nodes, connections);
    }, 1000); // Wait 1 second after last view change

    return () => clearTimeout(saveTimer);
  }, [stageX, stageY, stageScale, nodes, connections, saveDiagramToLocalStorage]);

  // Handle Stage Mouse Down - Start canvas dragging or add new node
  const handleStageMouseDown = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    // Close any open label editing
    if (editingLabel) {
      setEditingLabel(null);
    }

    // Only handle clicks directly on the stage (canvas), not on nodes/elements
    if (e.target !== stageRef.current) return;

    const stage = stageRef.current;
    if (!stage) return;

    // Get pointer position
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    // Left click behavior depends on the current mode
    if (e.evt.button === 0) {
      if (interactionMode === 'add') {
        // In add mode, left click adds a new node
        const id = uuidv4();
        setNodes((prevNodes) => ({
          ...prevNodes,
          [id]: {
            x: (pointerPos.x - stageX) / stageScale,
            y: (pointerPos.y - stageY) / stageScale,
            label: `Node ${Object.keys(prevNodes).length + 1}`,
            shape: currentNodeShape,
            fill: currentNodeColor
          },
        }));
      } else if (interactionMode === 'default') {
        // In default mode, left click initiates canvas dragging
        setIsCanvasDragging(true);
        setLastPointerPosition(pointerPos);
        document.body.style.cursor = 'grabbing';
      }
    }
    // Right click still adds nodes (legacy behavior)
    else if (e.evt.button === 2) {
      const id = uuidv4();
      setNodes((prevNodes) => ({
        ...prevNodes,
        [id]: {
          x: (pointerPos.x - stageX) / stageScale,
          y: (pointerPos.y - stageY) / stageScale,
          label: `Node ${Object.keys(prevNodes).length + 1}`,
          shape: currentNodeShape,
          fill: currentNodeColor
        },
      }));

      // Clear any connection source selection when adding a new node
      setConnectionSourceId(null);
    }
  }, [editingLabel, interactionMode, stageX, stageY, stageScale, currentNodeShape, currentNodeColor]);

  // Handle Stage Mouse Move - For canvas dragging
  const handleStageMouseMove = useCallback((e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isCanvasDragging || !lastPointerPosition) return;

    const stage = stageRef.current;
    if (!stage) return;

    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    // Calculate how far the pointer has moved
    const dx = pointerPos.x - lastPointerPosition.x;
    const dy = pointerPos.y - lastPointerPosition.y;

    // Move the stage by that amount
    setStageX(stageX + dx);
    setStageY(stageY + dy);

    // Update the last position
    setLastPointerPosition(pointerPos);
  }, [isCanvasDragging, lastPointerPosition, stageX, stageY]);

  // Handle Stage Mouse Up - Finish canvas dragging
  const handleStageMouseUp = useCallback(() => {
    if (isCanvasDragging) {
      setIsCanvasDragging(false);
      setLastPointerPosition(null);
      document.body.style.cursor = 'default';
    }
  }, [isCanvasDragging]);

  // Ensure canvas drag ends if mouse leaves window
  useEffect(() => {
    const handleMouseUp = () => {
      if (isCanvasDragging) {
        setIsCanvasDragging(false);
        setLastPointerPosition(null);
        document.body.style.cursor = 'default';
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isCanvasDragging]);

  // Handle wheel event for zooming
  const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
    // Only zoom when Ctrl (Windows/Linux) or Cmd (Mac) key is pressed
    const isCtrlCmdPressed = e.evt.ctrlKey || e.evt.metaKey;

    // If Ctrl/Cmd is not pressed, don't zoom - allow normal scrolling
    if (!isCtrlCmdPressed) {
      return;
    }

    e.evt.preventDefault();

    const stage = stageRef.current;
    if (!stage) return;

    const oldScale = stageScale;
    const pointerPos = stage.getPointerPosition();
    if (!pointerPos) return;

    const mousePointTo = {
      x: (pointerPos.x - stageX) / oldScale,
      y: (pointerPos.y - stageY) / oldScale,
    };

    // How much we zoom by on each wheel event
    const zoomAmount = e.evt.deltaY < 0 ? 1.1 : 0.9;
    const newScale = Math.max(0.1, oldScale * zoomAmount);

    setStageScale(newScale);

    // Adjust stage position so the point under mouse stays in the same position
    setStageX(pointerPos.x - mousePointTo.x * newScale);
    setStageY(pointerPos.y - mousePointTo.y * newScale);
  }, [stageScale, stageX, stageY]);

  // Handle node drag move - update connections in real-time
  const handleNodeDragMove = useCallback((id: string, x: number, y: number) => {
    setDraggedNodePositions(prev => {
      const existing = prev.findIndex(item => item.id === id);
      if (existing !== -1) {
        const newPositions = [...prev];
        newPositions[existing] = { id, x, y };
        return newPositions;
      }
      return [...prev, { id, x, y }];
    });
  }, []);

  // Handle node drag end - update node positions and clear dragged state
  const handleNodeDragEnd = useCallback(() => {
    setDraggedNodePositions(prevPositions => {
      // Update the actual node positions with the dragged positions
      setNodes(prevNodes => {
        const updatedNodes = { ...prevNodes };

        prevPositions.forEach(draggedPos => {
          if (updatedNodes[draggedPos.id]) {
            updatedNodes[draggedPos.id] = {
              ...updatedNodes[draggedPos.id],
              x: draggedPos.x,
              y: draggedPos.y,
            };
          }
        });

        return updatedNodes;
      });

      // Clear the dragged positions
      return [];
    });
  }, []);

  // Handle node click - select/deselect node
  const handleNodeClick = useCallback((id: string, shiftKey: boolean = false) => {
    // Check if Shift key is pressed for multi-select
    if (shiftKey) {
      // Toggle this node in multi-selection
      setMultiSelectedNodeIds(prev => {
        const newSelection = new Set(prev);
        if (newSelection.has(id)) {
          newSelection.delete(id);
        } else {
          newSelection.add(id);
        }
        return newSelection;
      });
    } else {
      // Clear multi-selection if normal click
      setMultiSelectedNodeIds(new Set());
      // Set as primary selected node
      setSelectedNodeId(prevId => prevId === id ? null : id);
    }

    // In connect mode, handle connection creation
    if (interactionMode === 'connect') {
      if (connectionSourceId === null) {
        // First click - select as source
        setConnectionSourceId(id);
      } else if (connectionSourceId !== id) {
        // Second click on a different node - create connection
        const newConnection: Connection = {
          id: uuidv4(),
          startNodeId: connectionSourceId,
          endNodeId: id
        };

        setConnections(prevConnections => [
          ...prevConnections,
          newConnection
        ]);

        // Keep the current target as the new source for chaining connections
        setConnectionSourceId(id);
      } else {
        // Second click on the same node - cancel connection
        setConnectionSourceId(null);
      }
    }
  }, [connectionSourceId, interactionMode]);

  // Handle double-click on a node
  const handleNodeDoubleClick = useCallback((id: string) => {
    // Start editing the label when double-clicking any part of the node
    const node = nodes[id];
    if (!node) return;

    // Calculate position for the edit input
    const stageInstance = stageRef.current;
    if (!stageInstance) return;

    const position = {
      x: (node.x * stageScale) + stageX,
      y: (node.y * stageScale) + NODE_RADIUS + stageY
    };

    setEditingLabel({
      id,
      position,
      value: node.label
    });
  }, [nodes, stageScale, stageX, stageY]);

  // Handle starting label editing
  const handleLabelDoubleClick = useCallback((nodeId: string, e: Konva.KonvaEventObject<MouseEvent>) => {
    e.evt.preventDefault();
    e.evt.stopPropagation();

    const node = nodes[nodeId];
    if (!node) return;

    // Calculate position for the edit input
    const stageInstance = stageRef.current;
    if (!stageInstance) return;

    const stage = stageInstance.getStage();
    const position = {
      x: (node.x * stageScale) + stageX,
      y: (node.y * stageScale) + NODE_RADIUS + stageY
    };

    // Set editing state
    setEditingLabel({
      id: nodeId,
      position,
      value: node.label
    });

    // Also select the node we're editing
    setSelectedNodeId(nodeId);
  }, [nodes, stageScale, stageX, stageY]);

  // Handle saving a label after editing
  const handleSaveLabel = useCallback((id: string, newValue: string) => {
    setNodes(prevNodes => ({
      ...prevNodes,
      [id]: {
        ...prevNodes[id],
        label: newValue || prevNodes[id].label // Fallback to previous if empty
      }
    }));

    // Clear editing state
    setEditingLabel(null);

    // Maintain selection on this node to prevent immediate dragging
    // User must explicitly click elsewhere to start dragging again
  }, []);

  // Handle cancel label editing
  const handleCancelLabelEdit = useCallback(() => {
    setEditingLabel(null);
    // Maintain selection to prevent immediate dragging
  }, []);

  // Handle delete key for deleting selected node(s)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete') {
        // If we have multi-selected nodes, delete them
        if (multiSelectedNodeIds.size > 0) {
          handleDeleteMultipleSelected();
        }
        // Otherwise use existing single selection delete
        else if (selectedNodeId) {
          handleDeleteSelected();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedNodeId, multiSelectedNodeIds]);

  // Handle deleting a connection when right-clicked
  const handleConnectionRightClick = useCallback((id: string) => {
    setConnections(prevConnections =>
      prevConnections.filter(conn => conn.id !== id)
    );
  }, []);

  // Determine cursor style based on interaction mode
  const getCursorStyle = useCallback(() => {
    if (isCanvasDragging) return 'grabbing';

    switch (interactionMode) {
      case 'add':
        return 'crosshair';
      case 'connect':
        return 'cell';
      default:
        return 'grab';
    }
  }, [interactionMode, isCanvasDragging]);

  // Render guidance message based on interaction mode
  const renderGuidanceMessage = () => {
    switch (interactionMode) {
      case 'add':
        return (
          <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontSize: '14px',
          }}>
            Click anywhere on the canvas to add a new element
          </div>
        );
      case 'connect':
        return (
          <div style={{
            position: 'fixed',
            bottom: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: '4px',
            fontSize: '14px',
          }}>
            {connectionSourceId
              ? 'Now click on a target element to create a connection'
              : 'Click on a source element to start a connection'}
          </div>
        );
      default:
        return null;
    }
  };

  // Handle context menu to prevent the browser's default menu
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault(); // Prevent default context menu

    // Additional context menu options based on selected nodes
    if (multiSelectedNodeIds.size > 1) {
      // Show multi-selection context menu options
      // (This could be implemented with a custom context menu)
    }
  }, [multiSelectedNodeIds]);

  // Handlers for shape and color selection
  const handleShapeSelect = useCallback((shape: NodeShape) => {
    setCurrentNodeShape(shape);
  }, []);

  const handleColorSelect = useCallback((color: string) => {
    setCurrentNodeColor(color);
  }, []);

  // Handle node resize with immediate localStorage update
  const handleNodeResize = useCallback((id: string, width: number, height: number) => {
    console.log('handleNodeResize called:', { id, width, height });
    
    // Update node state
    setNodes(prevNodes => {
      if (!prevNodes[id]) return prevNodes;
      
      // Create updated node and store in a variable for immediate saving
      const updatedNodes = {
        ...prevNodes,
        [id]: {
          ...prevNodes[id],
          width,
          height
        }
      };
      
      // IMPORTANT: Save immediately to localStorage before React batches updates
      try {
        const diagramData = {
          nodes: updatedNodes,
          connections,
          viewState: {
            x: stageX,
            y: stageY,
            scale: stageScale
          },
          lastModified: Date.now()
        };
        
        // Direct localStorage save without going through the debounced function
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(diagramData));
          console.log('Direct save to localStorage after resize:', {
            id, width, height,
            node: updatedNodes[id]
          });
        }
      } catch (error) {
        console.error('Error saving after resize:', error);
      }
      
      return updatedNodes;
    });
  }, [connections, stageX, stageY, stageScale]);

  // Handle node rotation with immediate localStorage update
  const handleNodeRotate = useCallback((id: string, rotation: number) => {
    // Update node state
    setNodes(prevNodes => {
      if (!prevNodes[id]) return prevNodes;
      
      // Create updated nodes and store in a variable for immediate saving
      const updatedNodes = {
        ...prevNodes,
        [id]: {
          ...prevNodes[id],
          rotation
        }
      };
      
      // IMPORTANT: Save immediately to localStorage before React batches updates
      try {
        const diagramData = {
          nodes: updatedNodes,
          connections,
          viewState: {
            x: stageX,
            y: stageY,
            scale: stageScale
          },
          lastModified: Date.now()
        };
        
        // Direct localStorage save without going through the debounced function
        if (typeof window !== 'undefined') {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(diagramData));
          console.log('Direct save to localStorage after rotation:', {
            id, rotation,
            node: updatedNodes[id]
          });
        }
      } catch (error) {
        console.error('Error saving after rotation:', error);
      }
      
      return updatedNodes;
    });
  }, [connections, stageX, stageY, stageScale]);

  // Render the infinite canvas and UI elements
  return (
    <div onContextMenu={handleContextMenu}>
      <Stage
        ref={stageRef}
        width={stageSize.width}
        height={stageSize.height}
        x={stageX}
        y={stageY}
        scaleX={stageScale}
        scaleY={stageScale}
        onMouseDown={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onWheel={handleWheel}
        onClick={handleStageClick}
        style={{ cursor: getCursorStyle(), backgroundColor: '#ffffff' }}
      >
        <Layer>
          {/* Render Connections */}
          {connections.map(connection => {
            // Only render connections where both nodes exist
            if (!nodes[connection.startNodeId] || (connection.endNodeId && !nodes[connection.endNodeId])) {
              return null;
            }

            let path;

            // If connection has predefined points, use those
            if (connection.points) {
              path = connection.points;
            } else if (connection.endNodeId) {
              // Calculate connection between two nodes using proper edge points
              const { sourcePoint, targetPoint } = calculateConnectionPoints(
                nodes[connection.startNodeId],
                nodes[connection.endNodeId]
              );

              path = connectionLine(sourcePoint, targetPoint);
            } else {
              // Connection to a specific point (not a node)
              // Use center point of source node
              path = connectionLine(
                { x: nodes[connection.startNodeId].x, y: nodes[connection.startNodeId].y },
                connection.end || { x: 0, y: 0 }
              );
            }

            return (
              <ConnectionLine
                key={connection.id}
                id={connection.id}
                path={path}
                onRightClick={handleConnectionRightClick}
              />
            );
          })}

          {/* Render Nodes */}
          {Object.entries(nodes).map(([id, node]) => {
            // Check if node is being dragged
            const draggedNode = draggedNodePositions.find(pos => pos.id === id);
            const nodeX = draggedNode ? draggedNode.x : node.x;
            const nodeY = draggedNode ? draggedNode.y : node.y;

            // Check if node is selected (primary selection or multi-selected)
            const isSelected = selectedNodeId === id || multiSelectedNodeIds.has(id);

            return (
              <CanvasNode
                key={id}
                id={id}
                x={nodeX}
                y={nodeY}
                label={node.label}
                shape={node.shape}
                fill={node.fill}
                width={node.width}
                height={node.height}
                rotation={node.rotation}
                isSelected={isSelected}
                isConnectionSource={connectionSourceId === id}
                draggable={!editingLabel || editingLabel.id !== id}
                onDragMove={handleNodeDragMove}
                onDragEnd={handleNodeDragEnd}
                onClick={handleNodeClick}
                onDoubleClick={handleNodeDoubleClick}
                onLabelDoubleClick={handleLabelDoubleClick}
                onResize={handleNodeResize}
                onRotate={handleNodeRotate}
              />
            );
          })}
        </Layer>
      </Stage>

      {/* Floating Action Menu */}
      <FloatingActionMenu
        currentMode={interactionMode}
        onModeChange={handleModeChange}
        hasSelection={selectedNodeId !== null || multiSelectedNodeIds.size > 0}
        onDeleteSelected={multiSelectedNodeIds.size > 0 ? handleDeleteMultipleSelected : handleDeleteSelected}
      />

      {/* Shape & Color Picker (only shown in add mode) */}
      {interactionMode === 'add' && (
        <ShapeColorPicker
          selectedShape={currentNodeShape}
          onShapeSelect={handleShapeSelect}
          selectedColor={currentNodeColor}
          onColorSelect={handleColorSelect}
        />
      )}

      {/* Label Editing UI */}
      {editingLabel && (
        <EditableLabel
          id={editingLabel.id}
          position={editingLabel.position}
          value={editingLabel.value}
          onSave={handleSaveLabel}
          onCancel={handleCancelLabelEdit}
        />
      )}

      {/* Guidance Messages */}
      {renderGuidanceMessage()}

      {/* Shortcuts Help Modal */}
      <ShortcutsHelp
        shortcuts={shortcuts}
        isOpen={showShortcutsHelp}
        onClose={() => setShowShortcutsHelp(false)}
      />

      {/* Shortcuts hint button */}
      <button
        className="shortcuts-help-button"
        onClick={toggleShortcutsHelp}
        title="Keyboard Shortcuts (Press ?)"
      >
        ?
      </button>

      <style jsx>{`
        .shortcuts-help-button {
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background-color: #3498db;
          color: white;
          font-size: 18px;
          font-weight: bold;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 2px 5px rgba(0,0,0,0.2);
          z-index: 100;
        }
        
        .shortcuts-help-button:hover {
          background-color: #2980b9;
        }
      `}</style>
    </div>
  );
};

export default InfiniteCanvas;
