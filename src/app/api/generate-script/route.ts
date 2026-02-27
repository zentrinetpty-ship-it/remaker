import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: NextRequest) {
  try {
    const { topic, category, duration, tone, slideCount } = await req.json()

    const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY
    if (!geminiKey) {
      return NextResponse.json({ error: 'Missing Gemini API Key' }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(geminiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const categoryPrompts = {
      news: `Create a news video script about "${topic}" based on current events. Research multiple credible sources and present a balanced, factual report.`,
      explainer: `Create an explainer video script about "${topic}" for beginners. Break down complex concepts into simple, understandable terms.`,
      cartoon: `Create a cartoon animation script about "${topic}" with character-driven storytelling and humorous elements.`,
      ebook: `Create a video summary script about the book "${topic}". Extract key insights and present them in an engaging way.`,
      biography: `Create a biographical documentary script about "${topic}". Focus on key life events and their impact.`,
      tutorial: `Create a step-by-step tutorial script about "${topic}". Make it practical and easy to follow.`,
      datastory: `Create a data-driven narrative script about "${topic}". Present statistics and trends in a compelling visual story.`,
      youtube: `Create an analysis script based on this YouTube content: "${topic}". Extract key insights and add commentary.`,
      remaker: `Create a remake script inspired by "${topic}". Keep the core concept but present it with fresh examples and perspectives.`
    }

    const prompt = `
${categoryPrompts[category as keyof typeof categoryPrompts] || categoryPrompts.explainer}

Requirements:
- Duration: ${duration} seconds total
- Tone: ${tone}
- Number of slides: ${slideCount}
- Each slide should be approximately ${Math.round(duration / slideCount)} seconds

Return ONLY a JSON array in this exact format:
[
  {
    "slideNumber": 1,
    "script": "Voiceover text for slide 1",
    "visualDescription": "Visual description for slide 1",
    "duration": ${Math.round(duration / slideCount)}
  },
  ...
]
`

    const result = await model.generateContent(prompt)
    const response = result.response.text()
    
    // Clean and parse JSON
    const cleanedResponse = response.replace(/```json\n?|\n?```/g, '').trim()
    let slides
    
    try {
      slides = JSON.parse(cleanedResponse)
    } catch (e) {
      // Fallback if JSON parsing fails
      slides = Array.from({ length: slideCount }, (_, i) => ({
        slideNumber: i + 1,
        script: `Content for slide ${i + 1} about ${topic}`,
        visualDescription: `Visual for slide ${i + 1}`,
        duration: Math.round(duration / slideCount)
      }))
    }

    return NextResponse.json({
      success: true,
      slides: slides.map((slide: any, index: number) => ({
        id: `slide-${index + 1}`,
        order: index,
        script: slide.script,
        visualDescription: slide.visualDescription,
        duration: slide.duration
      }))
    })

  } catch (error) {
    console.error('Script generation failed:', error)
    return NextResponse.json(
      { error: 'Failed to generate script' },
      { status: 500 }
    )
  }
}
