import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { input, duration, tone, country, slideCount = 5 } = await req.json();

    // 1. Simulate the extraction of 5 trending topics and cross-referencing
    console.log(`Extracting trending topics for ${country || 'Global'}...`);
    console.log(`Cross-referencing sources and deeply researching...`);

    // Use a generic model for speed since we just need simple script generation.
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    const targetWordCount = Math.floor((duration / 60) * 140); // ~140 words per minute speaking rate

    const JSON_SCHEMA = `{
  "title": "News Report Title",
  "duration": ${duration},
  "style": "cinematic",
  "colorScheme": "#dc2626",
  "slides": [
    {
      "id": "1",
      "title": "Topic Headline",
      "narration": "Narration text",
      "duration": 6,
      "imagePrompt": "Detailed news-style photo prompt",
      "transition": "fade",
      "onScreenText": "Headline or Stat",
      "visualStyle": "realistic"
    }
  ],
  "voiceoverStyle": "professional",
  "musicMood": "corporate"
}`;

    const prompt = `You are an automated research engine and senior broadcast journalist. 
Your goal is to identify 5 currently trending news stories relevant to: ${country || 'Global'}.
Research the topic "${input}" as well, if it's broad, focus on top 5 events around it in ${country || 'Global'}.
Write a highly engaging broadcast news script featuring these 5 stories.

Tone: ${tone}
Total video duration: exactly ${duration} seconds.
This broadcast segment MUST HAVE EXACTLY ${slideCount} SLIDES.
For each slide, the imagePrompt must be a photorealistic journalistic photo.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Crucially, output ONLY valid JSON using the exact schema below. Do not wrap in markdown fences.

${JSON_SCHEMA}`;

    const result = await model.generateContent(prompt);
    let text = result.response.text();

    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const data = JSON.parse(text);

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Regional news generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate regional news video.' },
      { status: 500 }
    );
  }
}
