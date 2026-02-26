import { NextRequest, NextResponse } from 'next/server';

const MOCK_VIDEOS = [
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
];

export async function POST(req: NextRequest) {
    try {
        const { description } = await req.json();

        if (!description) {
            return NextResponse.json({ error: 'Description is required' }, { status: 400 });
        }

        // Simulate network delay for AI video generation (3-5 seconds)
        const delay = Math.floor(Math.random() * 2000) + 3000;
        await new Promise(resolve => setTimeout(resolve, delay));

        // Pick a random mock video
        const randomVideo = MOCK_VIDEOS[Math.floor(Math.random() * MOCK_VIDEOS.length)];

        return NextResponse.json({
            success: true,
            video: randomVideo,
            mimeType: 'video/mp4',
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Video generation failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
