import { NextResponse } from 'next/server';

// Let the client know if a server-side ElevenLabs key is configured
// so it can hide the manual key input in the UI
export async function GET() {
    const hasKey = !!process.env.ELEVENLABS_API_KEY?.trim();
    return NextResponse.json({ hasKey });
}
