import React from 'react';
import { Box, Download, Layers, Layout, Play, Settings, User } from 'lucide-react';

const Header: React.FC<{ onExport: () => void }> = ({ onExport }) => {
  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 z-20 relative shadow-sm">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30">
            N
          </div>
          <span className="font-bold text-lg tracking-tight text-gray-800">NeoSpace 酷家乐</span>
        </div>
        
        <nav className="hidden md:flex items-center gap-1">
          <button className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-2">
            <Layout size={16} /> 文件
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-2">
            <Layers size={16} /> 视图
          </button>
          <button className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-colors flex items-center gap-2">
            <Settings size={16} /> 设置
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-3">
        <button 
            onClick={onExport}
            className="hidden sm:flex items-center gap-2 px-4 py-1.5 bg-gray-100 text-gray-700 rounded-full text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          <Download size={16} />
          导出户型
        </button>
        <button className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full text-sm font-medium hover:shadow-lg hover:shadow-blue-500/30 transition-all">
          <Box size={16} />
          <span>会员版</span>
        </button>
        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 ml-2 cursor-pointer hover:bg-gray-300">
          <User size={18} />
        </div>
      </div>
    </header>
  );
};

export default Header;