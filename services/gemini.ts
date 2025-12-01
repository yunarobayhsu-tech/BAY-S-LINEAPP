import { GoogleGenAI } from "@google/genai";
import { StickerStyle } from "../types";

// Helper to construct the prompt based on style
const constructPrompt = (userPrompt: string, style: StickerStyle, hasReferenceImage: boolean): string => {
  let basePrompt = `請製作一張高品質的 LINE 貼圖插畫。`;
  
  if (hasReferenceImage) {
      basePrompt += `\n請嚴格參考我提供的這張圖片中的【角色特徵、外觀、顏色】，將其轉化為貼圖。`;
  }

  basePrompt += `
  主題內容：${userPrompt}。
  風格：${style}。
  重要限制：
  1. 背景必須是純白色 (#FFFFFF)。
  2. 主體必須有清晰的粗輪廓線（白色或黑色），以便與背景區分。
  3. 表情應該誇張且生動。
  4. 背景細節要極簡，完全專注於角色或物體。
  5. 必須是單獨的一個貼圖設計，不要生成多個。
  
  (Keywords: Line sticker, ${style}, white background, die-cut sticker, vector art, expressive, high quality, isolated on white)`;
  
  return basePrompt;
};

export const generateStickerImage = async (
    prompt: string, 
    style: StickerStyle, 
    referenceImageBase64?: string
): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("找不到 API Key。");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Using gemini-2.5-flash-image for speed and efficiency as per constraints
    // It supports multimodal input (text + image)
    const model = 'gemini-2.5-flash-image'; 
    
    const finalPrompt = constructPrompt(prompt, style, !!referenceImageBase64);

    const parts: any[] = [];

    // If reference image exists, add it to parts FIRST for better context handling in some model versions
    if (referenceImageBase64) {
        // Data URL format: "data:image/png;base64,iVBORw0KGgo..."
        const [header, data] = referenceImageBase64.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
        
        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: data
            }
        });
    }

    // Add text prompt
    parts.push({ text: finalPrompt });

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: parts,
      },
      config: {
        imageConfig: {
            aspectRatio: "1:1",
        }
      }
    });

    // Extract image
    // Gemini Flash Image typically returns the image in inlineData within the parts
    let base64Image = "";
    let textResponse = "";
    let finishReason = "";

    if (response.candidates && response.candidates.length > 0) {
        const candidate = response.candidates[0];
        finishReason = candidate.finishReason || "";

        if (candidate.content && candidate.content.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData && part.inlineData.data) {
                    base64Image = part.inlineData.data;
                    break;
                } else if (part.text) {
                    textResponse += part.text;
                }
            }
        }
    }

    if (!base64Image) {
      console.error("Gemini Response Content:", response);
      
      if (finishReason === "SAFETY") {
          throw new Error("圖片生成因安全政策被攔截。請嘗試修改提示詞或更換參考圖片。");
      }
      
      if (textResponse) {
          // Sometimes the model refuses with a text explanation
          throw new Error(`模型無法生成圖片: ${textResponse.slice(0, 100)}...`);
      }
      
      throw new Error(`模型未能生成圖片 (原因: ${finishReason || "未知"})。請稍後再試。`);
    }

    return `data:image/png;base64,${base64Image}`;

  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw error;
  }
};