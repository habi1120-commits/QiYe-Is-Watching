import React, { useState, useRef, useEffect } from 'react';
import { Menu, Send, RefreshCw, Play } from 'lucide-react';
import { INITIAL_PERSONAS, WELCOME_MESSAGE } from './constants';
import { Message, SenderType, Persona } from './types';
import Sidebar from './components/Sidebar';
import ChatBubble from './components/ChatBubble';
import PersonaForm from './components/PersonaForm';
import { generatePersonaResponse } from './services/geminiService';

function App() {
  // State
  const [personas, setPersonas] = useState<Persona[]>(INITIAL_PERSONAS);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      senderType: SenderType.SYSTEM,
      senderId: 'system',
      senderName: 'System',
      content: WELCOME_MESSAGE,
      timestamp: Date.now()
    }
  ]);
  const [activePersonas, setActivePersonas] = useState<string[]>(['sage']);
  const [inputText, setInputText] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  // Modal State
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNewPersona, setIsNewPersona] = useState(false);
  
  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const processingRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isProcessing]);

  // Toggle Persona
  const togglePersona = (id: string) => {
    setActivePersonas(prev => {
      if (prev.includes(id)) {
        return prev.filter(p => p !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // CRUD Operations
  const handleEditPersona = (persona: Persona) => {
    setEditingPersona(persona);
    setIsNewPersona(false);
    setIsModalOpen(true);
  };

  const handleAddPersona = () => {
    setEditingPersona(null); // null means new
    setIsNewPersona(true);
    setIsModalOpen(true);
  };

  const handleSavePersona = (persona: Persona) => {
    if (isNewPersona) {
        setPersonas(prev => [...prev, persona]);
        // Automatically activate new persona
        setActivePersonas(prev => [...prev, persona.id]);
    } else {
        setPersonas(prev => prev.map(p => p.id === persona.id ? persona : p));
    }
    setIsModalOpen(false);
  };

  const handleDeletePersona = (id: string) => {
    setPersonas(prev => prev.filter(p => p.id !== id));
    setActivePersonas(prev => prev.filter(pid => pid !== id));
    setIsModalOpen(false);
  };

  // Helper to trigger AI responses
  const triggerAIResponses = async (currentHistory: Message[]) => {
    if (activePersonas.length === 0) return;
    
    setIsProcessing(true);
    processingRef.current = true;

    // Get current persona objects from state (not constants)
    const currentActivePersonas = personas.filter(p => activePersonas.includes(p.id));

    const responsePromises = currentActivePersonas.map(async (persona) => {
       try {
         const responseText = await generatePersonaResponse(currentHistory, persona);
         
         const newMessage: Message = {
           id: Date.now().toString() + Math.random().toString(),
           senderType: SenderType.AI,
           senderId: persona.id,
           senderName: persona.name,
           content: responseText,
           timestamp: Date.now()
         };
         
         setMessages(prev => [...prev, newMessage]);
       } catch (error) {
         console.error(error);
       }
    });

    await Promise.all(responsePromises);
    setIsProcessing(false);
    processingRef.current = false;
  };

  // Handle User Send
  const handleSend = async () => {
    if (!inputText.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      senderType: SenderType.USER,
      senderId: 'user',
      senderName: 'User',
      content: inputText.trim(),
      timestamp: Date.now()
    };

    const newHistory = [...messages, userMessage];
    setMessages(newHistory);
    setInputText('');
    
    if (inputRef.current) {
        inputRef.current.style.height = 'auto';
    }

    if (activePersonas.length > 0) {
      await triggerAIResponses(newHistory);
    }
  };

  const handleContinue = async () => {
    if (isProcessing) return;
    await triggerAIResponses(messages);
  };

  const handleInputResize = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-gray-100 font-sans">
      <Sidebar 
        personas={personas}
        activePersonas={activePersonas}
        togglePersona={togglePersona}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onAddPersona={handleAddPersona}
        onEditPersona={handleEditPersona}
      />
      
      {isModalOpen && (
          <PersonaForm 
            initialPersona={editingPersona}
            onSave={handleSavePersona}
            onCancel={() => setIsModalOpen(false)}
            onDelete={!isNewPersona ? handleDeletePersona : undefined}
          />
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full relative w-full">
        
        {/* Header (Mobile) / Top Bar */}
        <header className="h-16 flex items-center justify-between px-4 border-b border-gray-800 bg-gray-900/80 backdrop-blur-md sticky top-0 z-30">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 -ml-2 text-gray-400 hover:text-white lg:hidden"
          >
            <Menu />
          </button>
          <div className="text-center flex-1 lg:text-left">
             <span className="font-semibold text-gray-200">
               {activePersonas.length === 0 
                ? '尚未選擇 AI 角色' 
                : `${activePersonas.length} 位 AI 正在線上`}
             </span>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-2 scroll-smooth">
          {messages.map((msg) => {
             // Look up from current state personas
             const persona = personas.find(p => p.id === msg.senderId);
             return (
               <ChatBubble 
                 key={msg.id} 
                 message={msg} 
                 persona={persona} 
               />
             );
          })}
          
          {isProcessing && (
            <div className="flex justify-start w-full mb-4 animate-pulse">
               <div className="flex items-center space-x-2 bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-none">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                 <span className="text-xs text-gray-400 ml-2">思考中...</span>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-gray-900 border-t border-gray-800">
          <div className="max-w-4xl mx-auto flex flex-col gap-3">
             {messages.length > 1 && !isProcessing && (
               <div className="flex justify-center">
                 <button 
                   onClick={handleContinue}
                   className="flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 bg-indigo-900/30 hover:bg-indigo-900/50 px-4 py-2 rounded-full transition-colors border border-indigo-500/30"
                 >
                   <Play size={14} className="fill-current" />
                   讓 AI 們繼續討論
                 </button>
               </div>
             )}

            <div className="relative flex items-end gap-2 bg-gray-800 p-2 rounded-xl border border-gray-700 shadow-lg ring-1 ring-white/5 focus-within:ring-indigo-500/50 focus-within:border-indigo-500 transition-all">
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={handleInputResize}
                onKeyDown={handleKeyDown}
                placeholder="輸入訊息..."
                className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm md:text-base p-2 max-h-32 min-h-[44px] resize-none focus:outline-none custom-scrollbar"
                rows={1}
              />
              <button
                onClick={handleSend}
                disabled={!inputText.trim() || isProcessing}
                className={`p-2 rounded-lg mb-0.5 transition-all duration-200 ${
                  inputText.trim() && !isProcessing
                    ? 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isProcessing ? <RefreshCw className="animate-spin w-5 h-5" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;