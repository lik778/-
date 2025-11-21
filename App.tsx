import React, { useState } from 'react';
import { HashRouter } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CanvasEditor from './components/CanvasEditor';
import PropertiesPanel from './components/PropertiesPanel';
import { FurnitureItem } from './types';

const App: React.FC = () => {
  const [items, setItems] = useState<FurnitureItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleAddItem = (template: Partial<FurnitureItem>) => {
    const newItem: FurnitureItem = {
      id: `item-${Date.now()}`,
      name: template.name || '新物品',
      type: template.type || 'misc',
      x: 0,
      y: 0,
      width: template.width || 50,
      height: template.height || 50,
      rotation: 0,
      color: template.color || '#cbd5e1',
    };
    setItems(prev => [...prev, newItem]);
    setSelectedId(newItem.id);
  };

  const handleUpdateItem = (id: string, updates: Partial<FurnitureItem>) => {
    setItems(prev => prev.map(item => 
      item.id === id ? { ...item, ...updates } : item
    ));
  };

  const handleDeleteItem = (id: string) => {
    setItems(prev => prev.filter(item => item.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleExport = () => {
      // Simple JSON export for demo
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(items));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href",     dataStr);
      downloadAnchorNode.setAttribute("download", "neospace_design.json");
      document.body.appendChild(downloadAnchorNode); // required for firefox
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
  };

  const selectedItem = items.find(i => i.id === selectedId) || null;

  return (
    <HashRouter>
      <div className="flex flex-col h-screen w-screen bg-gray-50 overflow-hidden">
        <Header onExport={handleExport} />
        <main className="flex-1 flex overflow-hidden">
          <Sidebar onAddItem={handleAddItem} />
          <CanvasEditor 
            items={items} 
            selectedId={selectedId}
            onSelect={setSelectedId}
            onUpdateItem={handleUpdateItem}
          />
          <PropertiesPanel 
            selectedItem={selectedItem}
            items={items}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        </main>
        
        {/* Mobile Warning Overlay */}
        <div className="lg:hidden fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6 text-center">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-xs">
                <h3 className="font-bold text-lg mb-2">建议使用桌面端</h3>
                <p className="text-gray-600 text-sm">为了获得最佳设计体验，请使用大屏幕设备。此工具针对桌面端进行了优化。</p>
                <button 
                    onClick={(e) => {
                        const overlay = (e.target as HTMLElement).closest('.fixed');
                        if(overlay) overlay.classList.add('hidden');
                    }}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
                >
                    继续使用
                </button>
            </div>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;