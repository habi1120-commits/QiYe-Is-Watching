import React, { useState, useEffect } from 'react';
import { Persona } from '../types';
import { AVAILABLE_MODELS, AVAILABLE_COLORS, DEFAULT_GEMINI_MODEL } from '../constants';
import { X, Save, Trash2 } from 'lucide-react';

interface PersonaFormProps {
  initialPersona?: Persona | null;
  onSave: (persona: Persona) => void;
  onCancel: () => void;
  onDelete?: (id: string) => void;
}

const PersonaForm: React.FC<PersonaFormProps> = ({ initialPersona, onSave, onCancel, onDelete }) => {
  const [formData, setFormData] = useState<Persona>({
    id: '',
    name: '',
    role: '',
    avatar: '🤖',
    color: 'indigo',
    description: '',
    systemInstruction: '',
    model: DEFAULT_GEMINI_MODEL,
    customApiKey: ''
  });

  useEffect(() => {
    if (initialPersona) {
      setFormData({ ...initialPersona });
    } else {
      // Reset for new entry
      setFormData({
        id: Date.now().toString(),
        name: '新角色',
        role: '助手',
        avatar: '🤖',
        color: 'indigo',
        description: '一個樂於助人的 AI 助手。',
        systemInstruction: '你是一個樂於助人的 AI 助手，請用繁體中文回答。',
        model: DEFAULT_GEMINI_MODEL,
        customApiKey: ''
      });
    }
  }, [initialPersona]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">
            {initialPersona ? '編輯角色' : '建立新角色'}
          </h2>
          <button onClick={onCancel} className="text-gray-400 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">名稱</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="例如：智者"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 mb-1">角色定位 (Role)</label>
                <input
                  type="text"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="例如：哲學分析"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                 <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-400 mb-1">頭像 (Emoji)</label>
                    <input
                      type="text"
                      name="avatar"
                      value={formData.avatar}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-center text-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                 </div>
                 <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-400 mb-1">主題色</label>
                    <select
                      name="color"
                      value={formData.color}
                      onChange={handleChange}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      {AVAILABLE_COLORS.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                 </div>
              </div>
              
              <div>
                 <label className="block text-xs font-semibold text-gray-400 mb-1">模型選擇</label>
                 <select
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                 >
                    {AVAILABLE_MODELS.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                 </select>
              </div>
            </div>
          </div>

          <div>
             <label className="block text-xs font-semibold text-gray-400 mb-1">API Key (選填)</label>
             <input
               type="password"
               name="customApiKey"
               value={formData.customApiKey || ''}
               onChange={handleChange}
               className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-600 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono text-sm"
               placeholder="若留空則使用系統預設 Key。可輸入不同帳號的 Key。"
             />
             <p className="text-[10px] text-gray-500 mt-1">此 Key 僅存於您的瀏覽器記憶體中，重新整理後需重新輸入（若未實作持久化）。可用於模擬「不同帳號」。</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-400 mb-1">角色描述 (顯示於側邊欄)</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-indigo-400 mb-1">系統指令 (System Instruction) - 核心設定</label>
            <textarea
              name="systemInstruction"
              value={formData.systemInstruction}
              onChange={handleChange}
              required
              rows={6}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono text-sm leading-relaxed"
              placeholder="詳細描述該角色的個性、說話方式、專業領域等..."
            />
          </div>

        </form>

        <div className="p-6 border-t border-gray-800 flex justify-between bg-gray-900/50 rounded-b-2xl">
          {initialPersona && onDelete ? (
            <button
              type="button"
              onClick={() => {
                if(window.confirm('確定要刪除此角色嗎？')) onDelete(initialPersona.id);
              }}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 px-4 py-2 rounded-lg hover:bg-red-900/20 transition-colors"
            >
              <Trash2 size={18} />
              刪除
            </button>
          ) : (
            <div></div> // Spacer
          )}
          
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-2 rounded-lg border border-gray-600 text-gray-300 hover:bg-gray-800 transition-colors"
            >
              取消
            </button>
            <button
              onClick={handleSubmit}
              className="px-6 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
            >
              <Save size={18} />
              儲存設定
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PersonaForm;