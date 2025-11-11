
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateWallpapers(prompt: string, aspectRatio: string): Promise<string[]> {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `Phone wallpaper, ${prompt}, ultra high quality, 8k, detailed`,
      config: {
        numberOfImages: 4,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
      },
    });

    if (!response.generatedImages || response.generatedImages.length === 0) {
      throw new Error("No images were generated. The prompt may have been blocked.");
    }
    
    return response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);

  } catch (error) {
    console.error("Error generating images with Gemini API:", error);
    // Provide a more user-friendly error message
    if (error instanceof Error && error.message.includes('SAFETY')) {
      throw new Error("Could not generate images due to safety policy violations. Please try a different prompt.");
    }
    throw new Error("Failed to generate wallpapers. Please try again later.");
  }
}
