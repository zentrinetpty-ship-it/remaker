'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, Image as ImageIcon, Film, Loader2, ChevronDown, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import { useBrandKitStore } from '@/store/useBrandKitStore';

type Mode = 'prompt' | 'image' | 'video';
type Status = 'idle' | 'loading' | 'success' | 'error';

const STYLES = ['Professional', 'Energetic', 'Cinematic', 'Minimalist', 'Playful'];
const MOODS = ['Professional', 'Inspiring', 'Calm', 'Energetic', 'Dramatic'];
const PRODUCT_TYPES = ['Software / App', 'E-commerce', 'Education', 'Healthcare', 'Finance', 'Startup'];
const IMG_STYLES = ['Cinematic', 'Flat Design', 'Isometric', '3D Render', 'Watercolor', 'Photorealistic'];

function StatusBadge({ status }: { status: Status }) {
    if (status === 'loading') return (
        <div className="flex items-center gap-1.5 text-violet-400">
            <Loader2 className="w-3 h-3 animate-spin" />
            <span className="text-[10px]">Generating…</span>
        </div>
    );
    if (status === 'error') return (
        <div className="flex items-center gap-1.5 text-red-400">
            <AlertCircle className="w-3 h-3" />
            <span className="text-[10px]">Failed</span>
        </div>
    );
    if (status === 'success') return (
        <div className="flex items-center gap-1.5 text-emerald-400">
            <Check className="w-3 h-3" />
            <span className="text-[10px]">Done</span>
        </div>
    );
    return null;
}

function Select({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: string[]; label: string }) {
    const { primaryColor } = useBrandKitStore();
    return (
        <div>
            <p className="text-[10px] text-zinc-500 mb-1">{label}</p>
            <div className="relative">
                <select
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-[11px] text-zinc-300 focus:outline-none focus:border-violet-500 appearance-none cursor-pointer"
                >
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
                <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-500 pointer-events-none" />
            </div>
        </div>
    );
}

// ── Prompt / Script Generator ────────────────────────────────────────────────
function PromptGenerator() {
    const { primaryColor } = useBrandKitStore();
    const [topic, setTopic] = useState('');
    const [style, setStyle] = useState('Professional');
    const [duration, setDuration] = useState('30');
    const [status, setStatus] = useState<Status>('idle');
    const [result, setResult] = useState<{ title: string; narration: string; segments: { id: string; time: string; text: string; visualNote: string }[]; keywords: string[]; callToAction: string } | null>(null);
    const [error, setError] = useState('');
    const [copied, setCopied] = useState(false);

    const generate = async () => {
        if (!topic.trim()) return;
        setStatus('loading');
        setResult(null);
        setError('');
        try {
            const res = await fetch('/api/generate-prompt', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topic, style, duration: parseInt(duration) }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            setResult(json.data);
            setStatus('success');
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error');
            setStatus('error');
        }
    };

    const copy = () => {
        if (result?.narration) {
            navigator.clipboard.writeText(result.narration);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="space-y-3">
            <div>
                <p className="text-[10px] text-zinc-500 mb-1">Video Topic / Idea</p>
                <textarea
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g. How our SaaS app helps remote teams collaborate..."
                    rows={3}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 resize-none leading-relaxed"
                />
            </div>
            <div className="grid grid-cols-2 gap-2">
                <Select value={style} onChange={setStyle} options={STYLES} label="Tone / Style" />
                <div>
                    <p className="text-[10px] text-zinc-500 mb-1">Duration (sec)</p>
                    <select value={duration} onChange={(e) => setDuration(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-[11px] text-zinc-300 focus:outline-none focus:border-violet-500">
                        {['15', '30', '60', '90', '120'].map(d => <option key={d}>{d}</option>)}
                    </select>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <StatusBadge status={status} />
                <motion.button
                    onClick={generate}
                    disabled={status === 'loading' || !topic.trim()}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, #9333ea)` }}
                >
                    <Sparkles className="w-3 h-3" />
                    Generate Script
                </motion.button>
            </div>

            {error && <p className="text-[10px] text-red-400 bg-red-400/10 rounded-lg p-2">{error}</p>}

            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                        {/* Title */}
                        <div className="p-2.5 bg-violet-500/10 border border-violet-500/25 rounded-xl">
                            <p className="text-[10px] text-violet-400 font-semibold mb-0.5">Title</p>
                            <p className="text-[11px] text-zinc-200 font-medium">{result.title}</p>
                        </div>

                        {/* Segments */}
                        {result.segments?.length > 0 && (
                            <div>
                                <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1.5">Script Segments</p>
                                <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-hide">
                                    {result.segments.map((seg) => (
                                        <div key={seg.id} className="p-2 bg-zinc-900 rounded-lg border border-zinc-800">
                                            <div className="flex items-center gap-1.5 mb-1">
                                                <span className="text-[9px] font-mono text-violet-400 bg-violet-400/10 px-1.5 py-0.5 rounded">{seg.time}</span>
                                            </div>
                                            <p className="text-[10px] text-zinc-300 leading-relaxed">{seg.text}</p>
                                            {seg.visualNote && <p className="text-[9px] text-zinc-600 mt-1 italic">🎬 {seg.visualNote}</p>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Keywords */}
                        {result.keywords?.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                                {result.keywords.map(k => (
                                    <span key={k} className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">#{k}</span>
                                ))}
                            </div>
                        )}

                        {/* CTA */}
                        {result.callToAction && (
                            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                                <p className="text-[9px] text-emerald-400 font-semibold">CTA</p>
                                <p className="text-[10px] text-zinc-300">{result.callToAction}</p>
                            </div>
                        )}

                        {/* Copy narration */}
                        <button onClick={copy} className="w-full flex items-center justify-center gap-1.5 py-2 border border-zinc-700 rounded-lg text-[11px] text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors">
                            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            {copied ? 'Copied!' : 'Copy Full Narration'}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Image Generator ──────────────────────────────────────────────────────────
function ImageGenerator() {
    const { primaryColor } = useBrandKitStore();
    const [description, setDescription] = useState('');
    const [style, setStyle] = useState('Cinematic');
    const [status, setStatus] = useState<Status>('idle');
    const [imageData, setImageData] = useState<string | null>(null);
    const [error, setError] = useState('');

    const generate = async () => {
        if (!description.trim()) return;
        setStatus('loading');
        setImageData(null);
        setError('');
        try {
            const res = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description, style }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            setImageData(json.image);
            setStatus('success');
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error');
            setStatus('error');
        }
    };

    return (
        <div className="space-y-3">
            <div>
                <p className="text-[10px] text-zinc-500 mb-1">Image Description</p>
                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Abstract tech background with glowing blue grid lines and floating particles..."
                    rows={3}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 resize-none leading-relaxed"
                />
            </div>
            <Select value={style} onChange={setStyle} options={IMG_STYLES} label="Visual Style" />

            <div className="flex items-center justify-between">
                <StatusBadge status={status} />
                <motion.button
                    onClick={generate}
                    disabled={status === 'loading' || !description.trim()}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, #9333ea)` }}
                >
                    <ImageIcon className="w-3 h-3" />
                    Generate Image
                </motion.button>
            </div>

            {error && <p className="text-[10px] text-red-400 bg-red-400/10 rounded-lg p-2">{error}</p>}

            <AnimatePresence>
                {status === 'loading' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="aspect-video w-full bg-zinc-900 rounded-xl border border-zinc-800 flex flex-col items-center justify-center gap-2">
                        <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                        <p className="text-[10px] text-zinc-500">Gemini is painting…</p>
                    </motion.div>
                )}
                {imageData && (
                    <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="space-y-2">
                        <div className="aspect-video w-full rounded-xl overflow-hidden border border-zinc-700 shadow-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={imageData} alt="Generated" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() => { const a = document.createElement('a'); a.href = imageData; a.download = 'generated-bg.png'; a.click(); }}
                                className="flex-1 py-1.5 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-[11px] text-zinc-300 transition-colors"
                            >
                                ↓ Download
                            </button>
                            <button
                                className="flex-1 py-1.5 border border-zinc-700 rounded-lg text-[11px] transition-colors"
                                style={{ borderColor: `${primaryColor}60`, color: primaryColor, backgroundColor: `${primaryColor}12` }}
                            >
                                + Add to Canvas
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Video Scene Describer ─────────────────────────────────────────────────────
function VideoDescriber() {
    const { primaryColor } = useBrandKitStore();
    const [sceneDescription, setSceneDescription] = useState('');
    const [mood, setMood] = useState('Professional');
    const [productType, setProductType] = useState('Software / App');
    const [status, setStatus] = useState<Status>('idle');
    const [result, setResult] = useState<{ scenes: { id: string; duration: number; cameraAngle: string; description: string; animation: string; text: string; colorPalette: string[] }[]; overallStyle: string; suggestedMusic: string; totalDuration: number } | null>(null);
    const [error, setError] = useState('');

    const generate = async () => {
        if (!sceneDescription.trim()) return;
        setStatus('loading');
        setResult(null);
        setError('');
        try {
            const res = await fetch('/api/generate-video-description', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sceneDescription, mood, productType }),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.error);
            setResult(json.data);
            setStatus('success');
        } catch (e: unknown) {
            setError(e instanceof Error ? e.message : 'Unknown error');
            setStatus('error');
        }
    };

    return (
        <div className="space-y-3">
            <div>
                <p className="text-[10px] text-zinc-500 mb-1">Video Concept</p>
                <textarea
                    value={sceneDescription}
                    onChange={(e) => setSceneDescription(e.target.value)}
                    placeholder="e.g. A product demo showing how users onboard into our task management app..."
                    rows={3}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-violet-500 resize-none leading-relaxed"
                />
            </div>
            <div className="grid grid-cols-1 gap-2">
                <Select value={mood} onChange={setMood} options={MOODS} label="Mood" />
                <Select value={productType} onChange={setProductType} options={PRODUCT_TYPES} label="Product Type" />
            </div>

            <div className="flex items-center justify-between">
                <StatusBadge status={status} />
                <motion.button
                    onClick={generate}
                    disabled={status === 'loading' || !sceneDescription.trim()}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-semibold text-white disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, #9333ea)` }}
                >
                    <Film className="w-3 h-3" />
                    Generate Scenes
                </motion.button>
            </div>

            {error && <p className="text-[10px] text-red-400 bg-red-400/10 rounded-lg p-2">{error}</p>}

            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2">
                        {/* Overall style */}
                        <div className="p-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                            <p className="text-[9px] text-blue-400 font-semibold mb-0.5">OVERALL STYLE</p>
                            <p className="text-[10px] text-zinc-300">{result.overallStyle}</p>
                            {result.suggestedMusic && <p className="text-[9px] text-zinc-500 mt-1">🎵 {result.suggestedMusic}</p>}
                        </div>

                        {/* Scene cards */}
                        {result.scenes?.length > 0 && (
                            <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-hide">
                                {result.scenes.map((scene) => (
                                    <div key={scene.id} className="p-2.5 bg-zinc-900 rounded-xl border border-zinc-800">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="text-[9px] font-mono text-violet-400 bg-violet-400/10 px-1.5 py-0.5 rounded">Scene {scene.id}</span>
                                            <span className="text-[9px] text-zinc-600">{scene.duration}s</span>
                                            <span className="text-[9px] text-zinc-600">• {scene.cameraAngle}</span>
                                        </div>
                                        <p className="text-[10px] text-zinc-300 leading-relaxed mb-1">{scene.description}</p>
                                        {scene.text && <p className="text-[9px] text-zinc-400 italic">💬 "{scene.text}"</p>}
                                        {scene.animation && <p className="text-[9px] text-zinc-600 mt-1">✨ {scene.animation}</p>}
                                        {scene.colorPalette?.length > 0 && (
                                            <div className="flex gap-1 mt-1.5">
                                                {scene.colorPalette.map((c, i) => (
                                                    <div key={i} title={c} className="w-4 h-4 rounded-full border border-zinc-700 flex-shrink-0" style={{ backgroundColor: c }} />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

// ── Main AI Panel ────────────────────────────────────────────────────────────
const AI_MODES: { key: Mode; icon: React.ElementType; label: string; description: string }[] = [
    { key: 'prompt', icon: Wand2, label: 'Script Gen', description: 'AI-written video script' },
    { key: 'image', icon: ImageIcon, label: 'Image Gen', description: 'Generate background images' },
    { key: 'video', icon: Film, label: 'Video Plan', description: 'Scene-by-scene breakdown' },
];

export default function AiGenerationPanel() {
    const { primaryColor } = useBrandKitStore();
    const [mode, setMode] = useState<Mode>('prompt');

    return (
        <div className="p-3 space-y-3">
            {/* Info banner */}
            <div className="flex items-center gap-2 p-2 bg-violet-500/10 border border-violet-500/20 rounded-xl">
                <Sparkles className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />
                <p className="text-[10px] text-violet-300 leading-snug">Powered by <span className="font-bold">Gemini 2.0 Flash</span></p>
            </div>

            {/* Mode selector */}
            <div className="grid grid-cols-3 gap-1">
                {AI_MODES.map(({ key, icon: Icon, label }) => (
                    <motion.button
                        key={key}
                        onClick={() => setMode(key)}
                        whileTap={{ scale: 0.96 }}
                        className="flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-center transition-all"
                        style={mode === key
                            ? { backgroundColor: `${primaryColor}20`, borderColor: primaryColor }
                            : { backgroundColor: 'transparent', borderColor: '#27272a' }}
                    >
                        <Icon className="w-3.5 h-3.5" style={{ color: mode === key ? primaryColor : '#71717a' }} />
                        <span className="text-[10px] font-medium" style={{ color: mode === key ? primaryColor : '#71717a' }}>{label}</span>
                    </motion.button>
                ))}
            </div>

            <div className="h-px bg-zinc-800" />

            {/* Panel content */}
            <AnimatePresence mode="wait">
                <motion.div key={mode} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                    {mode === 'prompt' && <PromptGenerator />}
                    {mode === 'image' && <ImageGenerator />}
                    {mode === 'video' && <VideoDescriber />}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
