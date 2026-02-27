'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Image, Wand2, Upload, Search, ChevronRight,
    Music2, Zap, Type, Users, Play, Pause, Plus, Mic2,
    Heart, Share2, Twitter, Instagram, Youtube, Star, CheckCircle2, Film, Loader2, Download
} from 'lucide-react';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import AiGenerationPanel from '@/components/editor/AiGenerationPanel';
import VoicePanel from '@/components/editor/VoicePanel';
import { useProjectStore } from '@/store/useProjectStore';
import { useEditorStore } from '@/store/useEditorStore';

// --- DATA ---
const SCRIPT_SEGMENTS = [
    { id: '1', time: '0:00', text: 'Welcome to ExplainaPro, the next-generation AI video editor that transforms your ideas...' },
    { id: '2', time: '0:08', text: 'With our powerful Canvas-first approach, creating stunning explainer videos has never been easier.' },
    { id: '3', time: '0:16', text: 'Simply drag your assets, configure your brand kit, and let our AI handle the rest.' },
    { id: '4', time: '0:24', text: 'From dynamic subtitles to intelligent transitions, every detail is handled with precision.' },
];

export const CAPTION_STYLES = [
    {
        id: 'bold-pop',
        name: 'Bold Pop',
        description: 'High-impact yellow highlight with black text',
        preview: { bg: '#FBBF24', text: '#000000', border: 'none', fontWeight: '900', fontSize: 15, borderRadius: 4, textTransform: 'uppercase' as const, letterSpacing: '0.05em', shadow: '0 4px 12px rgba(251,191,36,0.5)' },
    },
    {
        id: 'netflix',
        name: 'Netflix Style',
        description: 'White bold text with dark drop-shadow',
        preview: { bg: 'transparent', text: '#FFFFFF', border: 'none', fontWeight: '800', fontSize: 15, borderRadius: 0, textTransform: 'none' as const, letterSpacing: '0', shadow: '2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000' },
    },
    {
        id: 'minimal',
        name: 'Minimal',
        description: 'Clean white text, semi-transparent bg',
        preview: { bg: 'rgba(0,0,0,0.55)', text: '#FFFFFF', border: '1px solid rgba(255,255,255,0.1)', fontWeight: '400', fontSize: 13, borderRadius: 6, textTransform: 'none' as const, letterSpacing: '0', shadow: 'none' },
    },
    {
        id: 'tiktok',
        name: 'TikTok Karaoke',
        description: 'Word-by-word color highlight on dark pill',
        preview: { bg: 'rgba(20,20,20,0.85)', text: '#FF2D55', border: '2px solid #FF2D55', fontWeight: '700', fontSize: 14, borderRadius: 20, textTransform: 'none' as const, letterSpacing: '0', shadow: '0 0 20px rgba(255,45,85,0.4)' },
    },
    {
        id: 'cinematic',
        name: 'Cinematic',
        description: 'Italic serif with elegant bottom bar',
        preview: { bg: 'transparent', text: '#F3F4F6', border: 'none', fontWeight: '300', fontSize: 14, borderRadius: 0, textTransform: 'none' as const, letterSpacing: '0.15em', shadow: 'none', fontStyle: 'italic' },
    },
    {
        id: 'glass',
        name: 'Glassmorphic',
        description: 'Frosted glass pill with blur',
        preview: { bg: 'rgba(255,255,255,0.08)', text: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', fontWeight: '600', fontSize: 13, borderRadius: 16, textTransform: 'none' as const, letterSpacing: '0', shadow: 'inset 0 1px 0 rgba(255,255,255,0.1)' },
    },
    {
        id: 'neon',
        name: 'Neon Glow',
        description: 'Electric color with outer glow effect',
        preview: { bg: 'transparent', text: '#00F5FF', border: 'none', fontWeight: '700', fontSize: 14, borderRadius: 0, textTransform: 'uppercase' as const, letterSpacing: '0.08em', shadow: '0 0 10px #00F5FF, 0 0 30px #00F5FF80' },
    },
    {
        id: 'wordsub',
        name: 'Word Sub',
        description: 'Each word on its own timed pill',
        preview: { bg: '#7C3AED', text: '#FFFFFF', border: 'none', fontWeight: '700', fontSize: 13, borderRadius: 8, textTransform: 'none' as const, letterSpacing: '0', shadow: '0 4px 16px rgba(124,58,237,0.5)' },
    },
];

// Zustand for caption style (added inline for simplicity)
import { create } from 'zustand';
export type CaptionMode = 'sentence' | 'lines' | 'words' | 'always';
interface CaptionStore {
    activeCaptionStyleId: string;
    setActiveCaptionStyleId: (id: string) => void;
    captionMode: CaptionMode;
    setCaptionMode: (m: CaptionMode) => void;
}
export const useCaptionStore = create<CaptionStore>((set) => ({
    activeCaptionStyleId: 'bold-pop',
    setActiveCaptionStyleId: (id) => set({ activeCaptionStyleId: id }),
    captionMode: 'lines',
    setCaptionMode: (captionMode) => set({ captionMode }),
}));

type TabKey = 'script' | 'assets' | 'music' | 'sfx' | 'voice' | 'captions' | 'ai' | 'follow' | 'effects';

const TABS: { key: TabKey; icon: React.ElementType; label: string }[] = [
    { key: 'script', icon: FileText, label: 'Script' },
    { key: 'assets', icon: Image, label: 'Assets' },
    { key: 'music', icon: Music2, label: 'Music' },
    { key: 'sfx', icon: Zap, label: 'SFX' },
    { key: 'voice', icon: Mic2, label: 'Voice' },
    { key: 'captions', icon: Type, label: 'Captions' },
    { key: 'effects', icon: Film, label: 'Effects' },
    { key: 'ai', icon: Wand2, label: 'AI' },
    { key: 'follow', icon: Users, label: 'Follow' },
];

// ─── Sub-panel components ───────────────────────────────────────────────────

function ScriptPanel() {
    const { project } = useProjectStore();

    // Use project slides if available, otherwise fall back to mock
    if (project?.slides?.length) {
        const slides = project.slides.reduce((acc, slide) => {
            const mins = Math.floor(acc.cursor / 60);
            const secs = Math.floor(acc.cursor % 60);
            const timeLabel = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            const entry = { id: slide.id, time: timeLabel, title: slide.title, text: slide.narration, imagePrompt: slide.imagePrompt, assetUrl: slide.assetUrl };
            acc.items.push(entry);
            acc.cursor += slide.duration || 6;
            return acc;
        }, { items: [] as Array<{ id: string; time: string; title: string; text: string; imagePrompt?: string; assetUrl?: string | null }>, cursor: 0 }).items;

        return (
            <div className="p-3 space-y-2">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Script — {project.slides.length} Slides</p>
                    <span className="text-[9px] text-violet-400">{project.title?.slice(0, 18)}{project.title?.length > 18 ? '…' : ''}</span>
                </div>
                {slides.map((seg) => (
                    <motion.div key={seg.id} whileHover={{ x: 2 }} className="rounded-xl bg-white/5 border border-white/5 hover:border-violet-400/50 hover:shadow-sm cursor-pointer transition-all group overflow-hidden">
                        {seg.assetUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={seg.assetUrl} alt={seg.title} className="w-full h-14 object-cover" />
                        )}
                        <div className="p-2">
                            <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-[10px] font-mono text-violet-300 bg-violet-500/20 px-1.5 py-0.5 rounded">{seg.time}</span>
                                <span className="text-[10px] text-slate-200 font-medium truncate">{seg.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{seg.text}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        );
    }

    // Fallback: mock data
    return (
        <div className="p-3 space-y-2">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Script Segments</p>
            {SCRIPT_SEGMENTS.map((seg) => (
                <motion.div key={seg.id} whileHover={{ x: 2 }} className="p-2 rounded-lg bg-white/5 border border-white/5 hover:border-white/20 hover:shadow-sm cursor-pointer transition-all group">
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-mono text-violet-300 bg-violet-500/20 px-1.5 py-0.5 rounded">{seg.time}</span>
                        <ChevronRight className="w-2.5 h-2.5 text-slate-500 group-hover:text-slate-300" />
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">{seg.text}</p>
                </motion.div>
            ))}
        </div>
    );
}

function AssetsPanel() {
    const { primaryColor } = useBrandKitStore();
    const { playheadPosition } = useEditorStore();
    const { project, updateSlide } = useProjectStore();
    const [search, setSearch] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [generating, setGenerating] = useState<{ id: string; type: 'image' | 'video' } | null>(null);
    const [imageStyle, setImageStyle] = useState('Cinematic');

    // Pixabay state
    const [assets, setAssets] = useState<any[]>([]);
    const [searchingAssets, setSearchingAssets] = useState(false);
    const [assetFilter, setAssetFilter] = useState<'all' | 'image' | 'video'>('all');

    const IMAGE_STYLES = ['Cinematic', '3D Render', 'Pixel Art', 'Anime', 'Digital Illustration', 'Photorealistic', 'Watercolor', 'Cyberpunk'];

    const performSearch = async (q: string) => {
        if (!q.trim()) return;
        setSearchingAssets(true);
        try {
            const res = await fetch(`/api/search/assets?q=${encodeURIComponent(q)}`);
            if (res.ok) {
                const data = await res.json();
                setAssets(data.results || []);
            }
        } catch (e) {
            console.error('Failed to search assets', e);
        } finally {
            setSearchingAssets(false);
        }
    };

    useEffect(() => {
        performSearch('business presentation');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const activeSlide = useMemo(() => {
        if (!project?.slides) return null;
        let cursor = 0;
        for (const sl of project.slides) {
            const slideDur = sl.duration || 6;
            if (playheadPosition >= cursor && playheadPosition < cursor + slideDur) {
                return sl;
            }
            cursor += slideDur;
        }
        return project.slides[project.slides.length - 1];
    }, [project, playheadPosition]);

    const addAssetToSlide = (asset: any) => {
        if (!activeSlide) return;
        updateSlide(activeSlide.id, {
            assetUrl: asset.url,
            assetType: asset.type
        });
    };

    const handleGenerate = async (slideId: string, type: 'image' | 'video', prompt: string) => {
        if (!prompt?.trim()) return;
        setGenerating({ id: slideId, type });
        try {
            const endpoint = type === 'image' ? '/api/generate-image' : '/api/generate-video';
            const body = type === 'image' ? { description: prompt, style: imageStyle } : { description: prompt };
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to generate');

            updateSlide(slideId, {
                assetUrl: type === 'image' ? data.image : data.video,
                assetType: 'generated'
            });
        } catch (e) {
            console.error(e);
            alert(`Failed to generate ${type}. See console for details.`);
        } finally {
            setGenerating(null);
        }
    };

    return (
        <div className="p-3 space-y-4 flex flex-col h-full">

            {/* Active Scene Generation */}
            {activeSlide && (
                <div className="bg-[#1e1e24] border border-white/5 rounded-xl overflow-hidden hover:border-violet-500/30 transition-colors shadow-sm flex-shrink-0">
                    <div className="p-2.5 bg-violet-900/10 border-b border-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <Wand2 className="w-3.5 h-3.5 text-violet-400" />
                            <p className="text-[10px] font-semibold text-slate-200 uppercase tracking-wide">Scene Media</p>
                        </div>
                        <span className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded text-violet-300 border border-violet-500/20 font-medium truncate max-w-[120px]">
                            {activeSlide.title}
                        </span>
                    </div>
                    <div className="p-2.5 space-y-3">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between mb-1">
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Image Prompt</p>
                                <select
                                    value={imageStyle}
                                    onChange={(e) => setImageStyle(e.target.value)}
                                    className="bg-transparent border-none text-[10px] text-violet-400 font-medium cursor-pointer outline-none hover:text-violet-300"
                                >
                                    {IMAGE_STYLES.map(s => <option key={s} value={s} className="bg-[#18181B]">{s}</option>)}
                                </select>
                            </div>
                            <textarea
                                value={activeSlide.imagePrompt}
                                onChange={(e) => updateSlide(activeSlide.id, { imagePrompt: e.target.value })}
                                rows={2}
                                placeholder="Describe the background image..."
                                className="w-full bg-black/20 text-[10px] text-slate-200 p-2 rounded-lg border border-white/10 focus:bg-black/40 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none resize-none transition-colors placeholder:text-slate-500"
                            />
                        </div>

                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-slate-400 mb-1 uppercase tracking-wider">Video Prompt</p>
                            <textarea
                                value={activeSlide.videoPrompt}
                                onChange={(e) => updateSlide(activeSlide.id, { videoPrompt: e.target.value })}
                                rows={2}
                                placeholder="Describe the video action..."
                                className="w-full bg-black/20 text-[10px] text-slate-200 p-2 rounded-lg border border-white/10 focus:bg-black/40 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 outline-none resize-none transition-colors placeholder:text-slate-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                                onClick={() => handleGenerate(activeSlide.id, 'image', activeSlide.imagePrompt || '')}
                                disabled={generating !== null || !activeSlide.imagePrompt?.trim()}
                                className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                {generating?.id === activeSlide.id && generating.type === 'image' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-400" /> : <Image className="w-3.5 h-3.5 text-slate-400" />}
                                <span className="text-[10px] font-medium text-slate-200">Gen Image</span>
                            </button>
                            <button
                                onClick={() => handleGenerate(activeSlide.id, 'video', activeSlide.videoPrompt || '')}
                                disabled={generating !== null || !activeSlide.videoPrompt?.trim()}
                                className="flex items-center justify-center gap-1.5 py-2 rounded-lg border border-transparent disabled:opacity-50 transition-colors shadow-md"
                                style={{ backgroundColor: primaryColor, color: 'white' }}
                            >
                                {generating?.id === activeSlide.id && generating.type === 'video' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Film className="w-3.5 h-3.5" />}
                                <span className="text-[10px] font-medium">Gen Video</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="relative flex-shrink-0">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && performSearch(search)}
                    placeholder="Search Pixabay..."
                    className="w-full bg-[#1e1e24] border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 shadow-sm"
                />
            </div>

            {/* Filter pills */}
            <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => setAssetFilter('all')} className="px-2 py-0.5 rounded-full text-[10px] border font-medium transition-colors" style={assetFilter === 'all' ? { backgroundColor: `${primaryColor}20`, borderColor: primaryColor, color: primaryColor } : { backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>All</button>
                <button onClick={() => setAssetFilter('image')} className="px-2 py-0.5 rounded-full text-[10px] border font-medium transition-colors" style={assetFilter === 'image' ? { backgroundColor: `${primaryColor}20`, borderColor: primaryColor, color: primaryColor } : { backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>Images</button>
                <button onClick={() => setAssetFilter('video')} className="px-2 py-0.5 rounded-full text-[10px] border font-medium transition-colors" style={assetFilter === 'video' ? { backgroundColor: `${primaryColor}20`, borderColor: primaryColor, color: primaryColor } : { backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }}>Videos</button>
            </div>

            <motion.div onDragEnter={() => setIsDragging(true)} onDragLeave={() => setIsDragging(false)} onDrop={() => setIsDragging(false)} animate={{ borderColor: isDragging ? primaryColor : 'rgba(255,255,255,0.1)' }} className="border-2 border-dashed rounded-xl p-4 text-center transition-colors bg-white/5 flex-shrink-0">
                <Upload className="w-5 h-5 text-slate-500 mx-auto mb-1.5" />
                <p className="text-[11px] text-slate-400">Drop files here</p>
                <p className="text-[10px] text-slate-500 mt-0.5">MP4, PNG, JPG</p>
            </motion.div>

            <div className="space-y-1.5 flex-1 overflow-y-auto pb-6 scrollbar-hide min-h-0">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Stock Library</p>
                {searchingAssets ? (
                    <div className="flex justify-center py-4"><div className="w-4 h-4 border-2 border-white/20 border-t-violet-500 rounded-full animate-spin" /></div>
                ) : assets.length === 0 ? (
                    <p className="text-[10px] text-slate-400 text-center py-4">No assets found</p>
                ) : (
                    assets.filter(a => assetFilter === 'all' || a.type === assetFilter).map((asset) => (
                        <motion.div key={asset.id} whileHover={{ x: 2 }} onClick={() => addAssetToSlide(asset)} className="flex items-center gap-2 p-2 bg-white/5 rounded-lg border border-white/5 hover:border-white/20 hover:shadow-sm cursor-pointer transition-all group">
                            <div className="w-10 h-10 rounded bg-white/10 flex-shrink-0 overflow-hidden relative border border-white/10">
                                {asset.type === 'video' && <div className="absolute inset-0 bg-black/40 flex items-center justify-center z-10"><Film className="w-3 h-3 text-white" /></div>}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={asset.thumbnail} alt={asset.tags} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] text-slate-200 font-medium truncate capitalize" title={asset.tags}>{asset.tags.split(',')[0]} {asset.type}</p>
                                <p className="text-[9px] text-slate-500 capitalize truncate">{asset.type} • {asset.user}</p>
                            </div>
                            <button className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-violet-400 transition-opacity flex-shrink-0 bg-violet-500/10 rounded">
                                <Plus className="w-3.5 h-3.5" />
                            </button>
                        </motion.div>
                    ))
                )}
            </div>
        </div>
    );
}

function MusicPanel() {
    const { primaryColor } = useBrandKitStore();
    const { project, updateSlide, playheadPosition } = useProjectStore();
    const [playing, setPlaying] = useState<string | null>(null);
    const [loading, setLoading] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [tracks, setTracks] = useState<any[]>([]);

    const audioRef = useRef<HTMLAudioElement | null>(null);

    const activeSlide = useMemo(() => {
        if (!project?.slides) return null;
        let cursor = 0;
        for (const sl of project.slides) {
            const slideDur = sl.duration || 6;
            if (playheadPosition >= cursor && playheadPosition < cursor + slideDur) {
                return sl;
            }
            cursor += slideDur;
        }
        return project.slides[project.slides.length - 1];
    }, [project, playheadPosition]);

    const performSearch = async (q: string) => {
        if (!q.trim()) return;
        setSearching(true);
        try {
            const res = await fetch(`/api/search/audio?q=${encodeURIComponent(q)}`);
            if (res.ok) {
                const data = await res.json();
                setTracks(data.results || []);
            }
        } catch (e) {
            console.error('Failed to search freesound', e);
        } finally {
            setSearching(false);
        }
    };

    // Auto-search on mount if empty
    useEffect(() => {
        performSearch('ambient loop background');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const togglePlay = (track: any) => {
        const previewUrl = track.previews?.['preview-hq-mp3'] || track.previews?.['preview-hq-ogg'];
        if (!previewUrl) return;

        if (playing === track.id) {
            audioRef.current?.pause();
            audioRef.current = null;
            setPlaying(null);
        } else {
            audioRef.current?.pause();
            audioRef.current = null;
            setLoading(track.id);
            setPlaying(null);
            const audio = new Audio(previewUrl);
            audio.volume = 0.6;
            audio.addEventListener('canplay', () => {
                setLoading(null);
                setPlaying(track.id);
            });
            audio.addEventListener('ended', () => setPlaying(null));
            audio.addEventListener('error', () => {
                console.warn('[MusicPanel] Failed to load audio:', previewUrl);
                setLoading(null);
                setPlaying(null);
            });
            audio.play().catch((e) => {
                console.warn('[MusicPanel] play() rejected:', e);
                setLoading(null);
            });
            audioRef.current = audio;
        }
    };

    const addTrackToSlide = (track: any) => {
        if (!activeSlide) return;
        const previewUrl = track.previews?.['preview-hq-mp3'] || track.previews?.['preview-hq-ogg'];
        if (previewUrl) {
            updateSlide(activeSlide.id, {
                assetUrl: previewUrl,
                assetType: 'music'
            });
        }
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => { audioRef.current?.pause(); };
    }, []);

    return (
        <div className="p-3 space-y-3 flex flex-col h-full">
            <div className="relative flex-shrink-0 flex gap-2">
                <div className="relative flex-1">
                    <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && performSearch(search)}
                        placeholder="Search Freesound..."
                        className="w-full bg-[#1e1e24] border border-white/10 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 shadow-sm"
                    />
                </div>
                <button
                    onClick={() => performSearch(search)}
                    className="bg-violet-600 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold hover:bg-violet-500 transition"
                >
                    Search
                </button>
            </div>

            {/* Track list */}
            <div className="space-y-1.5 flex-1 overflow-y-auto min-h-0 pr-1 pb-20 scrollbar-hide">
                {searching ? (
                    <div className="flex justify-center p-4"><div className="w-4 h-4 border-2 border-white/20 border-t-violet-500 rounded-full animate-spin" /></div>
                ) : tracks.length === 0 ? (
                    <p className="text-center text-[10px] text-slate-500 py-4">No tracks found. You may need to add a FREESOUND_API_KEY.</p>
                ) : (
                    tracks.map((track) => {
                        const isPlaying = playing === track.id;
                        const isLoading = loading === track.id;
                        return (
                            <motion.div key={track.id} whileHover={{ x: 2 }} className="p-2 bg-white/5 border border-white/5 hover:border-white/20 hover:shadow-sm rounded-xl cursor-pointer transition-all group">
                                <div className="flex items-center gap-2">
                                    <button onClick={() => togglePlay(track)} className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors" style={{ backgroundColor: isPlaying ? primaryColor : 'rgba(255,255,255,0.1)' }}>
                                        {isLoading
                                            ? <div className="w-3 h-3 border border-slate-500 border-t-violet-400 rounded-full animate-spin" />
                                            : isPlaying ? <Pause className="w-3 h-3 text-white" /> : <Play className="w-3 h-3 text-slate-300 translate-x-0.5" />
                                        }
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[11px] text-slate-200 font-semibold truncate" title={track.name}>{track.name}</p>
                                        <p className="text-[10px] text-slate-500 truncate">@{track.username}</p>
                                    </div>
                                    <button onClick={() => addTrackToSlide(track)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-violet-500/10 hover:bg-violet-500/20 rounded text-violet-400">
                                        <Plus className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                {isPlaying && (
                                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-end gap-px h-4 px-1">
                                        {Array.from({ length: 24 }).map((_, i) => (
                                            <motion.div key={i} animate={{ height: [2, Math.random() * 14 + 2, 2] }} transition={{ duration: 0.6 + i * 0.05, repeat: Infinity, ease: 'easeInOut' }} className="flex-1 rounded-full" style={{ background: primaryColor, minWidth: 1 }} />
                                        ))}
                                    </motion.div>
                                )}
                            </motion.div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

function SfxPanel() {
    const { primaryColor } = useBrandKitStore();
    const [prompt, setPrompt] = useState('');
    const [duration, setDuration] = useState<number | ''>('');
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [apiKey, setApiKey] = useState('');
    const [generatedSfx, setGeneratedSfx] = useState<{ id: string; url: string; prompt: string; duration?: number }[]>([]);
    const [playing, setPlaying] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const generateSfx = async () => {
        if (!prompt.trim()) { setError('Enter a prompt first'); return; }
        setError(null);
        setGenerating(true);
        try {
            const res = await fetch('/api/generate-sfx', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: prompt,
                    duration: duration ? Number(duration) : undefined,
                    apiKey
                })
            });
            if (!res.ok) {
                const j = await res.json();
                throw new Error(j.error || 'Failed to generate SFX');
            }
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);
            setGeneratedSfx(prev => [{
                id: Math.random().toString(36).slice(2),
                url: blobUrl,
                prompt,
                duration: duration ? Number(duration) : undefined
            }, ...prev]);
            setPrompt('');
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : String(err));
        } finally {
            setGenerating(false);
        }
    };

    const togglePlay = (sfx: typeof generatedSfx[0]) => {
        if (playing === sfx.id) {
            audioRef.current?.pause();
            audioRef.current = null;
            setPlaying(null);
        } else {
            audioRef.current?.pause();
            const a = new Audio(sfx.url);
            a.volume = 0.8;
            a.addEventListener('ended', () => setPlaying(null));
            a.play();
            audioRef.current = a;
            setPlaying(sfx.id);
        }
    };

    const downloadSfx = (sfx: typeof generatedSfx[0]) => {
        const a = document.createElement('a');
        a.href = sfx.url;
        a.download = `sfx-${sfx.prompt.substring(0, 20).replace(/\s+/g, '-')}.mp3`;
        a.click();
    };

    useEffect(() => {
        return () => { audioRef.current?.pause(); };
    }, []);

    return (
        <div className="p-3 space-y-4">
            <div className="space-y-2">
                <div className="flex items-center gap-2 p-2 bg-white/5 rounded-xl border border-white/5 shadow-sm">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
                        <Zap className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div>
                        <p className="text-[11px] font-bold text-slate-200">ElevenLabs SFX</p>
                        <p className="text-[9px] text-slate-400">AI Sound Effect Generation</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <input
                        type="password"
                        placeholder="ElevenLabs API Key (optional if set on server)"
                        className="w-full bg-[#1e1e24] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500 shadow-sm placeholder:text-slate-500"
                        value={apiKey}
                        onChange={e => setApiKey(e.target.value)}
                    />
                    <textarea
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder="Describe a sound (e.g. 'cinematic heavy bass impact')"
                        className="w-full bg-[#1e1e24] border border-white/10 rounded-lg px-2.5 py-2 text-xs text-slate-200 focus:outline-none focus:border-violet-500 min-h-[60px] resize-none shadow-sm placeholder:text-slate-500"
                    />
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="Duration (s) optional"
                            className="flex-1 bg-[#1e1e24] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-violet-500 shadow-sm placeholder:text-slate-500"
                            value={duration}
                            onChange={e => setDuration(e.target.value === '' ? '' : Number(e.target.value))}
                            min={0.5} max={22} step={0.5}
                        />
                        <button
                            onClick={generateSfx}
                            disabled={generating || !prompt.trim()}
                            className="bg-violet-600 text-white px-3 py-1.5 rounded-lg text-[11px] font-bold hover:bg-violet-700 transition disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                        >
                            {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Wand2 className="w-3.5 h-3.5" />}
                            Generate
                        </button>
                    </div>
                </div>
                {error && <p className="text-[10px] text-red-500 bg-red-50 p-2 rounded-lg border border-red-100">{error}</p>}
            </div>

            {generatedSfx.length > 0 && (
                <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2">Generated SFX</p>
                    <div className="space-y-2">
                        {generatedSfx.map((sfx) => {
                            const isPlaying = playing === sfx.id;
                            return (
                                <motion.div key={sfx.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 p-2 bg-white/5 border border-white/5 hover:shadow-sm rounded-xl">
                                    <button onClick={() => togglePlay(sfx)} className="w-7 h-7 rounded-full flex flex-shrink-0 items-center justify-center transition" style={{ backgroundColor: isPlaying ? primaryColor : 'rgba(255,255,255,0.1)' }}>
                                        {isPlaying ? <Pause className="w-3 h-3 text-white" /> : <Play className="w-3 h-3 text-slate-300 translate-x-0.5" />}
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[10px] text-slate-200 truncate font-medium">{sfx.prompt}</p>
                                    </div>
                                    <button onClick={() => downloadSfx(sfx)} className="p-1 text-slate-400 hover:text-blue-500 transition" title="Download SFX">
                                        <Download className="w-3.5 h-3.5" />
                                    </button>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}

function CaptionsPanel() {
    const { primaryColor } = useBrandKitStore();
    const { activeCaptionStyleId, setActiveCaptionStyleId, captionMode, setCaptionMode } = useCaptionStore();
    const [fontSize, setFontSize] = useState(14);
    const [position, setPosition] = useState<'bottom' | 'center' | 'top'>('bottom');

    const MODES: { id: CaptionMode; label: string; emoji: string; desc: string }[] = [
        { id: 'always', label: 'Always On', emoji: '📌', desc: 'Full narration always visible' },
        { id: 'sentence', label: 'Full Sentence', emoji: '💬', desc: 'Whole sentence fades in per slide' },
        { id: 'lines', label: 'Line by Line', emoji: '📄', desc: '~6 words shown at reading pace' },
        { id: 'words', label: 'Word by Word', emoji: '✨', desc: 'One word at a time, 3 words/sec' },
    ];

    return (
        <div className="p-3 space-y-4">
            {/* Caption Mode */}
            <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Caption Mode</p>
                <div className="grid grid-cols-2 gap-1.5">
                    {MODES.map((m) => {
                        const active = captionMode === m.id;
                        return (
                            <button
                                key={m.id}
                                onClick={() => setCaptionMode(m.id)}
                                className="flex flex-col items-start p-2.5 rounded-xl border text-left transition-all"
                                style={active ? { borderColor: primaryColor, backgroundColor: `${primaryColor}12` } : { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' }}
                            >
                                <div className="flex items-center gap-1.5 mb-0.5">
                                    <span className="text-sm">{m.emoji}</span>
                                    <span className="text-[10px] font-semibold" style={{ color: active ? primaryColor : '#e2e8f0' }}>{m.label}</span>
                                </div>
                                <p className="text-[9px] text-slate-400 leading-snug">{m.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Caption Style</p>
                <div className="space-y-2">
                    {CAPTION_STYLES.map((style) => {
                        const isActive = activeCaptionStyleId === style.id;
                        const s = style.preview;
                        return (
                            <motion.button
                                key={style.id}
                                onClick={() => setActiveCaptionStyleId(style.id)}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                className="w-full text-left p-2.5 rounded-xl border transition-all"
                                style={isActive ? { borderColor: primaryColor, backgroundColor: `${primaryColor}12` } : { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' }}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[11px] font-semibold text-slate-200">{style.name}</span>
                                    {isActive && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: primaryColor }} />}
                                </div>
                                {/* Live preview pill */}
                                <div className="flex items-center justify-center py-2 bg-slate-800 rounded-lg">
                                    <span
                                        className="px-2 py-0.5 text-xs"
                                        style={{
                                            backgroundColor: s.bg,
                                            color: s.text,
                                            border: s.border,
                                            fontWeight: s.fontWeight,
                                            fontSize: s.fontSize,
                                            borderRadius: s.borderRadius,
                                            textTransform: s.textTransform,
                                            letterSpacing: s.letterSpacing,
                                            boxShadow: s.shadow,
                                            fontStyle: ('fontStyle' in s ? (s as { fontStyle?: string }).fontStyle : undefined) || 'normal',
                                        }}
                                    >
                                        Sample Text
                                    </span>
                                </div>
                                <p className="text-[9px] text-slate-400 mt-1.5">{style.description}</p>
                            </motion.button>
                        );
                    })}
                </div>
            </div>

            <div>
                <div className="flex justify-between mb-1">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Font Size</p>
                    <span className="text-[10px] font-mono text-slate-400 font-semibold">{fontSize}px</span>
                </div>
                <div className="relative h-1.5 bg-white/10 border border-white/5 rounded-full cursor-pointer" onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); setFontSize(Math.round(10 + ((e.clientX - rect.left) / rect.width) * 24)); }}>
                    <div className="absolute left-0 top-0 h-full rounded-full" style={{ width: `${((fontSize - 10) / 24) * 100}%`, backgroundColor: primaryColor }} />
                </div>
            </div>

            <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Position</p>
                <div className="grid grid-cols-3 gap-1">
                    {(['top', 'center', 'bottom'] as const).map(pos => (
                        <button key={pos} onClick={() => setPosition(pos)} className="py-1.5 rounded-lg text-[10px] capitalize border transition-colors font-medium" style={position === pos ? { backgroundColor: `${primaryColor}15`, borderColor: primaryColor, color: primaryColor } : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8', backgroundColor: 'transparent' }}>
                            {pos}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}


const SOCIAL_PLATFORMS = [
    { icon: Youtube, name: 'YouTube', handle: '@explainapro', followers: '12.4K', color: '#FF0000' },
    { icon: Instagram, name: 'Instagram', handle: '@explainapro', followers: '8.7K', color: '#E1306C' },
    { icon: Twitter, name: 'X / Twitter', handle: '@explainapro', followers: '5.2K', color: '#1D9BF0' },
];

function FollowPanel() {
    const { primaryColor } = useBrandKitStore();
    const [liked, setLiked] = useState(false);
    const [followed, setFollowed] = useState<Record<string, boolean>>({});

    return (
        <div className="p-3 space-y-4">
            {/* Project sharing */}
            <div className="p-3 bg-white/5 rounded-xl border border-white/5 space-y-3">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Share Project</p>
                <div className="flex items-center gap-2">
                    <input readOnly value="explainapro.app/p/demo-abc123" className="flex-1 bg-[#1e1e24] border border-white/10 rounded-lg px-2 py-1.5 text-[10px] text-slate-400 focus:outline-none font-mono shadow-sm" />
                    <button className="px-2 py-1.5 bg-white/10 border border-white/10 hover:bg-white/20 rounded-lg text-[10px] text-slate-200 transition-colors flex-shrink-0 font-medium shadow-sm">Copy</button>
                </div>
                <div className="flex gap-2">
                    {[{ Icon: Twitter, color: '#1D9BF0' }, { Icon: Instagram, color: '#E1306C' }, { Icon: Share2, color: '#94a3b8' }].map(({ Icon, color }, i) => (
                        <motion.button key={i} whileTap={{ scale: 0.9 }} className="flex-1 py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors shadow-sm">
                            <Icon className="w-3.5 h-3.5" style={{ color }} />
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* Like project */}
            <motion.button
                onClick={() => setLiked(!liked)}
                whileTap={{ scale: 0.92 }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all shadow-sm"
                style={liked ? { borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.1)' } : { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' }}
            >
                <motion.div animate={{ scale: liked ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
                    <Heart className="w-4 h-4" fill={liked ? '#f43f5e' : 'none'} style={{ color: liked ? '#f43f5e' : '#94a3b8' }} />
                </motion.div>
                <span className="text-[11px] font-medium" style={{ color: liked ? '#f43f5e' : '#cbd5e1' }}>
                    {liked ? 'Liked!' : 'Like this template'}
                </span>
            </motion.button>

            {/* Creator social */}
            <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Follow the Creator</p>
                <div className="space-y-2">
                    {SOCIAL_PLATFORMS.map((platform) => {
                        const isFollowed = followed[platform.name];
                        return (
                            <div key={platform.name} className="flex items-center gap-2.5 p-2 bg-white/5 rounded-xl border border-white/5 shadow-sm">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${platform.color}15` }}>
                                    <platform.icon className="w-3.5 h-3.5" style={{ color: platform.color }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[11px] text-slate-200 font-semibold">{platform.name}</p>
                                    <p className="text-[10px] text-slate-500">{platform.handle} · {platform.followers}</p>
                                </div>
                                <motion.button
                                    onClick={() => setFollowed(prev => ({ ...prev, [platform.name]: !prev[platform.name] }))}
                                    whileTap={{ scale: 0.9 }}
                                    className="text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all"
                                    style={isFollowed ? { borderColor: platform.color, color: platform.color, backgroundColor: `${platform.color}12` } : { borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8', backgroundColor: 'transparent' }}
                                >
                                    {isFollowed ? '✓ Following' : 'Follow'}
                                </motion.button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Rating */}
            <div className="p-2.5 bg-white/5 rounded-xl border border-white/5 shadow-sm">
                <p className="text-[10px] text-slate-400 mb-2">Rate this template</p>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <motion.button key={star} whileTap={{ scale: 0.8 }} className="text-slate-600 hover:text-amber-400 transition-colors">
                            <Star className="w-4 h-4" />
                        </motion.button>
                    ))}
                </div>
            </div>
        </div>
    );
}

function EffectsPanel() {
    const { primaryColor } = useBrandKitStore();
    const { project, updateSlide } = useProjectStore();
    const { playheadPosition } = useEditorStore();

    const activeSlide = useMemo(() => {
        if (!project?.slides) return null;
        let cursor = 0;
        for (const sl of project.slides) {
            const slideDur = sl.duration || 6;
            if (playheadPosition >= cursor && playheadPosition < cursor + slideDur) {
                return sl;
            }
            cursor += slideDur;
        }
        return project.slides[project.slides.length - 1];
    }, [project, playheadPosition]);

    const EFFECTS = [
        { id: 'none', label: 'None', desc: 'No filter applied' },
        { id: 'cinematic', label: 'Cinematic', desc: 'High contrast, filmic look' },
        { id: 'vhs', label: 'VHS Retro', desc: 'Old video tape effect' },
        { id: 'glitch', label: 'Glitch', desc: 'Digital distortion style' },
        { id: 'grayscale', label: 'Grayscale', desc: 'Classic black & white' },
        { id: 'blur', label: 'Soft Blur', desc: 'Dreamy soft focus effect' },
    ];

    if (!activeSlide) return <div className="p-4 text-xs text-slate-500">No active slide</div>;

    return (
        <div className="p-3 space-y-4">
            <div className="bg-[#1e1e24] border border-white/5 rounded-xl overflow-hidden shadow-sm">
                <div className="p-2.5 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
                    <p className="text-[10px] font-semibold text-slate-200 uppercase tracking-wide">Visual Effects</p>
                    <span className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded text-slate-400 border border-white/10 font-medium max-w-[120px] truncate">
                        {activeSlide.title}
                    </span>
                </div>
                <div className="p-2">
                    <div className="grid grid-cols-2 gap-2">
                        {EFFECTS.map((fx) => {
                            const isActive = activeSlide.vfx === fx.id || (!activeSlide.vfx && fx.id === 'none');
                            return (
                                <button
                                    key={fx.id}
                                    onClick={() => updateSlide(activeSlide.id, { vfx: fx.id === 'none' ? undefined : fx.id })}
                                    className="p-2 text-left rounded-lg border transition-all hover:bg-white/5"
                                    style={isActive ? { borderColor: primaryColor, backgroundColor: `${primaryColor}10` } : { borderColor: 'rgba(255,255,255,0.1)', backgroundColor: 'transparent' }}
                                >
                                    <p className="text-[11px] font-medium" style={isActive ? { color: primaryColor } : { color: '#e2e8f0' }}>
                                        {fx.label}
                                    </p>
                                    <p className="text-[9px] text-slate-500 mt-0.5" style={isActive ? { color: primaryColor, opacity: 0.8 } : {}}>
                                        {fx.desc}
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="bg-white/5 rounded-lg p-3 border border-white/10">
                <p className="text-[10px] text-slate-400 mb-2 font-medium">Effect Preview Note</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                    Selecting a visual effect updates the current slide. The Remotion canvas preview on the right will instantly reflect these changes.
                </p>
            </div>
        </div>
    );
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function LeftSidebar() {
    const [activeTab, setActiveTab] = useState<TabKey>('script');
    const { primaryColor } = useBrandKitStore();

    const content: Record<TabKey, React.ReactNode> = {
        script: <ScriptPanel />,
        assets: <AssetsPanel />,
        music: <MusicPanel />,
        sfx: <SfxPanel />,
        voice: <VoicePanel />,
        captions: <CaptionsPanel />,
        effects: <EffectsPanel />,
        ai: <AiGenerationPanel />,
        follow: <FollowPanel />,
    };

    return (
        <div className="flex h-full border-r border-white/5 flex-shrink-0 bg-[#18181B] shadow-sm">
            {/* Icon nav rail */}
            <div className="flex flex-col items-center py-2 px-1 gap-0.5 border-r border-white/5 w-14 bg-[#141417]">
                {TABS.map(({ key, icon: Icon, label }) => {
                    const isActive = activeTab === key;
                    return (
                        <motion.button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            whileTap={{ scale: 0.95 }}
                            className={`flex flex-col items-center gap-0.5 py-2 px-1 w-full rounded-lg transition-colors relative ${!isActive ? 'hover:bg-white/5' : ''}`}
                            style={isActive ? { backgroundColor: `${primaryColor}18` } : {}}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="tab-indicator"
                                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                                    style={{ backgroundColor: primaryColor }}
                                />
                            )}
                            <Icon className="w-4 h-4" style={{ color: isActive ? primaryColor : '#64748b' }} />
                            <span className="text-[9px] font-medium" style={{ color: isActive ? primaryColor : '#64748b' }}>{label}</span>
                        </motion.button>
                    );
                })}
            </div>

            {/* Panel content */}
            <div className="w-[260px] flex flex-col overflow-hidden bg-[#18181B]">
                <div className="px-3 py-2 border-b border-white/5 flex-shrink-0 bg-white/[0.02]">
                    <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                        {TABS.find(t => t.key === activeTab)?.label}
                    </p>
                </div>
                <div className="flex-1 overflow-y-auto scrollbar-hide">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 6 }}
                            transition={{ duration: 0.15 }}
                        >
                            {content[activeTab]}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
