'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import TopNavigation from '@/components/editor/TopNavigation';
import LeftSidebar from '@/components/editor/LeftSidebar';
import CanvasPreview from '@/components/editor/CanvasPreview';
import RightSidebar from '@/components/editor/RightSidebar';
import BottomPanel from '@/components/editor/BottomPanel';
import { useProjectStore } from '@/store/useProjectStore';
import { Loader2 } from 'lucide-react';

export default function EditorPage() {
    const params = useParams();
    const router = useRouter();
    const { setProject, setVideoDuration, setVideoTone, setVideoCategory, setSlideCount, setAssetType, setVideoProvider, setStep } = useProjectStore();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const projectId = params.projectId as string;
        if (projectId && projectId !== 'new') {
            loadProject(projectId);
        } else {
            setLoading(false);
        }
    }, [params.projectId]);

    const loadProject = async (projectId: string) => {
        try {
            const response = await fetch(`/api/projects/${projectId}`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to load project');
            }

            const project = data.project;
            
            // Convert database format back to frontend format
            const frontendProject = {
                title: project.title,
                duration: project.settings?.duration || 30,
                style: project.category,
                colorScheme: 'default',
                voiceoverStyle: project.settings?.voice_id || 'professional',
                musicMood: project.settings?.music_style || 'neutral',
                slides: project.slides?.map((slide: any) => ({
                    id: slide.id,
                    title: slide.script.split(' ').slice(0, 5).join(' '),
                    narration: slide.script,
                    duration: slide.duration,
                    imagePrompt: slide.visual_description,
                    videoPrompt: slide.visual_description,
                    transition: 'fade',
                    onScreenText: '',
                    visualStyle: 'modern',
                    assetType: slide.image_url ? 'image' : slide.video_url ? 'video' : 'none',
                    assetUrl: slide.image_url || slide.video_url || null,
                    assetGenerating: false,
                    voiceUrl: slide.voice_url,
                    vfx: undefined
                })) || []
            };

            // Update store with loaded project data
            setProject(frontendProject);
            setVideoDuration(project.settings?.duration || 30);
            setVideoTone(project.settings?.tone || 'professional');
            setVideoCategory(project.category as any);
            setSlideCount(project.settings?.slide_count || 5);
            setAssetType(project.settings?.asset_type as any || 'image');
            setVideoProvider(project.settings?.video_provider as any || 'pexels');
            setStep('ready');

        } catch (error) {
            console.error('Failed to load project:', error);
            setError(error instanceof Error ? error.message : 'Failed to load project');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mb-4" />
                <p className="text-slate-600">Loading project...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 items-center justify-center">
                <div className="text-center">
                    <p className="text-red-600 mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/projects')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Back to Projects
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 font-sans select-none relative">
            {/* Constrained Container */}
            <div className="flex flex-col h-full max-w-[1600px] w-full mx-auto p-2 sm:p-4 pb-0 bg-slate-50 relative">

                {/* Top Navigation Bar */}
                <TopNavigation />

                {/* Main Workspace (Floating Panels) */}
                <div className="flex flex-1 overflow-hidden min-h-0 pt-2 gap-2">
                    {/* Left Sidebar */}
                    <LeftSidebar />

                    {/* Canvas Preview - Center */}
                    <div className="flex-1 flex flex-col min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm relative z-0">
                        <CanvasPreview />
                    </div>

                    {/* Right Sidebar */}
                    <RightSidebar />
                </div>

                <div className="pt-2 pb-2 sm:pb-4">
                    {/* Bottom Timeline Panel */}
                    <BottomPanel />
                </div>
            </div>
        </div>
    );
}
