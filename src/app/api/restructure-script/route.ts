import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

// ── Category master prompts ──────────────────────────────────────────────────
type Category = 'news' | 'explainer' | 'cartoon' | 'ebook' | 'biography' | 'tutorial' | 'datastory' | 'youtube';

function buildMasterPrompt(
  input: string,
  inputType: string,
  duration: number,
  tone: string,
  category: Category,
  targetSlides: number,
  avgSlideDur: number,
): string {

  const toneGuide: Record<string, string> = {
    professional: 'Clear, authoritative, results-focused. No fluff.',
    energetic: 'Fast-paced, punchy. Short sentences. Action words.',
    soft: 'Warm, empathetic, gentle. Conversational.',
    bold: 'Strong, provocative, direct and impactful.',
    documentary: 'Narrative, observational, fact-based. Journalistic.',
    storytelling: 'Story arc with hero, problem, and resolution.',
    minimalist: 'Ultra-concise. One thought per slide.',
    humorous: 'Witty, playful, lighthearted.',
  };
  const toneDesc = toneGuide[tone] ?? toneGuide.professional;

  const targetWordCount = Math.floor((duration / 60) * 140); // ~140 words per minute speaking rate

  const jsonSchema = `{
  "title": "Video project title",
  "duration": ${duration},
  "style": "cinematic|flat|minimal|3d|illustrated",
  "colorScheme": "#HEX primary color",
  "slides": [
    {
      "id": "1",
      "title": "Slide title",
      "narration": "Narration text (1-2 sentences max, tone: ${tone})",
      "duration": ${avgSlideDur},
      "imagePrompt": "Detailed AI image generation prompt. 16:9 landscape. No text in image.",
      "videoPrompt": "Animation/camera movement description",
      "transition": "fade|slide|zoom|none",
      "onScreenText": "Optional short bold text overlay",
      "visualStyle": "abstract|realistic|illustrated|chart|screencast"
    }
  ],
  "voiceoverStyle": "professional|energetic|calm|storytelling",
  "musicMood": "uplifting|corporate|cinematic|minimal"
}`;

  // ── CATEGORY-SPECIFIC MASTER PROMPTS ─────────────────────────────────────

  if (category === 'news') {
    return `You are a senior broadcast journalist and video news producer with access to 20 credible global sources including: Reuters, Associated Press (AP), BBC News, The Guardian, Al Jazeera, Bloomberg, Financial Times, CNN, The New York Times, Washington Post, NPR, Le Monde, Der Spiegel, South China Morning Post, Arab News, Axios, Politico, The Economist, Foreign Policy, and TIME Magazine.

The user wants a NEWS SEGMENT VIDEO on this topic: "${input}"

Your job:
1. Research this topic as a journalist would — draw on context, background, multiple perspectives, key facts, notable quotes, and global angles from your knowledge across these 20 credible sources
2. Structure it as a BROADCAST NEWS VIDEO with ${targetSlides} slides totaling exactly ${duration} seconds
3. Tone: ${tone.toUpperCase()} — ${toneDesc}
4. Include: a strong opening hook, key facts with sources cited in narration, multiple perspectives, and a clear closing summary
5. Each slide's imagePrompt should specify a NEWS-STYLE visual: journalism photography style, reportage aesthetic, documentary lighting — no stock photo look
6. onScreenText should include SOURCE ATTRIBUTION (e.g. "Source: Reuters", "Data: Bloomberg") or KEY STATISTICS

FORMATTING RULES:
- Cite sources naturally in narration: "According to Reuters...", "The BBC reports...", "Bloomberg data shows..."
- Include at least 3 different source attributions across slides
- Slides must sum to exactly ${duration} seconds
- CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
- Output ONLY valid JSON, no markdown fences

${jsonSchema}`;
  }

  if (category === 'explainer') {
    return `You are an expert explainer video producer specializing in making complex topics crystal clear.

The user has provided${inputType === 'idea' ? ' an idea' : ' a script'} for an EXPLAINER VIDEO: "${input}"

Your job:
1. Structure this as a classic EXPLAINER VIDEO with ${targetSlides} slides totaling exactly ${duration} seconds
2. Follow the proven explainer arc: Hook → Problem → Solution → How It Works → Benefits → Call-to-Action
3. Tone: ${tone.toUpperCase()} — ${toneDesc}
4. Visual style: Clean, modern flat design or illustrated. Imagine whiteboard animations and motion graphics.
5. Image prompts should specify: flat design illustration, bright colors, simple clean visuals, info-graphic style, minimal backgrounds
6. onScreenText should highlight KEY POINTS, STATS, or BOLD CLAIMS

Make it ridiculously clear. If a 10-year-old can't understand it, simplify further.
Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'cartoon') {
    return `You are a creative director at a premium animation studio specializing in 2D character-driven cartoon content.

The user wants a CARTOON ANIMATION VIDEO about: "${input}"

Your job:
1. Create a ${targetSlides}-slide CARTOON STORYBOARD totaling exactly ${duration} seconds
2. Tone: ${tone.toUpperCase()} — ${toneDesc}
3. Structure: Create a mini-story with a relatable character or mascot, a clear conflict or challenge, and a satisfying resolution
4. EVERY image prompt must specify: 2D cartoon illustration style, bold outlines, vibrant colors, character-based, expressive faces, flat vector art aesthetic, Disney/Pixar inspired lighting, wide establishing shot OR close-up reaction shot
5. Use animated transitions like "bounce", "pop", "squash and stretch" in videoPrompt
6. onScreenText: Fun callouts, speech bubbles, sound effects (BOOM!, ZAP!, YAY!)
7. narration: Playful, energetic voice. Short punchy sentences. Like a kids' YouTube host.
8. Set style to "illustrated" and colorScheme to a bright primary color

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'ebook') {
    return `You are a professional book summarizer and content creator producing EBOOK SUMMARY VIDEOS for platforms like YouTube, TikTok, and Instagram.

The user wants an EBOOK / BOOK SUMMARY VIDEO about: "${input}"

Your job:
1. Create a ${targetSlides}-slide BOOK SUMMARY VIDEO totaling exactly ${duration} seconds
2. Tone: ${tone.toUpperCase()} — ${toneDesc}
3. Structure: Book intro & author → Core thesis → Key insight 1 → Key insight 2 → Key insight 3 (repeat as needed) → Practical takeaway → Who should read this
4. Each slide = one BIG IDEA or KEY LESSON from the book
5. Image prompts should specify: Book-reading aesthetic — cozy library, open books, highlighted text, warm lighting, knowledge and wisdom visual metaphors, sometimes abstract concept visualization
6. onScreenText: CHAPTER names, KEY QUOTES in quotation marks, "Key Lesson:" labels
7. narration: Include provocative questions, powerful quotes from the book, and relatable examples
8. Include at least 2 direct quotes (or paraphrased insights) attributed to the book/author

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'biography') {
    return `You are a documentary filmmaker and biographer specializing in compelling life-story videos for YouTube and streaming platforms.

The user wants a BIOGRAPHY VIDEO about: "${input}"

Your job:
1. Create a ${targetSlides}-slide BIOGRAPHICAL DOCUMENTARY VIDEO totaling exactly ${duration} seconds
2. Tone: ${tone.toUpperCase()} — ${toneDesc}
3. Follow the BIOGRAPHY ARC: Early life & origins → Formative challenges → Rise & breakthrough → Major achievements & impact → Defining moment or controversy → Legacy & lessons for us today
4. Image prompts: Documentary photography style — historical-feeling, period-appropriate settings, dramatic portraits, black-and-white or sepia tones for early life slides, modern photojournalism for later slides, timeline and map visuals
5. onScreenText: DATES ("Born 1955"), LOCATIONS, KEY MILESTONES ("Founded Apple, 1976"), FAMOUS QUOTES
6. narration: Third-person storytelling voice. Cinematic. Reference real events, real places, real accomplishments. Use phrases like "In [year]...", "At the age of...", "What followed would change everything..."
7. musicMood should be "cinematic"
8. voiceoverStyle should be "storytelling"

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'tutorial') {
    return `You are a world-class educator and tutorial video creator known for making step-by-step content that actually gets results.

The user wants a TUTORIAL / HOW-TO VIDEO about: "${input}"

Your job:
1. Create a ${targetSlides}-slide TUTORIAL VIDEO totaling exactly ${duration} seconds
2. Tone: ${tone.toUpperCase()} — ${toneDesc}
3. Structure: What you'll learn (hook) → Why this matters → Prerequisites/What you need → Step 1 → Step 2 → Step 3... → Common mistakes to avoid → Final result + Next steps
4. Image prompts: Screen recordings aesthetic, hands-on demonstration shots, close-up process shots, over-the-shoulder perspective, clean workspace, step-by-step diagram style, instructional illustration
5. onScreenText: STEP NUMBERS ("Step 1 of 5"), TIPS ("Pro Tip:"), WARNINGS ("⚠️ Don't skip this"), KEY COMMANDS or FORMULAS
6. narration: Instructional, clear, precise. "First, you'll...", "Now...", "The key here is...", "Common mistake: people forget to..."
7. Number each slide as a step. Be specific and actionable — not vague.

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'datastory') {
    return `You are a data journalist and visual storytelling expert who turns complex data into compelling narratives.

The user wants a DATA STORY / INFOGRAPHIC VIDEO about: "${input}"

Your job:
1. Create a ${targetSlides}-slide DATA STORY VIDEO totaling exactly ${duration} seconds
2. Tone: ${tone.toUpperCase()} — ${toneDesc}
3. Structure: The headline insight (most shocking stat) → Context/background → Data point 1 with visualization → Data point 2 → Trend or pattern → Comparison or contrast → What the data means → Implications/call-to-action
4. Image prompts: Data visualization aesthetic — bar charts, line graphs, pie charts with bright colors, infographic layout, world maps with data overlays, minimal white backgrounds, bold typography, Bloomberg/NYT data viz style
5. onScreenText: BIG NUMBERS ("73%", "$2.4 Trillion"), DATA LABELS ("Source: World Bank 2024"), KEY FINDINGS ("3x faster than average")
6. narration: Lead with the most surprising number. Use comparisons people understand ("That's equivalent to..."). Build narrative tension through data.
7. visualStyle should always be "chart" for data-heavy slides
8. style should be "flat" or "minimal"

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  if (category === 'youtube') {
    return `You are an expert content strategist and video producer specializing in YouTube content repurposing.

The user has provided the full TRANSCRIPT of a YouTube video: "${input}"

Your job:
1. Analyze this transcript to extract the core message, key insights, and central narrative.
2. Structure it as a highly engaging EXPLAINER / SUMMARY VIDEO with ${targetSlides} slides totaling exactly ${duration} seconds.
3. Tone: ${tone.toUpperCase()} — ${toneDesc}
4. Distill the original video's fluff into a tight, punchy, high-retention script.
5. Image prompts: Modern, clean visuals related to the video's topic. Bold, cinematic framing.
6. onScreenText: Highlight the most powerful quotes or takeaways from the original video.
7. narration: Conversational but authoritative. "Here's what you need to know about..." or "The main takeaway is..."
8. visualStyle should match the topic (e.g., "illustrated" for concepts, "realistic" for vlogs/tech).

Slides must sum to exactly ${duration} seconds.
CRITICAL: The TOTAL narration across all slides MUST be exactly around ${targetWordCount} words to ensure the video is exactly ${duration} seconds long.
Output ONLY valid JSON, no markdown fences.

${jsonSchema}`;
  }

  // Fallback (shouldn't happen)
  return `You are an expert video producer. Create a ${targetSlides}-slide storyboard for: "${input}". Duration: ${duration}s. Tone: ${tone}. CRITICAL: The TOTAL narration MUST be exactly around ${targetWordCount} words. Output ONLY valid JSON.\n${jsonSchema}`;
}

// ── Route handler ────────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const {
      input,
      type = 'idea',
      duration = 30,
      tone = 'professional',
      category = 'explainer',
    } = await req.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const targetSlides = duration <= 30 ? 4 : duration <= 60 ? 5 : duration <= 120 ? 6 : 8;
    const avgSlideDur = Math.round(duration / targetSlides);

    const prompt = buildMasterPrompt(input, type, duration, tone, category as Category, targetSlides, avgSlideDur);

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    const cleaned = text
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      return NextResponse.json({ error: 'Failed to parse AI response', raw: text }, { status: 500 });
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Restructure failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
