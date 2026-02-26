import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function POST(req: NextRequest) {
    try {
        const { topic, style, duration } = await req.json();

        if (!topic) {
            return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
        }

        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

        const prompt = `You are an expert explainer video scriptwriter. Generate a structured video script for the following topic:

Topic: "${topic}"
Style: ${style || 'Professional'}
Target Duration: ${duration || 30} seconds

Output ONLY a JSON object (no markdown, no extra text) in this exact format:
{
  "title": "Video title here",
  "narration": "Full narration script as a single string",
  "segments": [
    { "id": "1", "time": "0:00", "text": "Segment 1 narration text", "visualNote": "Visual description for this segment" },
    { "id": "2", "time": "0:08", "text": "Segment 2 narration text", "visualNote": "Visual description" }
  ],
  "keywords": ["keyword1", "keyword2", "keyword3"],
  "callToAction": "CTA text"
}`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().trim();

        // Strip markdown code fences if present
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

        let parsed;
        try {
            parsed = JSON.parse(cleaned);
        } catch {
            parsed = { narration: text, segments: [], title: topic };
        }

        return NextResponse.json({ success: true, data: parsed });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Generation failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
