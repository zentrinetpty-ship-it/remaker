import { create } from 'zustand';

export interface Asset {
    id: string;
    name: string;
    type: 'video' | 'image' | 'audio';
    url: string;
}

interface EditorState {
    playheadPosition: number;
    isPlaying: boolean;
    selectedSceneId: string | null;
    activeAssets: Asset[];
    setPlayheadPosition: (pos: number) => void;
    setIsPlaying: (playing: boolean) => void;
    setSelectedSceneId: (id: string | null) => void;
    addAsset: (asset: Asset) => void;
    removeAsset: (id: string) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    playheadPosition: 0,
    isPlaying: false,
    selectedSceneId: null,
    activeAssets: [],
    setPlayheadPosition: (pos) => set({ playheadPosition: pos }),
    setIsPlaying: (playing) => set({ isPlaying: playing }),
    setSelectedSceneId: (id) => set({ selectedSceneId: id }),
    addAsset: (asset) => set((state) => ({ activeAssets: [...state.activeAssets, asset] })),
    removeAsset: (id) => set((state) => ({ activeAssets: state.activeAssets.filter((a) => a.id !== id) })),
}));
