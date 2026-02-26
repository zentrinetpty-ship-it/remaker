'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FileText, Image, Wand2, Upload, Search, ChevronRight,
    Music2, Zap, Type, Users, Play, Pause, Plus, Mic2,
    Heart, Share2, Twitter, Instagram, Youtube, Star, CheckCircle2, Film, Loader2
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

const MOCK_ASSETS = [
    { id: 'a1', name: 'hero-bg.mp4', type: 'video', match: 98 },
    { id: 'a2', name: 'product-demo.png', type: 'image', match: 91 },
    { id: 'a3', name: 'intro-music.mp3', type: 'audio', match: 87 },
    { id: 'a4', name: 'logo-anim.mp4', type: 'video', match: 75 },
];

const MUSIC_TRACKS = [
    {
        id: 'm1', title: 'Neon Drift', artist: 'Synthwave Studio', duration: '2:34', bpm: 128, mood: 'Energetic', genre: 'Electronic',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
    },
    {
        id: 'm2', title: 'Morning Light', artist: 'Calm Horizon', duration: '3:12', bpm: 72, mood: 'Calm', genre: 'Ambient',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
    },
    {
        id: 'm3', title: 'Corporate Rise', artist: 'Pro Media', duration: '2:08', bpm: 110, mood: 'Professional', genre: 'Corporate',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
    },
    {
        id: 'm4', title: 'Epic Journey', artist: 'Cinematic Co', duration: '3:55', bpm: 95, mood: 'Inspiring', genre: 'Cinematic',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
    },
    {
        id: 'm5', title: 'Pixel Beat', artist: 'LoFi Labs', duration: '2:47', bpm: 85, mood: 'Relaxed', genre: 'Lo-Fi',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
    },
    {
        id: 'm6', title: 'Tech Forward', artist: 'Future Sound', duration: '2:21', bpm: 120, mood: 'Energetic', genre: 'Electronic',
        url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
    },
];

const SFX_CATEGORIES = [
    {
        category: 'UI / Digital',
        items: [
            { id: 's1', name: 'Button Click', duration: '0.2s', url: 'https://www.soundjay.com/buttons/sounds/button-09.mp3' },
            { id: 's2', name: 'Notification Ding', duration: '0.5s', url: 'https://www.soundjay.com/buttons/sounds/button-30.mp3' },
            { id: 's3', name: 'Success Chime', duration: '0.8s', url: 'https://www.soundjay.com/misc/sounds/bell-ringing-05.mp3' },
            { id: 's4', name: 'Error Buzz', duration: '0.3s', url: 'https://www.soundjay.com/misc/sounds/fail-buzzer-01.mp3' },
            { id: 's5', name: 'Keyboard Type', duration: '0.1s', url: 'https://www.soundjay.com/mechanical/sounds/typewriter-key-1.mp3' },
        ]
    },
    {
        category: 'Transitions',
        items: [
            { id: 's6', name: 'Whoosh Slide', duration: '0.4s', url: 'https://www.soundjay.com/misc/sounds/swoosh-1.mp3' },
            { id: 's7', name: 'Pop In', duration: '0.3s', url: 'https://www.soundjay.com/misc/sounds/pop-1.mp3' },
            { id: 's8', name: 'Swoosh Out', duration: '0.5s', url: 'https://www.soundjay.com/misc/sounds/swoosh-3.mp3' },
            { id: 's9', name: 'Cinematic Hit', duration: '1.0s', url: 'https://www.soundjay.com/misc/sounds/drum-beat-1.mp3' },
        ]
    },
    {
        category: 'Nature & Ambient',
        items: [
            { id: 's10', name: 'Crowd Applause', duration: '3.0s', url: 'https://www.soundjay.com/human/sounds/applause-8.mp3' },
            { id: 's11', name: 'Rain Ambience', duration: '5.0s', url: 'https://www.soundjay.com/nature/sounds/rain-02.mp3' },
            { id: 's12', name: 'Typing Keys', duration: '0.8s', url: 'https://www.soundjay.com/mechanical/sounds/typewriter-key-1.mp3' },
        ]
    }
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

type TabKey = 'script' | 'assets' | 'music' | 'sfx' | 'voice' | 'captions' | 'ai' | 'follow';

const TABS: { key: TabKey; icon: React.ElementType; label: string }[] = [
    { key: 'script', icon: FileText, label: 'Script' },
    { key: 'assets', icon: Image, label: 'Assets' },
    { key: 'music', icon: Music2, label: 'Music' },
    { key: 'sfx', icon: Zap, label: 'SFX' },
    { key: 'voice', icon: Mic2, label: 'Voice' },
    { key: 'captions', icon: Type, label: 'Captions' },
    { key: 'ai', icon: Wand2, label: 'AI' },
    { key: 'follow', icon: Users, label: 'Follow' },
];

// ─── Sub-panel components ───────────────────────────────────────────────────

function ScriptPanel() {
    const { project } = useProjectStore();

    // Use project slides if available, otherwise fall back to mock
    if (project?.slides?.length) {
        let cursor = 0;
        const slides = project.slides.map((slide) => {
            const mins = Math.floor(cursor / 60);
            const secs = Math.floor(cursor % 60);
            const timeLabel = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            const entry = { id: slide.id, time: timeLabel, title: slide.title, text: slide.narration, imagePrompt: slide.imagePrompt, assetUrl: slide.assetUrl };
            cursor += slide.duration || 6;
            return entry;
        });

        return (
            <div className="p-3 space-y-2">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Script — {project.slides.length} Slides</p>
                    <span className="text-[9px] text-violet-500">{project.title?.slice(0, 18)}{project.title?.length > 18 ? '…' : ''}</span>
                </div>
                {slides.map((seg) => (
                    <motion.div key={seg.id} whileHover={{ x: 2 }} className="rounded-xl bg-white border border-slate-200 hover:border-violet-300 hover:shadow-sm cursor-pointer transition-all group overflow-hidden">
                        {seg.assetUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={seg.assetUrl} alt={seg.title} className="w-full h-14 object-cover" />
                        )}
                        <div className="p-2">
                            <div className="flex items-center gap-1.5 mb-1">
                                <span className="text-[10px] font-mono text-violet-600 bg-violet-100 px-1.5 py-0.5 rounded">{seg.time}</span>
                                <span className="text-[10px] text-slate-700 font-medium truncate">{seg.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{seg.text}</p>
                        </div>
                    </motion.div>
                ))}
            </div>
        );
    }

    // Fallback: mock data
    return (
        <div className="p-3 space-y-2">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2">Script Segments</p>
            {SCRIPT_SEGMENTS.map((seg) => (
                <motion.div key={seg.id} whileHover={{ x: 2 }} className="p-2 rounded-lg bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all group">
                    <div className="flex items-center gap-1.5 mb-1">
                        <span className="text-[10px] font-mono text-violet-600 bg-violet-100 px-1.5 py-0.5 rounded">{seg.time}</span>
                        <ChevronRight className="w-2.5 h-2.5 text-slate-300 group-hover:text-slate-500" />
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{seg.text}</p>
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

    const IMAGE_STYLES = ['Cinematic', '3D Render', 'Pixel Art', 'Anime', 'Digital Illustration', 'Photorealistic', 'Watercolor', 'Cyberpunk'];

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
    }, [project?.slides, playheadPosition]);

    const handleGenerate = async (slideId: string, type: 'image' | 'video', prompt: string) => {
        if (!prompt.trim()) return;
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
        <div className="p-3 space-y-4">

            {/* Active Scene Generation */}
            {activeSlide && (
                <div className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:border-violet-300 transition-colors shadow-sm">
                    <div className="p-2.5 bg-violet-50/50 border-b border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <Wand2 className="w-3.5 h-3.5 text-violet-500" />
                            <p className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Scene Media</p>
                        </div>
                        <span className="text-[10px] bg-white px-1.5 py-0.5 rounded text-violet-600 border border-violet-100 font-medium truncate max-w-[120px]">
                            {activeSlide.title}
                        </span>
                    </div>
                    <div className="p-2.5 space-y-3">
                        <div className="space-y-1">
                            <div className="flex items-center justify-between mb-1">
                                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Image Prompt</p>
                                <select
                                    value={imageStyle}
                                    onChange={(e) => setImageStyle(e.target.value)}
                                    className="bg-transparent text-[10px] text-violet-600 font-medium cursor-pointer outline-none hover:text-violet-700"
                                >
                                    {IMAGE_STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <textarea
                                value={activeSlide.imagePrompt}
                                onChange={(e) => updateSlide(activeSlide.id, { imagePrompt: e.target.value })}
                                rows={2}
                                placeholder="Describe the background image..."
                                className="w-full bg-slate-50 text-[10px] text-slate-700 p-2 rounded-lg border border-slate-200 focus:bg-white focus:border-violet-400 focus:ring-1 focus:ring-violet-400 outline-none resize-none transition-colors"
                            />
                        </div>

                        <div className="space-y-1">
                            <p className="text-[10px] font-semibold text-slate-500 mb-1 uppercase tracking-wider">Video Prompt</p>
                            <textarea
                                value={activeSlide.videoPrompt}
                                onChange={(e) => updateSlide(activeSlide.id, { videoPrompt: e.target.value })}
                                rows={2}
                                placeholder="Describe the video action..."
                                className="w-full bg-slate-50 text-[10px] text-slate-700 p-2 rounded-lg border border-slate-200 focus:bg-white focus:border-violet-400 focus:ring-1 focus:ring-violet-400 outline-none resize-none transition-colors"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                                onClick={() => handleGenerate(activeSlide.id, 'image', activeSlide.imagePrompt)}
                                disabled={generating !== null || !activeSlide.imagePrompt?.trim()}
                                className="flex items-center justify-center gap-1.5 py-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 border-violet-200 disabled:opacity-50 transition-colors shadow-sm"
                            >
                                {generating?.id === activeSlide.id && generating.type === 'image' ? <Loader2 className="w-3.5 h-3.5 animate-spin text-violet-500" /> : <Image className="w-3.5 h-3.5 text-slate-600" />}
                                <span className="text-[10px] font-medium text-slate-700">Gen Image</span>
                            </button>
                            <button
                                onClick={() => handleGenerate(activeSlide.id, 'video', activeSlide.videoPrompt)}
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

            <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Semantic search stock library..." className="w-full bg-white border border-slate-200 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-300 shadow-sm" />
            </div>

            <motion.div onDragEnter={() => setIsDragging(true)} onDragLeave={() => setIsDragging(false)} onDrop={() => setIsDragging(false)} animate={{ borderColor: isDragging ? primaryColor : '#e2e8f0' }} className="border-2 border-dashed rounded-xl p-4 text-center transition-colors bg-slate-50">
                <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1.5" />
                <p className="text-[11px] text-slate-500">Drop files here</p>
                <p className="text-[10px] text-slate-400 mt-0.5">MP4, PNG, MP3</p>
            </motion.div>

            <div className="space-y-1.5">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Stock Library</p>
                {MOCK_ASSETS.filter((a) => a.name.toLowerCase().includes(search.toLowerCase())).map((asset) => (
                    <motion.div key={asset.id} whileHover={{ x: 2 }} className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm cursor-pointer transition-all">
                        <div><p className="text-[11px] text-slate-700 font-medium truncate max-w-[120px]">{asset.name}</p><p className="text-[10px] text-slate-400 capitalize">{asset.type}</p></div>
                        <div className="text-right"><p className="text-[10px] font-semibold" style={{ color: asset.match > 90 ? '#10b981' : asset.match > 75 ? '#f59e0b' : '#f87171' }}>{asset.match}%</p><p className="text-[9px] text-slate-400">match</p></div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

function MusicPanel() {
    const { primaryColor } = useBrandKitStore();
    const [playing, setPlaying] = useState<string | null>(null);
    const [loading, setLoading] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('All');
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const moods = ['All', 'Energetic', 'Calm', 'Inspiring', 'Professional', 'Relaxed'];
    const filtered = MUSIC_TRACKS.filter(t =>
        (filter === 'All' || t.mood === filter) &&
        (t.title.toLowerCase().includes(search.toLowerCase()) || t.artist.toLowerCase().includes(search.toLowerCase()))
    );

    const togglePlay = (track: typeof MUSIC_TRACKS[0]) => {
        if (playing === track.id) {
            audioRef.current?.pause();
            audioRef.current = null;
            setPlaying(null);
        } else {
            audioRef.current?.pause();
            audioRef.current = null;
            setLoading(track.id);
            setPlaying(null);
            const audio = new Audio(track.url);
            audio.volume = 0.6;
            audio.addEventListener('canplay', () => {
                setLoading(null);
                setPlaying(track.id);
            });
            audio.addEventListener('ended', () => setPlaying(null));
            audio.addEventListener('error', () => {
                console.warn('[MusicPanel] Failed to load audio:', track.url);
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

    // Cleanup on unmount
    useEffect(() => {
        return () => { audioRef.current?.pause(); };
    }, []);

    return (
        <div className="p-3 space-y-3">
            <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tracks..." className="w-full bg-white border border-slate-200 rounded-lg pl-7 pr-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-300 shadow-sm" />
            </div>
            {/* Mood filter pills */}
            <div className="flex gap-1 flex-wrap">
                {moods.map(m => (
                    <button key={m} onClick={() => setFilter(m)} className="px-2 py-0.5 rounded-full text-[10px] border transition-colors font-medium" style={filter === m ? { backgroundColor: `${primaryColor}20`, borderColor: primaryColor, color: primaryColor } : { backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#94a3b8' }}>{m}</button>
                ))}
            </div>
            {/* Track list */}
            <div className="space-y-1.5">
                {filtered.map((track) => {
                    const isPlaying = playing === track.id;
                    const isLoading = loading === track.id;
                    return (
                        <motion.div key={track.id} whileHover={{ x: 2 }} className="p-2 bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm rounded-xl cursor-pointer transition-all group">
                            <div className="flex items-center gap-2">
                                <button onClick={() => togglePlay(track)} className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 transition-colors" style={{ backgroundColor: isPlaying ? primaryColor : '#f1f5f9' }}>
                                    {isLoading
                                        ? <div className="w-3 h-3 border border-slate-400 border-t-violet-500 rounded-full animate-spin" />
                                        : isPlaying ? <Pause className="w-3 h-3 text-white" /> : <Play className="w-3 h-3 text-slate-500 translate-x-0.5" />
                                    }
                                </button>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[11px] text-slate-700 font-semibold truncate">{track.title}</p>
                                    <p className="text-[10px] text-slate-400 truncate">{track.artist}</p>
                                </div>
                                <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Plus className="w-3.5 h-3.5 text-slate-400 hover:text-blue-500" />
                                </button>
                            </div>
                            {isPlaying && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-end gap-px h-4 px-1">
                                    {Array.from({ length: 32 }, (_, i) => (
                                        <motion.div key={i} animate={{ height: `${30 + Math.random() * 70}%` }} transition={{ duration: 0.3, repeat: Infinity, repeatType: 'reverse', delay: i * 0.04 }} className="flex-1 rounded-full" style={{ backgroundColor: primaryColor }} />
                                    ))}
                                </motion.div>
                            )}
                            <div className="flex items-center gap-2 mt-1.5 px-0.5">
                                <span className="text-[9px] text-slate-400 font-mono">{track.duration}</span>
                                <span className="text-[9px] text-slate-300">•</span>
                                <span className="text-[9px] text-slate-400">{track.bpm} BPM</span>
                                <span className="text-[9px] text-slate-300">•</span>
                                <span className="text-[9px]" style={{ color: primaryColor }}>{track.genre}</span>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}

function SfxPanel() {
    const { primaryColor } = useBrandKitStore();
    const [playing, setPlaying] = useState<string | null>(null);
    const [loading, setLoading] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const toggleSfx = (sfx: { id: string; url: string }) => {
        if (playing === sfx.id) {
            audioRef.current?.pause();
            audioRef.current = null;
            setPlaying(null);
        } else {
            audioRef.current?.pause();
            audioRef.current = null;
            setLoading(sfx.id);
            setPlaying(null);
            const audio = new Audio(sfx.url);
            audio.volume = 0.75;
            audio.addEventListener('canplay', () => {
                setLoading(null);
                setPlaying(sfx.id);
            });
            audio.addEventListener('ended', () => setPlaying(null));
            audio.addEventListener('error', () => {
                console.warn('[SfxPanel] Failed to load audio:', sfx.url);
                setLoading(null);
                setPlaying(null);
            });
            audio.play().catch((e) => {
                console.warn('[SfxPanel] play() rejected:', e);
                setLoading(null);
            });
            audioRef.current = audio;
        }
    };

    useEffect(() => {
        return () => { audioRef.current?.pause(); };
    }, []);

    return (
        <div className="p-3 space-y-4">
            {SFX_CATEGORIES.map((cat) => (
                <div key={cat.category}>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5">{cat.category}</p>
                    <div className="space-y-1">
                        {cat.items.map((sfx) => {
                            const isPlaying = playing === sfx.id;
                            const isLoading = loading === sfx.id;
                            return (
                                <motion.div key={sfx.id} whileHover={{ x: 2 }} className="flex items-center gap-2 p-2 bg-white border border-slate-200 hover:border-slate-300 hover:shadow-sm rounded-lg cursor-pointer transition-all group">
                                    <button onClick={() => toggleSfx(sfx)} className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors" style={{ backgroundColor: isPlaying ? primaryColor : '#f1f5f9' }}>
                                        {isLoading
                                            ? <div className="w-2.5 h-2.5 border border-slate-400 border-t-violet-500 rounded-full animate-spin" />
                                            : isPlaying ? <Pause className="w-2.5 h-2.5 text-white" /> : <Play className="w-2.5 h-2.5 text-slate-500 translate-x-px" />
                                        }
                                    </button>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-[11px] text-slate-700">{sfx.name}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {isPlaying && (
                                            <div className="flex items-end gap-px h-3">
                                                {[0, 1, 2, 3, 4].map(i => (
                                                    <motion.div key={i} animate={{ height: ['30%', '100%', '30%'] }} transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.08 }} className="w-0.5 rounded-full" style={{ backgroundColor: primaryColor }} />
                                                ))}
                                            </div>
                                        )}
                                        <span className="text-[9px] font-mono text-slate-400">{sfx.duration}</span>
                                        <button className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Plus className="w-3 h-3 text-slate-400 hover:text-blue-500" />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            ))}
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
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2">Caption Mode</p>
                <div className="grid grid-cols-2 gap-1.5">
                    {MODES.map((m) => {
                        const active = captionMode === m.id;
                        return (
                            <button
                                key={m.id}
                                onClick={() => setCaptionMode(m.id)}
                                className="flex flex-col items-start p-2.5 rounded-xl border text-left transition-all"
                                style={active ? { borderColor: primaryColor, backgroundColor: `${primaryColor}12` } : { borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}
                            >
                                <div className="flex items-center gap-1.5 mb-0.5">
                                    <span className="text-sm">{m.emoji}</span>
                                    <span className="text-[10px] font-semibold" style={{ color: active ? primaryColor : '#475569' }}>{m.label}</span>
                                </div>
                                <p className="text-[9px] text-slate-400 leading-snug">{m.desc}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Caption Style */}
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2">Caption Style</p>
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
                                style={isActive ? { borderColor: primaryColor, backgroundColor: `${primaryColor}12` } : { borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-[11px] font-semibold text-slate-700">{style.name}</span>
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

            {/* Font Size */}
            <div>
                <div className="flex justify-between mb-1">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Font Size</p>
                    <span className="text-[10px] font-mono text-slate-600 font-semibold">{fontSize}px</span>
                </div>
                <div className="relative h-1.5 bg-slate-200 border border-slate-300 rounded-full cursor-pointer" onClick={(e) => { const rect = e.currentTarget.getBoundingClientRect(); setFontSize(Math.round(10 + ((e.clientX - rect.left) / rect.width) * 24)); }}>
                    <div className="absolute left-0 top-0 h-full rounded-full" style={{ width: `${((fontSize - 10) / 24) * 100}%`, backgroundColor: primaryColor }} />
                </div>
            </div>

            {/* Position */}
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5">Position</p>
                <div className="grid grid-cols-3 gap-1">
                    {(['top', 'center', 'bottom'] as const).map(pos => (
                        <button key={pos} onClick={() => setPosition(pos)} className="py-1.5 rounded-lg text-[10px] capitalize border transition-colors font-medium" style={position === pos ? { backgroundColor: `${primaryColor}15`, borderColor: primaryColor, color: primaryColor } : { borderColor: '#e2e8f0', color: '#94a3b8', backgroundColor: '#f8fafc' }}>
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
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Share Project</p>
                <div className="flex items-center gap-2">
                    <input readOnly value="explainapro.app/p/demo-abc123" className="flex-1 bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[10px] text-slate-500 focus:outline-none font-mono shadow-sm" />
                    <button className="px-2 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg text-[10px] text-slate-600 transition-colors flex-shrink-0 font-medium shadow-sm">Copy</button>
                </div>
                <div className="flex gap-2">
                    {[{ Icon: Twitter, color: '#1D9BF0' }, { Icon: Instagram, color: '#E1306C' }, { Icon: Share2, color: '#6b7280' }].map(({ Icon, color }, i) => (
                        <motion.button key={i} whileTap={{ scale: 0.9 }} className="flex-1 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center transition-colors shadow-sm">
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
                style={liked ? { borderColor: '#f43f5e', backgroundColor: 'rgba(244,63,94,0.08)' } : { borderColor: '#e2e8f0', backgroundColor: 'white' }}
            >
                <motion.div animate={{ scale: liked ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.3 }}>
                    <Heart className="w-4 h-4" fill={liked ? '#f43f5e' : 'none'} style={{ color: liked ? '#f43f5e' : '#71717a' }} />
                </motion.div>
                <span className="text-[11px] font-medium" style={{ color: liked ? '#f43f5e' : '#64748b' }}>
                    {liked ? 'Liked!' : 'Like this template'}
                </span>
            </motion.button>

            {/* Creator social */}
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-2">Follow the Creator</p>
                <div className="space-y-2">
                    {SOCIAL_PLATFORMS.map((platform) => {
                        const isFollowed = followed[platform.name];
                        return (
                            <div key={platform.name} className="flex items-center gap-2.5 p-2 bg-white rounded-xl border border-slate-200 shadow-sm">
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${platform.color}15` }}>
                                    <platform.icon className="w-3.5 h-3.5" style={{ color: platform.color }} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[11px] text-slate-700 font-semibold">{platform.name}</p>
                                    <p className="text-[10px] text-slate-400">{platform.handle} · {platform.followers}</p>
                                </div>
                                <motion.button
                                    onClick={() => setFollowed(prev => ({ ...prev, [platform.name]: !prev[platform.name] }))}
                                    whileTap={{ scale: 0.9 }}
                                    className="text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all"
                                    style={isFollowed ? { borderColor: platform.color, color: platform.color, backgroundColor: `${platform.color}12` } : { borderColor: '#e2e8f0', color: '#94a3b8', backgroundColor: '#f8fafc' }}
                                >
                                    {isFollowed ? '✓ Following' : 'Follow'}
                                </motion.button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Rating */}
            <div className="p-2.5 bg-white rounded-xl border border-slate-200 shadow-sm">
                <p className="text-[10px] text-slate-500 mb-2">Rate this template</p>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <motion.button key={star} whileTap={{ scale: 0.8 }} className="text-slate-300 hover:text-amber-400 transition-colors">
                            <Star className="w-4 h-4" />
                        </motion.button>
                    ))}
                </div>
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
        ai: <AiGenerationPanel />,
        follow: <FollowPanel />,
    };

    return (
        <div className="flex h-full border-r flex-shrink-0" style={{ background: '#0f1117', borderColor: '#1e2235' }}>
            {/* Icon nav rail */}
            <div className="flex flex-col items-center py-2 px-1 gap-0.5 border-r w-14" style={{ background: '#1a1d27', borderColor: '#252836' }}>
                {TABS.map(({ key, icon: Icon, label }) => {
                    const isActive = activeTab === key;
                    return (
                        <motion.button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            whileTap={{ scale: 0.95 }}
                            className="flex flex-col items-center gap-0.5 py-2 px-1 w-full rounded-lg transition-colors relative"
                            style={isActive ? { backgroundColor: `${primaryColor}18` } : {}}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="tab-indicator"
                                    className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                                    style={{ backgroundColor: primaryColor }}
                                />
                            )}
                            <Icon className="w-4 h-4" style={{ color: isActive ? primaryColor : '#5a6178' }} />
                            <span className="text-[9px] font-medium" style={{ color: isActive ? primaryColor : '#5a6178' }}>{label}</span>
                        </motion.button>
                    );
                })}
            </div>

            {/* Panel content */}
            <div className="w-52 flex flex-col overflow-hidden" style={{ background: '#0f1117' }}>
                <div className="px-3 py-2 border-b flex-shrink-0" style={{ borderColor: '#1e2235', background: '#1a1d27' }}>
                    <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: '#5a6178' }}>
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
