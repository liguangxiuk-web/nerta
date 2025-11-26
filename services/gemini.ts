import { GoogleGenAI } from "@google/genai";

// Ensure API key is available
const apiKey = process.env.API_KEY;
if (!apiKey) {
  console.error("API_KEY is missing in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export const removeWatermark = async (
  base64Image: string, 
  mimeType: string,
  instructions: string
): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash-image';

    // Construct a prompt that guides the model to edit the image
    // Gemini 2.5 Flash Image supports editing via text prompts + image input
    const prompt = `
      Edit this image to remove watermarks, logos, or overlay text. 
      Maintain the original background and details behind the watermark.
      ${instructions ? `Specific instructions: ${instructions}` : ''}
      Return the cleaned image only.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Extract the image from the response
    // The model might return text AND image, or just image. We scan parts.
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("No content generated.");
    }

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return part.inlineData.data;
      }
    }

    throw new Error("No image data found in response.");
  } catch (error) {
    console.error("Gemini Watermark Removal Error:", error);
    throw error;
  }
};