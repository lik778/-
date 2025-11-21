import React, { useRef, useState, useEffect } from 'react';
import { FurnitureItem } from '../types';
import { ZoomIn, ZoomOut, Hand, MousePointer2 } from 'lucide-react';

interface CanvasEditorProps {
  items: FurnitureItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdateItem: (id: string, updates: Partial<FurnitureItem>) => void;
}

const GRID_SIZE = 20;

const CanvasEditor: React.FC<CanvasEditorProps> = ({ items, selectedId, onSelect, onUpdateItem }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [viewBox, setViewBox] = useState({ x: -500, y: -500, w: 2000, h: 2000 });
  const [isDraggingItem, setIsDraggingItem] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 }); // Screen coords
  const [itemStartPos, setItemStartPos] = useState({ x: 0, y: 0 }); // SVG coords

  const getSVGPoint = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { x: 0, y: 0 };
    const point = svgRef.current.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    return point.matrixTransform(svgRef.current.getScreenCTM()?.inverse());
  };

  const handleMouseDown = (e: React.MouseEvent, itemId?: string) => {
    e.stopPropagation();
    const pt = getSVGPoint(e.clientX, e.clientY);

    if (itemId) {
      onSelect(itemId);
      const item = items.find(i => i.id === itemId);
      if (item) {
        setIsDraggingItem(true);
        setDragStart({ x: e.clientX, y: e.clientY });
        setItemStartPos({ x: item.x, y: item.y });
      }
    } else {
      // Pan canvas
      onSelect(null);
      setIsPanning(true);
      setDragStart({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingItem && selectedId) {
      const dx = (e.clientX - dragStart.x) * (viewBox.w / svgRef.current!.clientWidth);
      const dy = (e.clientY - dragStart.y) * (viewBox.h / svgRef.current!.clientHeight);
      
      // Snap to grid
      let newX = itemStartPos.x + dx;
      let newY = itemStartPos.y + dy;
      newX = Math.round(newX / 10) * 10; 
      newY = Math.round(newY / 10) * 10;

      onUpdateItem(selectedId, { x: newX, y: newY });
    } else if (isPanning) {
      const dx = (e.clientX - dragStart.x) * (viewBox.w / svgRef.current!.clientWidth);
      const dy = (e.clientY - dragStart.y) * (viewBox.h / svgRef.current!.clientHeight);
      setViewBox(prev => ({ ...prev, x: prev.x - dx, y: prev.y - dy }));
      setDragStart({ x: e.clientX, y: e.clientY }); // Reset start for smooth panning
    }
  };

  const handleMouseUp = () => {
    setIsDraggingItem(false);
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Zoom centered on mouse roughly
    const scaleFactor = e.deltaY > 0 ? 1.1 : 0.9;
    const newW = viewBox.w * scaleFactor;
    const newH = viewBox.h * scaleFactor;
    
    // Clamp zoom
    if (newW < 200 || newW > 4000) return;

    const dx = (newW - viewBox.w) / 2;
    const dy = (newH - viewBox.h) / 2;

    setViewBox({ x: viewBox.x - dx, y: viewBox.y - dy, w: newW, h: newH });
  };

  return (
    <div className="flex-1 bg-[#f0f2f5] relative overflow-hidden cursor-crosshair">
      
      {/* Toolbar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white p-1.5 rounded-lg shadow-lg border border-gray-200 flex items-center gap-2 z-20">
         <button className="p-2 hover:bg-gray-100 rounded text-gray-600" onClick={() => setViewBox(v => ({...v, w: v.w*0.9, h: v.h*0.9}))}>
            <ZoomIn size={20} />
         </button>
         <div className="w-px h-4 bg-gray-200 mx-1" />
         <button className="p-2 hover:bg-gray-100 rounded text-gray-600" onClick={() => setViewBox(v => ({...v, w: v.w*1.1, h: v.h*1.1}))}>
            <ZoomOut size={20} />
         </button>
         <div className="w-px h-4 bg-gray-200 mx-1" />
         <div className="text-xs font-medium text-gray-500 px-2 select-none">
            比例: 1:{(viewBox.w / 100).toFixed(0)}
         </div>
      </div>

      <svg
        ref={svgRef}
        className="w-full h-full touch-none"
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        onMouseDown={(e) => handleMouseDown(e)}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        <defs>
          <pattern id="grid" width={GRID_SIZE * 5} height={GRID_SIZE * 5} patternUnits="userSpaceOnUse">
            <path d={`M ${GRID_SIZE * 5} 0 L 0 0 0 ${GRID_SIZE * 5}`} fill="none" stroke="#e2e8f0" strokeWidth="2"/>
          </pattern>
          <pattern id="smallGrid" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
             <path d={`M ${GRID_SIZE} 0 L 0 0 0 ${GRID_SIZE}`} fill="none" stroke="#f1f5f9" strokeWidth="1"/>
          </pattern>
        </defs>

        {/* Background Grids */}
        <rect x={viewBox.x} y={viewBox.y} width={viewBox.w} height={viewBox.h} fill="white" />
        <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#smallGrid)" />
        <rect x="-5000" y="-5000" width="10000" height="10000" fill="url(#grid)" />
        
        {/* Origin Axis */}
        <line x1="-5000" y1="0" x2="5000" y2="0" stroke="#94a3b8" strokeWidth="2" />
        <line x1="0" y1="-5000" x2="0" y2="5000" stroke="#94a3b8" strokeWidth="2" />

        {/* Items */}
        {items.map(item => {
          const isSelected = selectedId === item.id;
          return (
            <g 
              key={item.id} 
              transform={`translate(${item.x}, ${item.y}) rotate(${item.rotation})`}
              onMouseDown={(e) => handleMouseDown(e, item.id)}
              style={{ cursor: isDraggingItem && isSelected ? 'grabbing' : 'grab' }}
            >
                {/* Selection Outline */}
                {isSelected && (
                    <rect 
                        x={-item.width/2 - 5} 
                        y={-item.height/2 - 5} 
                        width={item.width + 10} 
                        height={item.height + 10} 
                        fill="none" 
                        stroke="#3b82f6" 
                        strokeWidth="2" 
                        strokeDasharray="5,5"
                        className="animate-pulse"
                    />
                )}

                {/* Item Body */}
                <rect
                    x={-item.width / 2}
                    y={-item.height / 2}
                    width={item.width}
                    height={item.height}
                    fill={item.color}
                    stroke="#334155"
                    strokeWidth="1"
                    className="shadow-sm transition-colors"
                    fillOpacity="0.9"
                />
                
                {/* Orientation Marker */}
                <path 
                    d={`M 0 ${-item.height/2} L 5 ${-item.height/2 + 10} L -5 ${-item.height/2 + 10} Z`} 
                    fill="rgba(255,255,255,0.5)"
                />
            </g>
          );
        })}
      </svg>

      {/* Overlay Instructions */}
      {items.length === 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 p-6 rounded-xl shadow-xl backdrop-blur-sm border border-gray-200 text-center max-w-md pointer-events-none">
            <MousePointer2 className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">开始您的设计</h2>
            <p className="text-gray-500">从左侧侧边栏拖拽家具到画布上。使用右侧的 AI 助手获取灵感！</p>
        </div>
      )}
    </div>
  );
};

export default CanvasEditor;