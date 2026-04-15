import { GoogleGenAI, Type } from "@google/genai";
import { Tool } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const geminiService = {
  async findAiTools(): Promise<Partial<Tool>[]> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Find 10 popular AI tools on the internet that have .ai domains. For each tool, provide its name, a short description, its website URL, and a suitable category (video, image, writing, voice, design, code, automation, data, ecommerce, productivity).",
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                desc: { type: Type.STRING },
                url: { type: Type.STRING },
                cat: { type: Type.STRING },
                catLabel: { type: Type.STRING },
                icon: { type: Type.STRING },
                tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                price: { type: Type.STRING },
                priceClass: { type: Type.STRING },
                rating: { type: Type.NUMBER },
                ratingCount: { type: Type.STRING },
                stars: { type: Type.STRING },
                featured: { type: Type.BOOLEAN },
                match: { type: Type.STRING },
                badges: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      type: { type: Type.STRING }
                    }
                  }
                }
              },
              required: ["name", "desc", "url", "cat"]
            }
          }
        }
      });

      const tools = JSON.parse(response.text);
      return tools;
    } catch (error) {
      console.error("Error finding AI tools:", error);
      return [];
    }
  }
};
