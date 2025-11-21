import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Wand2, X, Send, Image as ImageIcon, Loader2, Sliders } from 'lucide-react';
import { FurnitureItem, ChatMessage } from '../types';
import { generateDesignAdvice, generateRoomRender } from '../services/geminiService';

interface PropertiesPanelProps {
  selectedItem: FurnitureItem | null;
  items: FurnitureItem[];
  onUpdateItem: (id: string, updates: Partial<FurnitureItem>) => void;
  onDeleteItem: (id: string) => void;
}

const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ selectedItem, items, onUpdateItem, onDeleteItem }) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'ai'>('ai');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "你好！我是 NeoSpace AI 设计助手。我可以帮你构思布局、配色方案，或者生成 3D 效果图。有什么可以帮你的吗？" }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [renderUrl, setRenderUrl] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Auto switch to properties if item selected
  useEffect(() => {
    if (selectedItem) {
      setActiveTab('properties');
    }
  }, [selectedItem]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMsg = inputValue;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInputValue('');
    setIsGenerating(true);

    try {
        // Check if user wants a render using Chinese or English keywords
        const lowerMsg = userMsg.toLowerCase();
        if (lowerMsg.includes('render') || lowerMsg.includes('渲染') || lowerMsg.includes('效果图') || lowerMsg.includes('图片')) {
             const renderPrompt = userMsg;
             setMessages(prev => [...prev, { role: 'model', text: "好的，正在为您生成高清渲染图，这大约需要 10-15 秒，请稍候...", isLoading: true }]);
             
             const imageUrl = await generateRoomRender(items, renderPrompt);
             
             if (imageUrl) {
                setRenderUrl(imageUrl);
                setMessages(prev => prev.filter(m => !m.isLoading).concat({ role: 'model', text: "渲染完成！您可以在上方预览效果图。" }));
             } else {
                setMessages(prev => prev.filter(m => !m.isLoading).concat({ role: 'model', text: "这次生成图片失败了，请重试。" }));
             }
        } else {
            // Normal text chat
            const advice = await generateDesignAdvice(messages.map(m => m.text), items, userMsg);
            setMessages(prev => [...prev, { role: 'model', text: advice }]);
        }
    } catch (e) {
        setMessages(prev => [...prev, { role: 'model', text: "出错了，请检查网络或 API Key。" }]);
    } finally {
        setIsGenerating(false);
    }
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 flex flex-col h-full shadow-[-4px_0_24px_rgba(0,0,0,0.02)]">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('properties')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'properties' 
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/50' 
                : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Sliders size={16} /> 属性设置
        </button>
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'ai' 
                ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50/50' 
                : 'text-gray-500 hover:bg-gray-50'
          }`}
        >
          <Wand2 size={16} /> AI 助手
        </button>
      </div>

      <div className="flex-1 overflow-y-auto bg-gray-50/50">
        {activeTab === 'properties' ? (
          selectedItem ? (
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800 text-lg">{selectedItem.name}</h3>
                <button 
                  onClick={() => onDeleteItem(selectedItem.id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-full transition-colors"
                >
                    <X size={16} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">尺寸 (厘米)</label>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <span className="text-xs text-gray-400 mb-1 block">宽度</span>
                            <input 
                            type="number" 
                            value={selectedItem.width} 
                            onChange={(e) => onUpdateItem(selectedItem.id, { width: Number(e.target.value) })}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md text-sm focus:border-blue-500 outline-none"
                            />
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 mb-1 block">深度</span>
                            <input 
                            type="number" 
                            value={selectedItem.height} 
                            onChange={(e) => onUpdateItem(selectedItem.id, { height: Number(e.target.value) })}
                            className="w-full px-3 py-2 bg-white border border-gray-200 rounded-md text-sm focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">旋转角度</label>
                    <input 
                      type="range" 
                      min="0" 
                      max="360" 
                      value={selectedItem.rotation} 
                      onChange={(e) => onUpdateItem(selectedItem.id, { rotation: Number(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                    <div className="text-right text-xs text-gray-500 mt-1">{selectedItem.rotation}°</div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase mb-1.5">材质颜色</label>
                    <div className="flex gap-2 flex-wrap">
                        {['#64748b', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#a855f7'].map(c => (
                            <button
                                key={c}
                                onClick={() => onUpdateItem(selectedItem.id, { color: c })}
                                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedItem.color === c ? 'border-gray-400 shadow-inner' : 'border-transparent'}`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <Sliders size={48} className="mb-4 opacity-20" />
              <p>请在画布上选择一个家具以编辑属性。</p>
            </div>
          )
        ) : (
          <div className="flex flex-col h-full">
            {/* Render Preview Area */}
            {renderUrl && (
                <div className="p-4 border-b border-gray-200 bg-white">
                    <div className="relative group rounded-lg overflow-hidden border border-gray-200 shadow-md">
                        <img src={renderUrl} alt="Render" className="w-full h-48 object-cover" />
                        <a 
                            href={renderUrl} 
                            download="render.png"
                            className="absolute bottom-2 right-2 p-2 bg-black/70 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium flex items-center gap-1"
                        >
                            下载图片
                        </a>
                        <button 
                            onClick={() => setRenderUrl(null)} 
                            className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <X size={12} />
                        </button>
                    </div>
                </div>
            )}

            <div className="flex-1 p-4 space-y-4 overflow-y-auto">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-br-sm' 
                      : 'bg-white text-gray-700 border border-gray-200 rounded-bl-sm'
                  }`}>
                    {msg.isLoading ? (
                        <div className="flex items-center gap-2">
                             <Loader2 size={14} className="animate-spin" />
                             <span>思考中...</span>
                        </div>
                    ) : msg.text}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            
            <div className="p-4 bg-white border-t border-gray-200">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="输入设计需求或'渲染效果图'..."
                  disabled={isGenerating}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isGenerating || !inputValue.trim()}
                  className="p-2.5 bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-full hover:shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95"
                >
                  {isGenerating ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertiesPanel;