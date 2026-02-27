import { NextRequest, NextResponse } from 'next/server';

const FREESOUND_API = 'https://freesound.org/apiv2';

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const query = searchParams.get('q');
        const filter = searchParams.get('filter') || ''; // e.g. 'duration:[1.0 TO 15.0]'

        const apiKey = process.env.FREESOUND_API_KEY;

        if (!apiKey) {
            return NextResponse.json({ error: 'FREESOUND_API_KEY is not configured on the server' }, { status: 400 });
        }
        if (!query) {
            return NextResponse.json({ error: 'Search query (q) is required' }, { status: 400 });
        }

        const url = `${FREESOUND_API}/search/text/?query=${encodeURIComponent(query)}&filter=${encodeURIComponent(filter)}&fields=id,name,previews,duration,username,tags&token=${apiKey}`;

        const response = await fetch(url);

        if (!response.ok) {
            const err = await response.text();
            console.error('[Freesound API] Error:', response.status, err);
            return NextResponse.json({ error: `Freesound error: ${response.status}` }, { status: response.status });
        }

        const data = await response.json();
        return NextResponse.json(data);
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to search audio';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
