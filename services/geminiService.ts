import { GoogleGenAI, Type } from "@google/genai";
import { Campaign, Channel } from '../types';

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const isAiAvailable = () => !!apiKey;

export const generateAdCopy = async (
  productName: string,
  brand: string,
  audience: string,
  channel: Channel
): Promise<string> => {
  if (!isAiAvailable()) {
    return "Gemini API Key not found. Please configure the environment to use AI features.";
  }

  const prompt = `You are a digital marketing expert for the Indian market. Write a short, compelling ad copy for the brand "${brand}" promoting "${productName}".
  Target Audience: "${audience}"
  Channel: "${channel}"
  
  Context: Use Indian English nuances if appropriate. Keep it under 280 characters. Make it punchy, culturally relevant, and call-to-action oriented.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text?.trim() || "Failed to generate copy.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    return "Error generating content. Please try again.";
  }
};

export const evaluateCampaignQuality = async (
  campaign: Partial<Campaign>
): Promise<{ score: number; reason: string }> => {
  if (!isAiAvailable()) {
    return { score: 1.0, reason: "AI not available, default score applied." };
  }

  const prompt = `Evaluate this digital marketing campaign for the Indian market:
  Brand: ${campaign.brand}
  Channel: ${campaign.channel}
  Target Audience: ${campaign.targetAudience}
  Ad Copy: "${campaign.adCopy}"
  
  Rate the fit between the audience, channel, brand, and copy on a scale of 0.5 (Terrible) to 1.5 (Perfect). 
  1.0 is average.
  Return JSON: { "score": number, "reason": "short explanation" }`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
            type: Type.OBJECT,
            properties: {
                score: { type: Type.NUMBER },
                reason: { type: Type.STRING }
            },
            required: ["score", "reason"]
        }
      }
    });

    const json = JSON.parse(response.text || '{}');
    return {
      score: typeof json.score === 'number' ? json.score : 1.0,
      reason: json.reason || "No reason provided."
    };
  } catch (error) {
    console.error("AI Evaluation Error:", error);
    return { score: 1.0, reason: "Error evaluating campaign." };
  }
};

export const getStrategicAdvice = async (
  stats: { roi: number; ctr: number; cvr: number },
  campaignName: string,
  channel: string
): Promise<string> => {
    if (!isAiAvailable()) return "AI Tutor is offline.";

    const prompt = `I am running a marketing campaign "${campaignName}" on ${channel} in India.
    My results are:
    - ROI: ${stats.roi.toFixed(2)}x
    - CTR: ${(stats.ctr * 100).toFixed(2)}%
    - Conversion Rate: ${(stats.cvr * 100).toFixed(2)}%
    
    Give me 3 specific, brief strategic tips to improve this performance for the Indian market.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "No advice available.";
    } catch (e) {
        return "Could not fetch advice.";
    }
}