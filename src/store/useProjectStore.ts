import { create } from 'zustand';

export interface Slide {
    id: string;
    title: string;
    narration: string;
    duration: number;
    imagePrompt: string;
    videoPrompt: string;
    transition: string;
    onScreenText?: string;
    visualStyle: string;
    // Asset state
    assetType: 'none' | 'generated' | 'uploaded';
    assetUrl: string | null;
    assetGenerating: boolean;
    voiceUrl?: string;
}

export interface ProjectData {
    title: string;
    duration: number;
    style: string;
    colorScheme: string;
    voiceoverStyle: string;
    musicMood: string;
    slides: Slide[];
}

export type VideoCategory =
    | 'news'
    | 'explainer'
    | 'cartoon'
    | 'ebook'
    | 'biography'
    | 'tutorial'
    | 'datastory'
    | 'youtube'
    | 'remaker';

type Step = 'landing' | 'processing' | 'storyboard' | 'assets' | 'ready';

interface ProjectState {
    rawInput: string;
    inputType: 'script' | 'idea';
    videoDuration: number;
    videoTone: string;
    videoCategory: VideoCategory;
    videoCountry: string | null;
    step: Step;
    project: ProjectData | null;
    error: string | null;
    setRawInput: (input: string) => void;
    setInputType: (type: 'script' | 'idea') => void;
    setVideoDuration: (d: number) => void;
    setVideoTone: (t: string) => void;
    setVideoCategory: (c: VideoCategory) => void;
    setVideoCountry: (c: string | null) => void;
    setStep: (step: Step) => void;
    setProject: (p: ProjectData) => void;
    setError: (e: string | null) => void;
    updateSlide: (id: string, updates: Partial<Slide>) => void;
    reset: () => void;
}

export const useProjectStore = create<ProjectState>((set) => ({
    rawInput: '',
    inputType: 'idea',
    videoDuration: 30,
    videoTone: 'professional',
    videoCategory: 'explainer',
    videoCountry: null,
    step: 'landing',
    project: null,
    error: null,
    setRawInput: (rawInput) => set({ rawInput }),
    setInputType: (inputType) => set({ inputType }),
    setVideoDuration: (videoDuration) => set({ videoDuration }),
    setVideoTone: (videoTone) => set({ videoTone }),
    setVideoCategory: (videoCategory) => set({ videoCategory }),
    setVideoCountry: (videoCountry) => set({ videoCountry }),
    setStep: (step) => set({ step }),
    setProject: (project) => set({ project }),
    setError: (error) => set({ error }),
    updateSlide: (id, updates) =>
        set((state) => ({
            project: state.project
                ? {
                    ...state.project,
                    slides: state.project.slides.map((s) =>
                        s.id === id ? { ...s, ...updates } : s
                    ),
                }
                : null,
        })),
    reset: () => set({
        rawInput: '',
        videoDuration: 30,
        videoTone: 'professional',
        videoCategory: 'explainer',
        videoCountry: null,
        step: 'landing',
        project: null,
        error: null,
    }),
}));
