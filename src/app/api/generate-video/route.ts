import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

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

        const pexelsKey = process.env.PEXELS_API_KEY;
        const geminiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

        // Fallback or early return logic if keys are missing
        if (!pexelsKey || !geminiKey) {
            console.warn("PEXELS_API_KEY or GOOGLE_GENERATIVE_AI_API_KEY missing. Falling back to mock videos.");
            const delay = Math.floor(Math.random() * 2000) + 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
            return NextResponse.json({
                success: true,
                video: MOCK_VIDEOS[Math.floor(Math.random() * MOCK_VIDEOS.length)],
                mimeType: 'video/mp4',
            });
        }

        // 1. Use Gemini to extract a highly relevant 1-2 word search query
        const genAI = new GoogleGenerativeAI(geminiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        const prompt = `You are an expert stock video searcher.
I have the following detailed scene description for a video slide:
"${description}"

Extract the SINGLE most important, visually defining concept from this description in 1 or 2 words max.
Examples: "office workers", "abstract data", "nature landscape", "happy couple", "neon city".
Reply with ONLY the 1-2 words. No quotes, no punctuation.`;

        const queryResult = await model.generateContent(prompt);
        let searchQuery = queryResult.response.text().trim().toLowerCase();

        // Backup query if Gemini fails or overthinks it
        if (!searchQuery || searchQuery.length > 50) {
            searchQuery = "abstract background";
        }

        // 2. Search Pexels for a matching video
        const pexelsRes = await fetch(`https://api.pexels.com/videos/search?query=${encodeURIComponent(searchQuery)}&per_page=3&orientation=landscape`, {
            headers: {
                Authorization: pexelsKey
            }
        });

        if (!pexelsRes.ok) {
            throw new Error(`Pexels API failed with status ${pexelsRes.status}`);
        }

        const pexelsData = await pexelsRes.json();

        // 3. Extract the best HD (or highest quality) video file link
        if (pexelsData.videos && pexelsData.videos.length > 0) {
            // Grab the first video, and find an HD (720p or 1080p) file link
            const video = pexelsData.videos[0];
            const videoFiles = video.video_files || [];

            // Prefer HD, otherwise fallback to the first available mp4
            const hdFile = videoFiles.find((f: any) => f.quality === 'hd') || videoFiles[0];

            if (hdFile && hdFile.link) {
                return NextResponse.json({
                    success: true,
                    video: hdFile.link,
                    mimeType: hdFile.file_type || 'video/mp4',
                    _searchQuery: searchQuery // Return this for debugging/curiosity
                });
            }
        }

        // Fallback if no specific results found
        console.warn(`No Pexels results found for query: "${searchQuery}". Falling back to mock videos.`);
        return NextResponse.json({
            success: true,
            video: MOCK_VIDEOS[Math.floor(Math.random() * MOCK_VIDEOS.length)],
            mimeType: 'video/mp4',
        });

    } catch (err: unknown) {
        console.error('Video generation failed:', err);
        // Even on error, return a mock rather than completely breaking the frontend presentation
        return NextResponse.json({
            success: true,
            video: MOCK_VIDEOS[Math.floor(Math.random() * MOCK_VIDEOS.length)],
            mimeType: 'video/mp4',
        });
    }
}
