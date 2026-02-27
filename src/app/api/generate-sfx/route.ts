import { NextRequest, NextResponse } from 'next/server';

const ELEVENLABS_API = 'https://api.elevenlabs.io/v1';

export async function POST(req: NextRequest) {
    try {
        const { text, duration, promptInfluence, apiKey: clientKey } = await req.json();

        // Use client-supplied key first, then fall back to server env var
        const apiKey = clientKey?.trim() || process.env.ELEVENLABS_API_KEY?.trim();

        if (!text?.trim()) {
            return NextResponse.json({ error: 'No prompt text provided' }, { status: 400 });
        }
        if (!apiKey) {
            return NextResponse.json({ error: 'ElevenLabs API key is required' }, { status: 400 });
        }

        const body: any = {
            text: text.trim(),
        };

        if (duration) body.duration_seconds = duration;
        if (promptInfluence !== undefined) body.prompt_influence = promptInfluence;

        const response = await fetch(`${ELEVENLABS_API}/sound-generation`, {
            method: 'POST',
            headers: {
                'xi-api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg',
            },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errBody = await response.text();
            console.error('[ElevenLabs SFX] Error:', response.status, errBody);
            let message = `ElevenLabs error ${response.status}`;
            if (response.status === 401) message = 'Invalid ElevenLabs API key';
            else if (response.status === 429) message = 'Rate limit reached — wait a moment and try again';
            else if (response.status === 422) message = 'Prompt too long or invalid parameters';
            else if (response.status === 400) {
                try {
                    const parsed = JSON.parse(errBody);
                    if (parsed.detail && parsed.detail.message) {
                        message = parsed.detail.message;
                    }
                } catch (e) { }
            }
            return NextResponse.json({ error: message }, { status: response.status });
        }

        // Stream audio bytes back as mp3
        const audioBuffer = await response.arrayBuffer();
        return new NextResponse(audioBuffer, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Content-Length': String(audioBuffer.byteLength),
                'Cache-Control': 'no-store',
            },
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'SFX generation failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
