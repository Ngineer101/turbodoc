import { useHotkeys } from 'react-hotkeys-hook';
import { Node, InteractionMode } from '../types';
import { useEffect, useState } from 'react';

// Define action types for better type checking
type CanvasActions = {
  // Node selection and manipulation
  deleteSelected: () => void;
  selectAll: () => void;
  deselectAll: () => void;
  copy: () => void;
  paste: () => void;
  cut: () => void;
  
  // Canvas navigation
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  resetPan: () => void;
  
  // Mode switching
  setMode: (mode: InteractionMode) => void;
  
  // Undo/Redo
  undo: () => void;
  redo: () => void;
};

// Type for shortcut help display
export type ShortcutHelp = {
  category: string;
  shortcuts: Array<{
    keys: string;
    description: string;
  }>;
};

export const useCanvasKeyboardShortcuts = (
  actions: Partial<CanvasActions>,
  dependencies: {
    nodes?: Record<string, Node>;
    selectedNodeId?: string | null;
    multiSelectedNodeIds?: Set<string>;
    mode?: InteractionMode;
  } = {}
) => {
  const { nodes, selectedNodeId, multiSelectedNodeIds, mode } = dependencies;
  
  // Add a browser check for SSR compatibility
  const [isBrowser, setIsBrowser] = useState(false);
  
  useEffect(() => {
    // This effect will only run on the client
    setIsBrowser(true);
  }, []);
  
  // Define all available shortcuts with descriptive help text
  const shortcuts: ShortcutHelp[] = [
    {
      category: 'Selection',
      shortcuts: [
        { keys: 'Ctrl/⌘ + A', description: 'Select all elements' },
        { keys: 'Esc', description: 'Deselect all elements' },
        { keys: 'Shift + Click', description: 'Multi-select elements' },
      ]
    },
    {
      category: 'Editing',
      shortcuts: [
        { keys: 'Delete/Backspace', description: 'Delete selected elements' },
        { keys: 'Ctrl/⌘ + C', description: 'Copy selected elements' },
        { keys: 'Ctrl/⌘ + V', description: 'Paste elements' },
        { keys: 'Ctrl/⌘ + X', description: 'Cut selected elements' },
      ]
    },
    {
      category: 'Navigation',
      shortcuts: [
        { keys: 'Ctrl/⌘ + +', description: 'Zoom in' },
        { keys: 'Ctrl/⌘ + -', description: 'Zoom out' },
        { keys: 'Ctrl/⌘ + 0', description: 'Reset zoom' },
        { keys: 'Spacebar + Drag', description: 'Pan canvas' },
        { keys: 'Alt/Option + 0', description: 'Reset pan' },
      ]
    },
    {
      category: 'Tools',
      shortcuts: [
        { keys: 'V', description: 'Default tool' },
        { keys: 'C', description: 'Connect tool' },
        { keys: 'A', description: 'Add node tool' },
        { keys: 'D', description: 'Delete tool' },
      ]
    },
    {
      category: 'History',
      shortcuts: [
        { keys: 'Ctrl/⌘ + Z', description: 'Undo' },
        { keys: 'Ctrl/⌘ + Shift + Z, Ctrl/⌘ + Y', description: 'Redo' },
      ]
    },
  ];

  // Create a noop handler for SSR
  const noopHandler = () => {};
  
  // Calculate if we're in an input (only if in browser)
  const isInputActive = isBrowser && 
    typeof document !== 'undefined' && 
    document.activeElement && 
    document.activeElement.matches('input, textarea');
  
  // All hooks must be called unconditionally, 
  // but we can conditionally set the handlers

  // Selection shortcuts
  useHotkeys('ctrl+a, command+a', (e) => {
    if (!isBrowser) return;
    e.preventDefault();
    actions.selectAll?.();
  }, [nodes, isBrowser]);
  
  useHotkeys('esc', () => {
    if (!isBrowser) return;
    actions.deselectAll?.();
  }, [selectedNodeId, multiSelectedNodeIds, isBrowser]);
  
  // Editing shortcuts
  useHotkeys('delete, backspace', () => {
    if (!isBrowser) return;
    actions.deleteSelected?.();
  }, [selectedNodeId, multiSelectedNodeIds, isBrowser]);
  
  useHotkeys('ctrl+c, command+c', () => {
    if (!isBrowser) return;
    actions.copy?.();
  }, [selectedNodeId, multiSelectedNodeIds, nodes, isBrowser]);
  
  useHotkeys('ctrl+v, command+v', () => {
    if (!isBrowser) return;
    actions.paste?.();
  }, [isBrowser]);
  
  useHotkeys('ctrl+x, command+x', () => {
    if (!isBrowser) return;
    actions.cut?.();
  }, [selectedNodeId, multiSelectedNodeIds, nodes, isBrowser]);
  
  // Navigation shortcuts
  useHotkeys('ctrl+=, command+=', (e) => {
    if (!isBrowser) return;
    e.preventDefault();
    actions.zoomIn?.();
  }, [isBrowser]);
  
  useHotkeys('ctrl+-, command+-', (e) => {
    if (!isBrowser) return;
    e.preventDefault();
    actions.zoomOut?.();
  }, [isBrowser]);
  
  useHotkeys('ctrl+0, command+0', () => {
    if (!isBrowser) return;
    actions.resetZoom?.();
  }, [isBrowser]);
  
  useHotkeys('alt+0, option+0', () => {
    if (!isBrowser) return;
    actions.resetPan?.();
  }, [isBrowser]);
  
  // Mode switching shortcuts - pass enabled option
  useHotkeys('v', () => {
    if (!isBrowser) return;
    actions.setMode?.('default');
  }, { enabled: isBrowser && !isInputActive });
  
  useHotkeys('c', () => {
    if (!isBrowser) return;
    actions.setMode?.('connect');
  }, { enabled: isBrowser && !isInputActive });
  
  useHotkeys('a', () => {
    if (!isBrowser) return;
    actions.setMode?.('add');
  }, { enabled: isBrowser && !isInputActive });

  useHotkeys('d', () => {
    if (!isBrowser) return;
    actions.setMode?.('delete');
  }, { enabled: isBrowser && !isInputActive });
  
  // History shortcuts
  useHotkeys('ctrl+z, command+z', () => {
    if (!isBrowser) return;
    actions.undo?.();
  }, [isBrowser]);
  
  useHotkeys('ctrl+shift+z, command+shift+z, ctrl+y, command+y', () => {
    if (!isBrowser) return;
    actions.redo?.();
  }, [isBrowser]);
  
  // Return shortcut help for displaying in UI
  return { shortcuts };
};
