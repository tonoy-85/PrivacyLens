
import { GoogleGenAI } from "@google/genai";
import { UserInput, AddictionLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getPersonalizedRecommendations(input: UserInput, addictionScore: number, privacyScore: number): Promise<string[]> {
  try {
    const prompt = `
      You are an AI advisor named "Privacy Lens". 
      Analyze this user's social media behavior and provide 4-5 short, actionable, and personalized recommendations.
      
      User Profile:
      - Daily Usage: ${input.hours}
      - Addiction Score: ${addictionScore}/100
      - Privacy Risk Score: ${privacyScore}/100
      - Facing Privacy Issues: ${input.privacyIssueFaced}
      - Post Frequency: ${input.postFrequency}
      - Aware of data use: ${input.knowDataUse}
      
      Provide recommendations in a bulleted list format. Keep them professional and helpful for a digital wellness dashboard.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    const text = response.text || "";
    return text.split('\n').filter(line => line.trim().startsWith('-') || line.trim().match(/^\d\./)).map(line => line.replace(/^[- \d.]+/, '').trim());
  } catch (error) {
    console.error("AI recommendations failed", error);
    // Fallback recommendations if AI fails or key is missing
    return [
      "Set daily usage limits for social apps.",
      "Review and restrict app permissions in your device settings.",
      "Enable Two-Factor Authentication on all primary accounts.",
      "Practice 'Digital Detox' for at least 1 hour after waking up.",
      "Regularly clear browsing data and cookies."
    ];
  }
}
