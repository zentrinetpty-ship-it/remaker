import { YoutubeTranscript } from 'youtube-transcript';
import { NextRequest, NextResponse } from 'next/server';

/** Extract YouTube video ID from any YouTube URL format */
function extractVideoId(url: string): string | null {
    try {
        const u = new URL(url);
        if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('?')[0];
        if (u.hostname.includes('youtube.com')) {
            const v = u.searchParams.get('v');
            if (v) return v;
            // Handle /shorts/ID and /embed/ID
            const match = u.pathname.match(/\/(shorts|embed|v)\/([a-zA-Z0-9_-]{11})/);
            if (match) return match[2];
        }
        return null;
    } catch {
        // Maybe just a plain video ID was passed
        if (/^[a-zA-Z0-9_-]{11}$/.test(url.trim())) return url.trim();
        return null;
    }
}

export async function POST(req: NextRequest) {
    try {
        const { url } = await req.json();
        if (!url) return NextResponse.json({ error: 'No URL provided' }, { status: 400 });

        const videoId = extractVideoId(url.trim());
        if (!videoId) return NextResponse.json({ error: 'Could not parse a YouTube video ID from the URL' }, { status: 400 });

        let transcriptItems;
        try {
            transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
        } catch {
            return NextResponse.json({
                error: 'Could not fetch transcript. The video may have captions disabled, be private, or age-restricted.',
            }, { status: 422 });
        }

        // Combine transcript into clean text (strip HTML tags & timestamps)
        const fullText = transcriptItems
            .map(t => t.text.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]*>/g, ''))
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();

        const totalSeconds = Math.round(
            (transcriptItems[transcriptItems.length - 1]?.offset ?? 0) / 1000 +
            (transcriptItems[transcriptItems.length - 1]?.duration ?? 0) / 1000
        );

        const wordCount = fullText.split(' ').length;

        return NextResponse.json({
            success: true,
            videoId,
            transcript: fullText,
            wordCount,
            durationSeconds: totalSeconds,
            segmentCount: transcriptItems.length,
        });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
