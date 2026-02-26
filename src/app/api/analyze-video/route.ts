import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleAIFileManager } from '@google/generative-ai/server';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import os from 'os';

export async function POST(req: Request) {
    let tempFilePath: string | null = null;
    let uploadedFileDetails: any = null;

    try {
        const formData = await req.formData();
        const file = formData.get('video') as File | null;

        if (!file) {
            return NextResponse.json({ error: 'No video file provided' }, { status: 400 });
        }

        const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
        if (!apiKey) {
            return NextResponse.json({ error: 'Missing Gemini API Key' }, { status: 500 });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const fileManager = new GoogleAIFileManager(apiKey);

        // 1. Write the uploaded file to a temporary location locally
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        tempFilePath = join(os.tmpdir(), `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '')}`);
        await writeFile(tempFilePath, buffer);

        // 2. Upload to Google AI Platform
        const uploadResult = await fileManager.uploadFile(tempFilePath, {
            mimeType: file.type || "video/mp4",
            displayName: "VideoRemakerReference",
        });
        uploadedFileDetails = uploadResult.file;

        // 3. Wait for the file to be processed (videos take a moment)
        let fileStatus = await fileManager.getFile(uploadedFileDetails.name);
        let retries = 0;
        while (fileStatus.state === "PROCESSING" && retries < 15) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            fileStatus = await fileManager.getFile(uploadedFileDetails.name);
            retries++;
        }

        if (fileStatus.state === "FAILED") {
            throw new Error("Video processing failed on Gemini's side.");
        }

        // 4. Prompt Gemini 1.5 Pro to analyze the video and write a completely new similar script
        // Note: Using 1.5 Pro as it is heavily optimized for multi-modal video understanding.
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

        const prompt = `You are a professional video scriptwriter. I am providing you with a reference video.
Your job is to act as a "Video Remaker".
Analyze the visual content, the audio/transcription, the pacing, and the overall style of this video.
Then, write a completely original but conceptually similar explainer video script that covers the same general thesis, but uses different examples, slightly different angles, and entirely new wording.
It should feel like a 'remake' or 'spin-off' of the original video.

Return ONLY a JSON response in the exact following structure:
{
  "topic": "A snappy, intriguing title for your new remade script",
  "script": "The full voiceover script text. Do not include visual directions in this field, just the spoken text."
}`;

        const result = await model.generateContent([
            {
                fileData: {
                    mimeType: fileStatus.mimeType,
                    fileUri: fileStatus.uri
                }
            },
            { text: prompt }
        ]);

        const textResponse = result.response.text().trim();
        const cleanedJsonText = textResponse.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

        let parsed;
        try {
            parsed = JSON.parse(cleanedJsonText);
        } catch (e) {
            throw new Error("Failed to parse Gemini JSON output structure.");
        }

        // Clean up locally and remotely
        try {
            if (tempFilePath) await unlink(tempFilePath);
            if (uploadedFileDetails) await fileManager.deleteFile(uploadedFileDetails.name);
        } catch (e) {
            console.error("Cleanup error (ignored):", e);
        }

        return NextResponse.json({
            success: true,
            topic: parsed.topic || "Remade Video Topic",
            script: parsed.script || "Failed to generate script."
        });
    } catch (error) {
        console.error('Error analyzing video:', error);

        // Always attempt cleanup
        try {
            if (tempFilePath) await unlink(tempFilePath);
            if (uploadedFileDetails) {
                const fileManager = new GoogleAIFileManager(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);
                await fileManager.deleteFile(uploadedFileDetails.name);
            }
        } catch (e) {
            // Ignored
        }

        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to analyze video.' },
            { status: 500 }
        );
    }
}
