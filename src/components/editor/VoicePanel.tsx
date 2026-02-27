'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mic2, Play, Pause, Download, ChevronDown, ChevronUp,
    Sparkles, Loader2, Key, Volume2, Sliders, Check, AlertCircle,
    Zap, AlignLeft, ToggleLeft, ToggleRight, CheckCircle2
} from 'lucide-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useBrandKitStore } from '@/store/useBrandKitStore';

const VOICES = [
    { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', accent: 'American', gender: 'F', style: 'Calm' },
    { id: 'AZnzlk1XvdvUeBnXmlld', name: 'Domi', accent: 'American', gender: 'F', style: 'Strong' },
    { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Bella', accent: 'American', gender: 'F', style: 'Soft' },
    { id: 'ErXwobaYiN019PkySvjV', name: 'Antoni', accent: 'American', gender: 'M', style: 'Rounded' },
    { id: 'MF3mGyEYCl7XYWbV9V6O', name: 'Elli', accent: 'American', gender: 'F', style: 'Emotional' },
    { id: 'TxGEqnHWrfWFTfGW9XjX', name: 'Josh', accent: 'American', gender: 'M', style: 'Deep' },
    { id: 'VR6AewLTigWG4xSOukaG', name: 'Arnold', accent: 'American', gender: 'M', style: 'Crisp' },
    { id: 'pNInz6obpgDQGcFmaJgB', name: 'Adam', accent: 'American', gender: 'M', style: 'Deep' },
    { id: 'yoZ06aMxZJJ28mfd3POQ', name: 'Sam', accent: 'American', gender: 'M', style: 'Raspy' },
    { id: 'onwK4e9ZLuTAKqWW03F9', name: 'Charlie', accent: 'Australian', gender: 'M', style: 'Natural' },
    { id: 'XB0fDUnXU5powFXDhCwa', name: 'Charlotte', accent: 'Swedish', gender: 'F', style: 'Elegant' },
    { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica', accent: 'American', gender: 'F', style: 'Expressive' },
    // Nigerian Voices
    { id: 'gsyHQ9kWCDIipR26RqQ1', name: 'NZ', accent: 'Nigerian', gender: 'M', style: 'Pro' },
    { id: '9Dbo4hEvXQ5l7MXGZFQA', name: 'Olufunmilola', accent: 'Nigerian', gender: 'F', style: 'Yoruba' },
];

const MODELS = [
    { id: 'eleven_turbo_v2', label: 'Turbo v2', desc: 'Fastest · Best for previewing' },
    { id: 'eleven_multilingual_v2', label: 'Multilingual v2', desc: 'Highest quality · Slower' },
    { id: 'eleven_monolingual_v1', label: 'English v1', desc: 'Balanced quality/speed' },
];

interface GeneratedAudio {
    slideId: string;
    slideTitle: string;
    blobUrl: string;
    text: string;
    duration: number; // actual audio duration in seconds
}

interface SyncResult {
    success: number;
    failed: number;
    totalDuration: number;
}

/** Read actual duration from a blob URL by creating a temporary audio element */
function getAudioDuration(blobUrl: string): Promise<number> {
    return new Promise((resolve) => {
        const audio = new Audio(blobUrl);
        audio.addEventListener('loadedmetadata', () => resolve(audio.duration || 0));
        audio.addEventListener('error', () => resolve(0));
        // Fallback in case metadata never fires
        setTimeout(() => resolve(audio.duration || 0), 3000);
    });
}

export default function VoicePanel() {
    const { project, updateSlide } = useProjectStore();
    const { primaryColor } = useBrandKitStore();

    const [apiKey, setApiKey] = useState('');
    const [showKey, setShowKey] = useState(false);
    const [keyValid, setKeyValid] = useState<boolean | null>(null);
    const [serverKeyConfigured, setServerKeyConfigured] = useState(false);

    // ── Auto-sync state ────────────────────────────────────────────────────────
    const [autoAlign, setAutoAlign] = useState(true);
    const [syncProgress, setSyncProgress] = useState<{ current: number; total: number } | null>(null);
    const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
    const [syncRunning, setSyncRunning] = useState(false);

    useEffect(() => {
        fetch('/api/generate-voice/check')
            .then(r => r.json())
            .then(({ hasKey }) => { if (hasKey) setServerKeyConfigured(true); })
            .catch(() => { });
    }, []);

    const [selectedVoice, setSelectedVoice] = useState(VOICES[0].id);
    const [modelId, setModelId] = useState('eleven_turbo_v2');
    const [stability, setStability] = useState(0.5);
    const [similarity, setSimilarity] = useState(0.8);
    const [showSettings, setShowSettings] = useState(false);

    const [generating, setGenerating] = useState<string | null>(null);
    const [generatedAudios, setGeneratedAudios] = useState<GeneratedAudio[]>([]);
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const slides = project?.slides ?? [];

    // Key used for requests — empty string lets server use env var
    const effectiveKey = serverKeyConfigured ? '' : apiKey;
    const canGenerate = serverKeyConfigured || !!apiKey.trim();

    // ── Core voice generation ──────────────────────────────────────────────────
    const generateVoice = useCallback(async (
        slideId: string,
        text: string,
        slideTitle: string,
        shouldAlign: boolean = autoAlign,
    ): Promise<GeneratedAudio | null> => {
        if (!canGenerate) { setError('Enter your ElevenLabs API key first'); return null; }
        if (!text.trim()) { setError('No narration text for this slide'); return null; }
        setError(null);
        setGenerating(slideId);
        try {
            const res = await fetch('/api/generate-voice', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text, voiceId: selectedVoice,
                    apiKey: effectiveKey,
                    stability, similarityBoost: similarity, modelId,
                }),
            });
            if (!res.ok) {
                const j = await res.json();
                throw new Error(j.error ?? 'Voice generation failed');
            }
            const blob = await res.blob();
            const blobUrl = URL.createObjectURL(blob);

            // Read actual duration from the audio blob
            const audioDuration = await getAudioDuration(blobUrl);

            const audioEntry: GeneratedAudio = { slideId, slideTitle, blobUrl, text, duration: audioDuration };

            setGeneratedAudios(prev => {
                const filtered = prev.filter(a => a.slideId !== slideId);
                return [...filtered, audioEntry];
            });

            // Align slide duration with audio if auto-align is enabled
            if (shouldAlign && audioDuration > 0) {
                // Add 0.5s padding for caption settle
                updateSlide(slideId, { duration: Math.ceil(audioDuration) + 0.5, voiceUrl: blobUrl });
            } else {
                updateSlide(slideId, { voiceUrl: blobUrl });
            }

            if (!serverKeyConfigured) setKeyValid(true);
            return audioEntry;
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : 'Unknown error';
            setError(msg);
            if (msg.toLowerCase().includes('api key')) setKeyValid(false);
            return null;
        } finally {
            setGenerating(null);
        }
    }, [canGenerate, effectiveKey, selectedVoice, stability, similarity, modelId, serverKeyConfigured, autoAlign, updateSlide]);

    // ── Auto-Sync All ──────────────────────────────────────────────────────────
    const autoSyncAll = useCallback(async () => {
        if (!canGenerate) { setError('Enter your ElevenLabs API key first'); return; }
        const slidesWithNarration = slides.filter(s => s.narration?.trim());
        if (!slidesWithNarration.length) { setError('No slides have narration text'); return; }

        setSyncRunning(true);
        setSyncResult(null);
        setSyncProgress({ current: 0, total: slidesWithNarration.length });
        setError(null);

        let success = 0;
        let failed = 0;
        let totalDuration = 0;

        for (let i = 0; i < slidesWithNarration.length; i++) {
            const slide = slidesWithNarration[i];
            setSyncProgress({ current: i + 1, total: slidesWithNarration.length });
            const result = await generateVoice(slide.id, slide.narration, slide.title, autoAlign);
            if (result) {
                success++;
                totalDuration += result.duration;
            } else {
                failed++;
            }
        }

        setSyncProgress(null);
        setSyncRunning(false);
        setSyncResult({ success, failed, totalDuration });
    }, [slides, canGenerate, generateVoice, autoAlign]);

    const togglePlay = (audio: GeneratedAudio) => {
        if (playingId === audio.slideId) {
            audioRef.current?.pause();
            setPlayingId(null);
        } else {
            audioRef.current?.pause();
            const a = new Audio(audio.blobUrl);
            a.volume = 0.9;
            a.addEventListener('ended', () => setPlayingId(null));
            a.play();
            audioRef.current = a;
            setPlayingId(audio.slideId);
        }
    };

    const downloadAudio = (audio: GeneratedAudio) => {
        const a = document.createElement('a');
        a.href = audio.blobUrl;
        a.download = `voice-${audio.slideTitle.replace(/\s+/g, '-').toLowerCase()}.mp3`;
        a.click();
    };

    const formatDuration = (s: number) =>
        s >= 60 ? `${Math.floor(s / 60)}m ${Math.round(s % 60)}s` : `${Math.round(s)}s`;

    return (
        <div className="p-3 space-y-3">

            {/* Branding bar */}
            <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200 shadow-sm">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #2563eb)' }}>
                    <Mic2 className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                    <p className="text-[11px] font-bold text-slate-700">ElevenLabs TTS</p>
                    <p className="text-[9px] text-slate-400">Premium AI voice generation</p>
                </div>
                <a href="https://elevenlabs.io" target="_blank" rel="noopener noreferrer"
                    className="ml-auto text-[9px] text-violet-500 hover:text-violet-700 transition-colors">
                    Get key ↗
                </a>
            </div>

            {/* ── AUTO-SYNC PANEL ─────────────────────────────────────── */}
            <div className="rounded-xl border border-violet-200 bg-gradient-to-br from-violet-50 to-blue-50 overflow-hidden">
                {/* Header */}
                <div className="px-3 py-2 border-b border-violet-100 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-violet-600" />
                    <p className="text-[11px] font-bold text-violet-700">Auto-Sync</p>
                    <span className="ml-auto text-[9px] bg-violet-100 text-violet-600 px-1.5 py-px rounded-full font-semibold">NEW</span>
                </div>

                <div className="p-2.5 space-y-2.5">
                    {/* Auto-align toggle */}
                    <button
                        onClick={() => setAutoAlign(v => !v)}
                        className="w-full flex items-center justify-between gap-2 group"
                    >
                        <div className="flex items-center gap-1.5">
                            <AlignLeft className="w-3 h-3 text-slate-500" />
                            <div className="text-left">
                                <p className="text-[10px] font-semibold text-slate-700">Auto-align timeline &amp; captions</p>
                                <p className="text-[9px] text-slate-400">Matches slide duration to audio length</p>
                            </div>
                        </div>
                        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.15 }}>
                            {autoAlign
                                ? <ToggleRight className="w-5 h-5 text-violet-600 flex-shrink-0" />
                                : <ToggleLeft className="w-5 h-5 text-slate-300 flex-shrink-0" />
                            }
                        </motion.div>
                    </button>

                    {/* Big sync button */}
                    <motion.button
                        onClick={autoSyncAll}
                        disabled={syncRunning || !canGenerate || !slides.length}
                        whileTap={{ scale: 0.97 }}
                        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[11px] font-bold text-white disabled:opacity-40 shadow-md transition-all"
                        style={{ background: syncRunning ? '#94a3b8' : 'linear-gradient(135deg, #7c3aed, #2563eb)' }}
                    >
                        {syncRunning ? (
                            <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                {syncProgress
                                    ? `Syncing ${syncProgress.current} / ${syncProgress.total}…`
                                    : 'Starting…'
                                }
                            </>
                        ) : (
                            <>
                                <Zap className="w-3.5 h-3.5" />
                                Auto-Sync All Voices
                            </>
                        )}
                    </motion.button>

                    {/* Progress bar */}
                    {syncRunning && syncProgress && (
                        <div className="space-y-1">
                            <div className="relative h-1.5 bg-violet-100 rounded-full overflow-hidden">
                                <motion.div
                                    className="absolute left-0 top-0 h-full rounded-full"
                                    style={{ backgroundColor: primaryColor }}
                                    animate={{ width: `${(syncProgress.current / syncProgress.total) * 100}%` }}
                                    transition={{ duration: 0.4, ease: 'easeOut' }}
                                />
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[9px] text-violet-500 font-medium">
                                    Slide {syncProgress.current} of {syncProgress.total}
                                </span>
                                <span className="text-[9px] text-violet-400">
                                    {Math.round((syncProgress.current / syncProgress.total) * 100)}%
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Result badge */}
                    <AnimatePresence>
                        {syncResult && !syncRunning && (
                            <motion.div
                                initial={{ opacity: 0, y: 4, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className={`flex items-start gap-2 p-2 rounded-xl border ${syncResult.failed === 0
                                    ? 'bg-emerald-50 border-emerald-200'
                                    : 'bg-amber-50 border-amber-200'
                                    }`}
                            >
                                <CheckCircle2 className={`w-3.5 h-3.5 mt-px flex-shrink-0 ${syncResult.failed === 0 ? 'text-emerald-500' : 'text-amber-500'}`} />
                                <div>
                                    <p className={`text-[10px] font-bold ${syncResult.failed === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                        {syncResult.failed === 0
                                            ? `✓ All ${syncResult.success} voices synced!`
                                            : `${syncResult.success} synced, ${syncResult.failed} failed`
                                        }
                                    </p>
                                    <p className="text-[9px] text-slate-500 mt-px">
                                        Total audio: {formatDuration(syncResult.totalDuration)}
                                        {autoAlign && syncResult.success > 0 && (
                                            <span className="text-violet-500 font-semibold"> · Timeline &amp; captions aligned</span>
                                        )}
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* API Key section */}
            {serverKeyConfigured ? (
                <div className="flex items-center gap-2 p-2 bg-emerald-50 border border-emerald-200 rounded-xl">
                    <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <div>
                        <p className="text-[11px] font-semibold text-emerald-600">API Key Configured ✓</p>
                        <p className="text-[9px] text-slate-400">Key loaded from server environment</p>
                    </div>
                </div>
            ) : (
                <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5 flex items-center gap-1">
                        <Key className="w-3 h-3" /> API Key
                    </p>
                    <div className="relative">
                        <input
                            type={showKey ? 'text' : 'password'}
                            value={apiKey}
                            onChange={e => { setApiKey(e.target.value); setKeyValid(null); }}
                            placeholder="sk-..."
                            className="w-full bg-white border rounded-lg px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none pr-8 font-mono shadow-sm"
                            style={{ borderColor: keyValid === false ? '#ef4444' : keyValid ? '#10b981' : '#e2e8f0' }}
                        />
                        <button onClick={() => setShowKey(v => !v)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                            {showKey ? '🙈' : '👁️'}
                        </button>
                    </div>
                    {keyValid === false && <p className="text-[9px] text-red-500 mt-0.5">Invalid API key</p>}
                    {keyValid === true && (
                        <p className="text-[9px] text-emerald-500 mt-0.5 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" /> Key verified
                        </p>
                    )}
                </div>
            )}

            {/* Voice selector */}
            <div>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1.5 flex items-center gap-1">
                    <Volume2 className="w-3 h-3" /> Voice
                </p>
                <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto scrollbar-hide">
                    {VOICES.map(v => (
                        <button key={v.id} onClick={() => setSelectedVoice(v.id)}
                            className="flex flex-col items-start p-2 rounded-lg border text-left transition-all"
                            style={selectedVoice === v.id
                                ? { borderColor: primaryColor, backgroundColor: `${primaryColor}15` }
                                : { borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                            <div className="flex items-center gap-1 w-full">
                                <span className="text-[10px] font-bold"
                                    style={{ color: selectedVoice === v.id ? primaryColor : '#334155' }}>{v.name}</span>
                                <span className="ml-auto text-[8px] px-1 py-px rounded"
                                    style={{ background: v.gender === 'F' ? '#7c3aed20' : '#0369a115', color: v.gender === 'F' ? '#7c3aed' : '#0369a1' }}>
                                    {v.gender}
                                </span>
                            </div>
                            <p className="text-[8px] text-slate-400">{v.style} · {v.accent}</p>
                        </button>
                    ))}
                </div>
            </div>

            {/* Advanced settings */}
            <div>
                <button onClick={() => setShowSettings(v => !v)}
                    className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-700 transition-colors w-full font-medium">
                    <Sliders className="w-3 h-3" /> Advanced Settings
                    {showSettings ? <ChevronUp className="w-3 h-3 ml-auto" /> : <ChevronDown className="w-3 h-3 ml-auto" />}
                </button>
                <AnimatePresence>
                    {showSettings && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                            <div className="pt-2 space-y-3">
                                <div>
                                    <p className="text-[9px] text-slate-400 mb-1">Model</p>
                                    {MODELS.map(m => (
                                        <button key={m.id} onClick={() => setModelId(m.id)}
                                            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg border mb-1 text-left transition-all"
                                            style={modelId === m.id
                                                ? { borderColor: primaryColor, backgroundColor: `${primaryColor}12` }
                                                : { borderColor: '#e2e8f0', backgroundColor: '#f8fafc' }}>
                                            {modelId === m.id && <Check className="w-2.5 h-2.5 flex-shrink-0" style={{ color: primaryColor }} />}
                                            <div>
                                                <p className="text-[10px] font-semibold"
                                                    style={{ color: modelId === m.id ? primaryColor : '#334155' }}>{m.label}</p>
                                                <p className="text-[9px] text-slate-400">{m.desc}</p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <p className="text-[9px] text-slate-500">Stability</p>
                                        <span className="text-[9px] font-mono text-slate-600 font-semibold">{stability.toFixed(2)}</span>
                                    </div>
                                    <input type="range" min={0} max={1} step={0.05} value={stability}
                                        onChange={e => setStability(Number(e.target.value))}
                                        className="w-full accent-violet-500 h-1" />
                                    <div className="flex justify-between mt-0.5">
                                        <span className="text-[8px] text-slate-400">Variable</span>
                                        <span className="text-[8px] text-slate-400">Stable</span>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between mb-1">
                                        <p className="text-[9px] text-slate-500">Similarity</p>
                                        <span className="text-[9px] font-mono text-slate-600 font-semibold">{similarity.toFixed(2)}</span>
                                    </div>
                                    <input type="range" min={0} max={1} step={0.05} value={similarity}
                                        onChange={e => setSimilarity(Number(e.target.value))}
                                        className="w-full accent-violet-500 h-1" />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Error */}
            {error && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-start gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="w-3 h-3 text-red-400 mt-px flex-shrink-0" />
                    <p className="text-[10px] text-red-500">{error}</p>
                </motion.div>
            )}

            {/* Slides list */}
            {slides.length > 0 ? (
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                            {slides.length} Slides
                        </p>
                        <div className="flex items-center gap-1">
                            {generatedAudios.length > 0 && (
                                <span className="text-[9px] bg-emerald-100 text-emerald-600 px-1.5 py-px rounded-full font-semibold">
                                    {generatedAudios.length} ✓
                                </span>
                            )}
                        </div>
                    </div>
                    {slides.map((slide, idx) => {
                        const audio = generatedAudios.find(a => a.slideId === slide.id);
                        const isGenerating = generating === slide.id;
                        const isPlaying = playingId === slide.id;
                        return (
                            <motion.div key={slide.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                className="p-2.5 bg-white border border-slate-200 rounded-xl space-y-2 shadow-sm">
                                <div className="flex items-start gap-2">
                                    <span className="text-[9px] font-bold text-slate-400 mt-px w-4 flex-shrink-0">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1">
                                            <p className="text-[10px] font-semibold text-slate-700 truncate">{slide.title}</p>
                                            {audio && (
                                                <span className="text-[8px] font-mono text-slate-400 flex-shrink-0">
                                                    {formatDuration(audio.duration)}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-[9px] text-slate-400 line-clamp-2 leading-relaxed mt-0.5">
                                            {slide.narration ?? 'No narration'}
                                        </p>
                                    </div>
                                </div>

                                {/* Alignment indicator */}
                                {audio && autoAlign && (
                                    <div className="flex items-center gap-1 px-0.5">
                                        <div className="w-1.5 h-1.5 rounded-full bg-violet-400 flex-shrink-0" />
                                        <span className="text-[8px] text-violet-500 font-medium">
                                            Slide duration → {formatDuration(Math.ceil(audio.duration) + 0.5)}
                                        </span>
                                    </div>
                                )}

                                <div className="flex items-center gap-1.5">
                                    {audio ? (
                                        <>
                                            <button onClick={() => togglePlay(audio)}
                                                className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0"
                                                style={{ backgroundColor: isPlaying ? primaryColor : '#e2e8f0' }}>
                                                {isPlaying
                                                    ? <Pause className="w-2.5 h-2.5 text-white" />
                                                    : <Play className="w-2.5 h-2.5 text-slate-600 translate-x-px" />
                                                }
                                            </button>
                                            <div className="flex-1 flex items-center gap-px h-4 overflow-hidden">
                                                {Array.from({ length: 24 }).map((_, i) => (
                                                    <motion.div key={i}
                                                        animate={isPlaying ? { height: [2, Math.random() * 14 + 2, 2] } : { height: 3 }}
                                                        transition={isPlaying ? { duration: 0.6 + i * 0.05, repeat: Infinity, ease: 'easeInOut' } : {}}
                                                        className="flex-1 rounded-full"
                                                        style={{ background: isPlaying ? primaryColor : '#cbd5e1', minWidth: 1 }}
                                                    />
                                                ))}
                                            </div>
                                            <button onClick={() => downloadAudio(audio)} title="Download MP3"
                                                className="text-slate-400 hover:text-slate-600 transition-colors">
                                                <Download className="w-3 h-3" />
                                            </button>
                                            <button onClick={() => generateVoice(slide.id, slide.narration ?? '', slide.title)}
                                                disabled={!!generating}
                                                className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-600 disabled:opacity-40 text-sm">
                                                ↺
                                            </button>
                                        </>
                                    ) : (
                                        <motion.button
                                            onClick={() => generateVoice(slide.id, slide.narration ?? '', slide.title)}
                                            disabled={isGenerating || !canGenerate}
                                            whileTap={{ scale: 0.95 }}
                                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold w-full justify-center disabled:opacity-40 border"
                                            style={{
                                                background: isGenerating ? '#f1f5f9' : `${primaryColor}15`,
                                                borderColor: primaryColor,
                                                color: isGenerating ? '#94a3b8' : primaryColor
                                            }}>
                                            {isGenerating
                                                ? <><Loader2 className="w-2.5 h-2.5 animate-spin" /> Generating…</>
                                                : <><Mic2 className="w-2.5 h-2.5" /> Generate Voice</>
                                            }
                                        </motion.button>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            ) : (
                <div className="text-center py-8 text-slate-400">
                    <Mic2 className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-[11px]">Generate a project first</p>
                    <p className="text-[10px] mt-1 opacity-60">Voice will appear per slide</p>
                </div>
            )}
        </div>
    );
}
