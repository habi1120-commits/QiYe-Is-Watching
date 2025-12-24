export interface Persona {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string; // Tailwind color class prefix (e.g., 'blue', 'red')
  systemInstruction: string;
  description: string;
  model: string; // The specific Gemini model ID to use
  customApiKey?: string; // Optional: use a specific API key for this persona
}

export enum SenderType {
  USER = 'USER',
  AI = 'AI',
  SYSTEM = 'SYSTEM'
}

export interface Message {
  id: string;
  senderType: SenderType;
  senderId: string; // 'user' or personaId
  senderName: string;
  content: string;
  timestamp: number;
  isError?: boolean;
}

export interface ChatState {
  messages: Message[];
  activePersonas: string[]; // List of persona IDs currently active
  isGenerating: boolean;
}