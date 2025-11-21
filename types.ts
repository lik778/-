export enum ToolType {
  SELECT = 'SELECT',
  WALL = 'WALL',
  FURNITURE = 'FURNITURE',
  TEXT = 'TEXT'
}

export interface FurnitureItem {
  id: string;
  name: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  color: string;
  icon?: string; // Placeholder for icon name
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}

export interface RenderSettings {
  style: string;
  lighting: string;
  quality: 'SD' | 'HD' | '4K';
}

export const FURNITURE_LIBRARY = [
  { id: 'sofa-1', name: '现代简约沙发', type: 'sofa', width: 120, height: 60, color: '#64748b' },
  { id: 'table-1', name: '实木咖啡桌', type: 'table', width: 60, height: 40, color: '#a05a2c' },
  { id: 'bed-1', name: '双人床 (大号)', type: 'bed', width: 100, height: 140, color: '#e2e8f0' },
  { id: 'plant-1', name: '室内盆栽', type: 'plant', width: 30, height: 30, color: '#16a34a' },
  { id: 'tv-unit', name: '电视柜', type: 'storage', width: 100, height: 30, color: '#1e293b' },
  { id: 'rug-1', name: '客厅地毯', type: 'rug', width: 150, height: 100, color: '#cbd5e1' },
];