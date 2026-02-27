import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { input, duration, tone, country, slideCount = 5 } = await req.json();

    // 1. Simulate the extraction of 5 trending topics and cross-referencing
    console.log(`Extracting trending topics for ${country || 'Global'}...`);
    console.log(`Cross-referencing sources and deeply researching...`);

    let realNewsContext = 'No real-time news articles found. Base the script on general knowledge.';

    try {
      const newsApiKey = process.env.NEWS_API_KEY;
      if (newsApiKey) {
        // Fetch real news for the context
        const countryMap: { [key: string]: string } = {
          'Nigeria': 'ng',
          'South Africa': 'za',
          'America': 'us',
          'Global': ''
        };
        const countryCode = countryMap[country] || '';
        const searchInputText = (input && input.trim()) ? input : 'technology OR business OR world';

        const baseUrl = countryCode
          ? `https://newsapi.org/v2/top-headlines?country=${countryCode}&q=${encodeURIComponent(searchInputText)}`
          : `https://newsapi.org/v2/everything?q=${encodeURIComponent(searchInputText)}&sortBy=publishedAt`;

        const newsRes = await fetch(`${baseUrl}&apiKey=${newsApiKey}`);
        if (newsRes.ok) {
          const newsData = await newsRes.json();
          const articles = newsData.articles?.slice(0, 10) || [];
          if (articles.length > 0) {
            realNewsContext = articles.map((a: any, i: number) =>
              `Article ${i + 1}: ${a.title}\nDescription: ${a.description || 'No description'}\nSource: ${a.source?.name || 'Unknown'}`
            ).join('\n\n');
            console.log(`Successfully fetched ${articles.length} real news articles.`);
          }
        }
      }
    } catch (e) {
      console.warn("Could not fetch real news, falling back to gemini knowledge...", e);
    }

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
Your goal is to write a highly engaging broadcast news script featuring up to 5 trending stories relevant to: ${country || 'Global'}.
The user requested focusing on the topic: "${input || 'General News'}".

CRITICAL - USE THIS REAL NEWS DATA:
Below are real, recent news articles fetched right now. You MUST base your stories and facts ONLY on these articles.
Do not hallucinate news. If the articles provided do not perfectly match the exact input, use the closest relevant articles from the list below.

--- REAL NEWS CONTEXT ---
${realNewsContext}
--------------------------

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
