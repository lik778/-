import React, { useState } from 'react';
import { Search, Sofa, BedDouble, Tv, Flower2, Grid, ChevronRight } from 'lucide-react';
import { FURNITURE_LIBRARY, FurnitureItem } from '../types';

interface SidebarProps {
  onAddItem: (item: Partial<FurnitureItem>) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onAddItem }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', icon: Grid, label: '全部' },
    { id: 'sofa', icon: Sofa, label: '客厅' },
    { id: 'bed', icon: BedDouble, label: '卧室' },
    { id: 'storage', icon: Tv, label: '储物' },
    { id: 'plant', icon: Flower2, label: '装饰' },
  ];

  const filteredItems = activeCategory === 'all' 
    ? FURNITURE_LIBRARY 
    : FURNITURE_LIBRARY.filter(item => item.type === activeCategory);

  return (
    <aside className="w-80 bg-white border-r border-gray-200 flex flex-col h-full z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text" 
            placeholder="搜索模型素材..." 
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 py-3 overflow-x-auto scrollbar-hide border-b border-gray-100">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
              activeCategory === cat.id 
                ? 'bg-gray-900 text-white shadow-md' 
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <cat.icon size={12} />
            {cat.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-3">
          {filteredItems.map((item) => (
            <div 
              key={item.id}
              className="group relative bg-gray-50 rounded-xl p-3 border border-transparent hover:border-blue-200 hover:bg-white hover:shadow-lg hover:shadow-blue-900/5 transition-all cursor-pointer"
              onClick={() => onAddItem(item)}
            >
              <div className="aspect-square rounded-lg bg-white border border-gray-100 mb-2 flex items-center justify-center overflow-hidden relative">
                {/* Simulated Preview */}
                <div 
                    className="w-12 h-8 rounded shadow-sm opacity-80 group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: item.color }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
              </div>
              <h4 className="text-xs font-semibold text-gray-700 truncate">{item.name}</h4>
              <p className="text-[10px] text-gray-400 mt-0.5">
                {item.width} x {item.height}cm
              </p>
              
              <button className="absolute right-2 bottom-2 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0 shadow-lg shadow-blue-600/30">
                <ChevronRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;