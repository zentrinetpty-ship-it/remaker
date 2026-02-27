import { NextRequest, NextResponse } from 'next/server';

const PIXABAY_API = 'https://pixabay.com/api/';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');
        const type = searchParams.get('type') || 'video'; // 'video' or 'image'

        const apiKey = process.env.PIXABAY_API_KEY;

        if (!apiKey) {
            return NextResponse.json({ error: 'PIXABAY_API_KEY is not configured on the server' }, { status: 400 });
        }
        if (!query) {
            return NextResponse.json({ error: 'Search query (q) is required' }, { status: 400 });
        }

        let url = '';
        if (type === 'video') {
            url = `${PIXABAY_API}videos/?key=${apiKey}&q=${encodeURIComponent(query)}&safesearch=true&per_page=20`;
        } else {
            url = `${PIXABAY_API}?key=${apiKey}&q=${encodeURIComponent(query)}&safesearch=true&per_page=20&image_type=photo`;
        }

        const response = await fetch(url);

        if (!response.ok) {
            const err = await response.text();
            console.error('[Pixabay API] Error:', response.status, err);
            return NextResponse.json({ error: `Pixabay error: ${response.status}` }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to search assets';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
