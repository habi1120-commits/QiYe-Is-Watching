import { GoogleGenAI } from "@google/genai";
import { Message, Persona, SenderType } from '../types';

// We no longer initialize a global 'ai' instance because keys might change per request.

/**
 * Formats the chat history into a script-like format for the AI to understand the context.
 */
const formatConversationHistory = (messages: Message[]): string => {
  return messages.map(msg => {
    const role = msg.senderType === SenderType.USER ? 'User' : msg.senderName;
    return `${role}: ${msg.content}`;
  }).join('\n\n');
};

/**
 * Generates a response for a specific persona based on the group conversation history.
 */
export const generatePersonaResponse = async (
  messages: Message[], 
  persona: Persona
): Promise<string> => {
  try {
    // Determine which API key to use
    // If the persona has a custom key, use it. Otherwise, use the system environment key.
    const apiKey = persona.customApiKey && persona.customApiKey.trim() !== '' 
      ? persona.customApiKey 
      : process.env.API_KEY;

    if (!apiKey) {
      return "（錯誤：未設定 API Key）";
    }

    // Initialize client for this specific request
    const ai = new GoogleGenAI({ apiKey });

    const historyScript = formatConversationHistory(messages);
    
    // Construct a prompt that gives the model context about the group chat nature
    const prompt = `
這是一個多人聊天室的對話記錄。
參與者包括使用者 (User) 和其他的 AI 角色。

目前的對話記錄如下：
---
${historyScript}
---

輪到你發言了。
你的身分設定如下：
${persona.systemInstruction}

請基於你的身分設定，針對上述對話內容進行回應。
你可以回應使用者的問題，也可以針對其他 AI 角色的觀點進行補充、反駁或討論。
請直接輸出你的回應內容，不要包含 "智者:" 或 "User:" 等前綴。
`;

    // Use the model specified in the persona, or fallback to a default if missing
    const modelId = persona.model || 'gemini-3-flash-preview';

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        // We set a moderate temperature to balance creativity and coherence
        temperature: 0.7,
      }
    });

    return response.text || "（無法產生回應）";

  } catch (error: any) {
    console.error(`Error generating response for ${persona.name}:`, error);
    if (error.message?.includes('API key')) {
        return "（錯誤：API Key 無效或額度不足）";
    }
    return `（系統錯誤：${error.message || '未知錯誤'}）`;
  }
};