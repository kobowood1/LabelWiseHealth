import OpenAI from "openai";
import { UpdateProfile } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function analyzeLabel(
  base64Image: string,
  type: "food" | "medicine",
  userProfile?: UpdateProfile,
): Promise<{
  summary: string;
  warnings: string[];
  recommendations: string[];
}> {
  const profileContext = userProfile
    ? `Consider the following user health context:
       - Age: ${userProfile.age}
       - Weight: ${userProfile.weight}kg
       - Allergies: ${userProfile.allergies?.join(", ") || "none"}
       - Current medications: ${userProfile.medications?.join(", ") || "none"}
       - Medical conditions: ${userProfile.medicalConditions?.join(", ") || "none"}`
    : "";

  const prompt = type === "food"
    ? `Analyze this food label image and provide detailed nutritional insights. ${profileContext}
       Provide response in JSON format with:
       - summary: brief overview of the product and its main nutritional aspects
       - warnings: array of potential health concerns or allergen warnings
       - recommendations: array of personalized recommendations based on the user's profile`
    : `Analyze this medication label and provide detailed pharmaceutical insights. ${profileContext}
       Provide response in JSON format with:
       - summary: brief overview of the medication and its primary effects
       - warnings: array of potential interactions, side effects, or contraindications
       - recommendations: array of usage recommendations and precautions based on the user's profile`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
            },
          },
        ],
      },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content || '{"summary":"","warnings":[],"recommendations":[]}';
  return JSON.parse(content);
}