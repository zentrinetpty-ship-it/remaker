import { NextRequest, NextResponse } from 'next/server';

const ELEVENLABS_API = 'https://api.elevenlabs.io/v1';

// Default free-tier voices you can use without a paid plan
export const ELEVENLABS_VOICES = [
    { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', accent: 'American', gender: 'Female', style: 'Calm' },
    { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi', accent: 'American', gender: 'Female', style: 'Strong' },
    { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', accent: 'American', gender: 'Female', style: 'Soft' },
    { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni', accent: 'American', gender: 'Male', style: 'Well-Rounded' },
    { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli', accent: 'American', gender: 'Female', style: 'Emotional' },
    { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh', accent: 'American', gender: 'Male', style: 'Deep' },
    { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold', accent: 'American', gender: 'Male', style: 'Crisp' },
    { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', accent: 'American', gender: 'Male', style: 'Deep' },
    { id: 'yoZ06aMxZJJ28mfd3POQ', name: 'Sam', accent: 'American', gender: 'Male', style: 'Raspy' },
    { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Charlie', accent: 'Australian', gender: 'Male', style: 'Natural' },
    { id: 'XB0fDUnXU5powFXDhCwa', name: 'Charlotte', accent: 'Swedish', gender: 'Female', style: 'Seductive' },
    { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica', accent: 'American', gender: 'Female', style: 'Expressive' },
];

export async function POST(req: NextRequest) {
    try {
        const { text, voiceId, apiKey: clientKey, stability = 0.5, similarityBoost = 0.8, style = 0.2, modelId = 'eleven_turbo_v2' } = await req.json();

        // Use client-supplied key first, then fall back to server env var
        const apiKey = clientKey?.trim() || process.env.ELEVENLABS_API_KEY?.trim();

        if (!text?.trim()) {
            return NextResponse.json({ error: 'No text provided' }, { status: 400 });
        }
        if (!apiKey) {
            return NextResponse.json({ error: 'ElevenLabs API key is required' }, { status: 400 });
        }
        const voice = voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default: Rachel

        const response = await fetch(`${ELEVENLABS_API}/text-to-speech/${voice}`, {
            method: 'POST',
            headers: {
                'xi-api-key': apiKey,
                'Content-Type': 'application/json',
                'Accept': 'audio/mpeg',
            },
            body: JSON.stringify({
                text: text.trim(),
                model_id: modelId,
                voice_settings: {
                    stability,
                    similarity_boost: similarityBoost,
                    style,
                    use_speaker_boost: true,
                },
            }),
        });

        if (!response.ok) {
            const errBody = await response.text();
            console.error('[ElevenLabs] Error:', response.status, errBody);
            let message = `ElevenLabs error ${response.status}`;
            if (response.status === 401) message = 'Invalid ElevenLabs API key';
            else if (response.status === 429) message = 'Rate limit reached — wait a moment and try again';
            else if (response.status === 422) message = 'Text too long or invalid characters';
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
        const message = err instanceof Error ? err.message : 'Voice generation failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
