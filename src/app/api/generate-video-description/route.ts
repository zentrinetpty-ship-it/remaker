import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { sceneDescription, mood, productType } = await req.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are a professional video producer. Generate detailed video scene descriptions for an explainer video.

Scene concept: "${sceneDescription}"
Mood: ${mood || 'Professional'}
Product type: ${productType || 'Software/App'}

Output ONLY a JSON object (no markdown) in this exact format:
{
  "scenes": [
    {
      "id": "1",
      "duration": 5,
      "cameraAngle": "Wide shot / Close-up / etc",
      "description": "Full visual description of what is shown",
      "animation": "Suggested animation or transition effect",
      "text": "On-screen text or subtitle",
      "colorPalette": ["#HEX1", "#HEX2"]
    }
  ],
  "overallStyle": "Description of visual style",
  "suggestedMusic": "Music mood/genre recommendation",
  "totalDuration": 30
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { scenes: [], overallStyle: text };
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Video description generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
