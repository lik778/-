import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { FurnitureItem } from '../types';

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateDesignAdvice = async (
  history: string[],
  currentItems: FurnitureItem[],
  userPrompt: string
): Promise<string> => {
  try {
    const ai = getAIClient();
    
    // Construct context about the current room
    const roomContext = currentItems.length > 0 
      ? `当前房间包含以下家具: ${currentItems.map(i => i.name).join(', ')}。` 
      : "当前房间是空的。";

    const systemPrompt = `你叫 NeoSpace，是一个世界级的室内设计 AI 助手（类似于酷家乐的智能助手）。
    你的目标是帮助用户设计美观、实用的居住空间。
    ${roomContext}
    请提供简洁、可操作的建议，涵盖布局优化、色彩搭配和风格指导。
    避免废话。如果用户询问特定风格（如北欧风、工业风、新中式），请具体说明如何通过家具搭配来实现。
    请始终用中文回答。`;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
      }
    });

    return response.text || "暂时无法生成回复。";
  } catch (error) {
    console.error("Gemini Advice Error:", error);
    return "抱歉，我现在无法连接到设计服务器，请稍后再试。";
  }
};

export const generateRoomRender = async (
  items: FurnitureItem[],
  styleDescription: string
): Promise<string | null> => {
  try {
    const ai = getAIClient();

    const itemDescription = items.map(i => i.name).join(', ');
    // Note: We keep the core prompt structure in English for better image model performance, 
    // but inject the user's Chinese style description which the model handles well.
    const prompt = `Photorealistic interior design render, 8k resolution, architectural photography, highly detailed. 
    Room style description from user: ${styleDescription}.
    Furniture present in the scene: ${itemDescription}. 
    Viewpoint: Eye level, wide angle. lighting: Natural daylight through windows, soft shadows.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image', // Using flash image for speed in this demo context
      contents: {
        parts: [
          { text: prompt }
        ]
      },
      config: {
        imageConfig: {
            aspectRatio: "16:9",
        }
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;

  } catch (error) {
    console.error("Gemini Render Error:", error);
    throw error;
  }
};