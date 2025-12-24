import React from 'react';
import { Persona } from '../types';
import { Bot, MessageSquare, Plus, X, Settings, Edit2 } from 'lucide-react';

interface SidebarProps {
  personas: Persona[];
  activePersonas: string[];
  togglePersona: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
  onEditPersona: (persona: Persona) => void;
  onAddPersona: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  personas, 
  activePersonas, 
  togglePersona,
  isOpen,
  onClose,
  onEditPersona,
  onAddPersona
}) => {
  return (
    <>
      {/* Mobile overlay */}
      <div 
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity lg:hidden ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Sidebar Panel */}
      <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-gray-900 border-r border-gray-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-auto flex flex-col ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        
        <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/50 backdrop-blur-sm sticky top-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Bot className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">OmniTalk</h1>
          </div>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
          <div>
            <div className="flex justify-between items-center mb-4 px-2">
                <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                角色列表
                </h2>
            </div>
            
            <div className="space-y-3">
              {personas.map((persona) => {
                const isActive = activePersonas.includes(persona.id);
                const activeClass = isActive 
                  ? "bg-gray-800 border-indigo-500/50 shadow-lg shadow-indigo-500/10" 
                  : "bg-gray-900/50 border-gray-800 hover:border-gray-700 opacity-70 hover:opacity-100";
                
                return (
                  <div 
                    key={persona.id}
                    className={`group relative p-3 rounded-xl border transition-all duration-200 ${activeClass}`}
                  >
                    <div 
                        className="flex items-start gap-3 cursor-pointer"
                        onClick={() => togglePersona(persona.id)}
                    >
                      <div className="text-2xl pt-1 grayscale-0 group-hover:scale-110 transition-transform">
                        {persona.avatar}
                      </div>
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex justify-between items-center mb-1">
                          <h3 className={`text-sm font-medium truncate ${isActive ? 'text-gray-100' : 'text-gray-400'}`}>
                            {persona.name}
                          </h3>
                          {isActive && (
                            <span className="flex h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 line-clamp-1">
                          {persona.role}
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500 border border-gray-700">
                                {persona.model.replace('gemini-', '').replace('-preview', '')}
                            </span>
                            {persona.customApiKey && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-yellow-900/30 text-yellow-500 border border-yellow-800/50">
                                    KEY
                                </span>
                            )}
                        </div>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="absolute top-2 right-2 flex flex-col gap-2">
                         {/* Toggle Indicator */}
                        <div 
                            className={`w-5 h-5 rounded-full border border-gray-600 flex items-center justify-center transition-colors cursor-pointer ${isActive ? 'bg-indigo-600 border-indigo-500' : 'bg-transparent hover:border-gray-400'}`}
                            onClick={(e) => { e.stopPropagation(); togglePersona(persona.id); }}
                        >
                            {isActive && <span className="text-[10px] text-white">✓</span>}
                        </div>
                        
                        {/* Edit Button */}
                        <button 
                            className="text-gray-600 hover:text-white p-0.5"
                            onClick={(e) => { e.stopPropagation(); onEditPersona(persona); }}
                            title="設定角色與 Key"
                        >
                            <Settings size={14} />
                        </button>
                    </div>
                  </div>
                );
              })}
            </div>
            
            <button 
                onClick={onAddPersona}
                className="w-full mt-4 py-3 border-2 border-dashed border-gray-700 rounded-xl text-gray-500 hover:text-white hover:border-gray-500 hover:bg-gray-800/50 transition-all flex items-center justify-center gap-2 text-sm font-medium"
            >
                <Plus size={16} />
                新增自訂角色
            </button>
          </div>
          
          <div className="px-2">
            <div className="p-4 rounded-lg bg-indigo-900/20 border border-indigo-500/20">
              <div className="flex items-center gap-2 mb-2 text-indigo-400">
                <MessageSquare size={16} />
                <span className="text-xs font-bold">多模型與 Key 支援</span>
              </div>
              <p className="text-xs text-indigo-200/70 leading-relaxed">
                您可以點擊齒輪圖示設定該角色的專屬 <strong>API Key</strong> 與 <strong>AI 模型</strong>。這允許您模擬不同的帳號 (如 Account A, B) 或使用不同的模型能力。
              </p>
            </div>
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-800">
           <div className="text-xs text-center text-gray-600">
             Powered by Google Gemini
           </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;