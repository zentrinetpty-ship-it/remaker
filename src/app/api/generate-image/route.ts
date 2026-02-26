import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

export async function POST(req: NextRequest) {
    try {
        const { description, style } = await req.json();

        if (!description) {
            return NextResponse.json({ error: 'Description is required' }, { status: 400 });
        }

        // Use Gemini 2.0 Flash experimental image generation
        const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp-image-generation' });

        const prompt = `Generate a high-quality, professional image for a video background: ${description}. Style: ${style || 'cinematic, modern, clean'}. Make it visually striking and suitable for an explainer video.`;

        const result = await model.generateContent({
            contents: [{ role: 'user', parts: [{ text: prompt }] }],
            generationConfig: {
                // @ts-expect-error – responseModalities is supported in this model but not yet typed
                responseModalities: ['Text', 'Image'],
            },
        });

        const parts = result.response.candidates?.[0]?.content?.parts ?? [];

        for (const part of parts) {
            if (part.inlineData) {
                return NextResponse.json({
                    success: true,
                    image: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
                    mimeType: part.inlineData.mimeType,
                });
            }
        }

        return NextResponse.json({ error: 'No image generated' }, { status: 500 });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Image generation failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
