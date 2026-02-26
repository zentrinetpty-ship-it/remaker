import { create } from 'zustand';

interface BrandKitState {
    primaryColor: string;
    selectedFont: string;
    setPrimaryColor: (color: string) => void;
    setSelectedFont: (font: string) => void;
}

export const useBrandKitStore = create<BrandKitState>((set) => ({
    primaryColor: '#7c3aed',
    selectedFont: 'Inter',
    setPrimaryColor: (color) => set({ primaryColor: color }),
    setSelectedFont: (font) => set({ selectedFont: font }),
}));
