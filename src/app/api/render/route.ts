import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { NextResponse } from 'next/server';
import path from 'path';
import os from 'os';
import fs from 'fs';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { projectTitle, project } = body;

        console.log("Starting real backend render for:", projectTitle || 'Untitled Project');

        // Calculate exact duration to match preview
        const durationInSeconds = project?.slides?.reduce((acc: number, slide: any) => acc + (slide.duration || 6), 0) || 5;
        const fps = 30;
        const durationInFrames = Math.max(150, Math.floor(durationInSeconds * fps));

        // Format a safe file name based on title and project ID
        const safeTitle = (projectTitle || 'ExplainaPro-Video').replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const fileName = `${safeTitle}-${Date.now()}.mp4`;

        // Output directory (public folder so Next.js can serve it immediately)
        const outputDir = path.join(process.cwd(), 'public', 'renders');
        if (!fs.existsSync(outputDir)) {
            fs.mkdirSync(outputDir, { recursive: true });
        }
        const outputPath = path.join(outputDir, fileName);

        // 1. Bundle the Remotion project
        console.log("Bundling Remotion project...");
        const bundled = await bundle({
            // Path to the entry point
            entryPoint: path.resolve(process.cwd(), 'src/remotion/index.ts'),
            // Webpack config overrides could go here if needed
        });

        // 2. Select Composition
        console.log("Selecting composition MainVideo...");
        const composition = await selectComposition({
            serveUrl: bundled,
            id: 'MainVideo',
            inputProps: {
                slides: project?.slides || [],
                primaryColor: project?.primaryColor || '#7c3aed',
                selectedFont: project?.selectedFont || 'Inter',
                captionMode: 'sentence', // Fallbacks
                captionStyleId: 'default',
            },
        });

        // 3. Render Media
        console.log(`Rendering ${durationInFrames} frames at ${fps} fps...`);
        await renderMedia({
            composition,
            serveUrl: bundled,
            codec: 'h264',
            outputLocation: outputPath,
            inputProps: {
                slides: project?.slides || [],
                primaryColor: project?.primaryColor || '#7c3aed',
                selectedFont: project?.selectedFont || 'Inter',
                captionMode: 'sentence',
                captionStyleId: 'default',
            },
            onProgress: ({ progress }) => {
                console.log(`Rendering progress: ${Math.round(progress * 100)}%`);
            }
        });

        console.log("Render complete! Saved to:", outputPath);

        // Return a public URL that the frontend can download
        return NextResponse.json({
            success: true,
            downloadUrl: `/renders/${fileName}`,
            message: 'Video rendering completed successfully.'
        });

    } catch (error) {
        console.error('Error rendering video:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to render video.' },
            { status: 500 }
        );
    }
}
