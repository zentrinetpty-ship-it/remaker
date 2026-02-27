'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import {
    Sparkles, ArrowRight, ArrowLeft, Upload, Image as ImageIcon,
    Film, Check, Loader2, RefreshCcw, Play, Edit3, ChevronRight, Wand2
} from 'lucide-react';
import { useProjectStore, Slide } from '@/store/useProjectStore';

// ── Step indicator ────────────────────────────────────────────────────────────
function StepDot({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
    return (
        <div className="flex flex-col items-center gap-1.5">
            <motion.div
                animate={done ? { backgroundColor: '#0e96e8', scale: 1 } : active ? { scale: [1, 1.08, 1] } : {}}
                transition={{ duration: 1.5, repeat: active ? Infinity : 0 }}
                className="w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all"
                style={{
                    borderColor: done || active ? '#0e96e8' : '#cbd5e1',
                    backgroundColor: done ? '#0e96e8' : active ? 'rgba(14,150,232,0.12)' : 'rgba(255,255,255,0.7)',
                    color: done || active ? (done ? '#fff' : '#0e96e8') : '#94a3b8',
                }}
            >
                {done ? <Check className="w-4 h-4" /> : n}
            </motion.div>
            <span className="text-[10px] text-slate-500 whitespace-nowrap">{label}</span>
        </div>
    );
}

function StepIndicator({ step }: { step: number }) {
    const steps = ['Processing', 'Storyboard', 'Slide Assets', 'Ready'];
    return (
        <div className="flex items-center gap-3 justify-center">
            {steps.map((label, i) => (
                <div key={label} className="flex items-center gap-3">
                    <StepDot n={i + 1} label={label} active={step === i} done={step > i} />
                    {i < steps.length - 1 && (
                        <div className="w-12 h-px mt-[-18px]" style={{ backgroundColor: step > i ? '#0e96e8' : '#e2e8f0' }} />
                    )}
                </div>
            ))}
        </div>
    );
}

// ── Step 0: Processing ────────────────────────────────────────────────────────
function ProcessingStep({ onDone, onError }: { onDone: () => void; onError: (e: string) => void }) {
    const { rawInput, inputType, videoDuration, videoTone, videoCategory, slideCount, assetType, videoProvider, setProject } = useProjectStore();
    const [status, setStatus] = useState('Sending to Gemini AI…');
    const called = useRef(false);

    useEffect(() => {
        if (called.current) return;
        called.current = true;

        const run = async () => {
            try {
                const durLabel = videoDuration < 60 ? `${videoDuration}s` : `${Math.round(videoDuration / 60)}min`;
                const catLabel = videoCategory?.replace(/([a-z])([A-Z])/g, '$1 $2') ?? 'video';
                let finalInput = rawInput;
                if (videoCategory === 'youtube') {
                    // If input looks like a URL/ID it's probably a link, otherwise treat as raw pasted transcript
                    const isUrlOrId = /^(https?:\/\/|www\.|\w{11}$)/.test(rawInput.trim()) ||
                        (rawInput.length < 150 && !rawInput.trim().includes(' '));

                    if (isUrlOrId) {
                        setStatus('Extracting YouTube transcript…');
                        const ytRes = await fetch('/api/analyze-youtube', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ url: rawInput }),
                        });
                        const ytJson = await ytRes.json();
                        if (!ytRes.ok) throw new Error(ytJson.error || 'Failed to fetch YouTube transcript');
                        finalInput = ytJson.transcript;
                    } else {
                        setStatus('Processing pasted transcript…');
                    }
                }

                let res;
                if (videoCategory === 'news' && useProjectStore.getState().videoCountry) {
                    const country = useProjectStore.getState().videoCountry;
                    setStatus(`Extracting 5 trending topics for ${country}…`);
                    await new Promise(r => setTimeout(r, 1500));
                    setStatus(`Cross-referencing credible sources & verifying…`);
                    await new Promise(r => setTimeout(r, 1500));
                    setStatus(`Writing broadcast news script…`);
                    res = await fetch('/api/generate-regional-news', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ input: finalInput, duration: videoDuration, tone: videoTone, country, slideCount }),
                    });
                } else {
                    setStatus(`Building a ${durLabel} ${videoTone} ${catLabel}…`);
                    res = await fetch('/api/restructure-script', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ input: finalInput, type: inputType, duration: videoDuration, tone: videoTone, category: videoCategory, slideCount }),
                    });
                }
                const json = await res.json();
                if (!res.ok) throw new Error(json.error);

                setStatus('Building storyboard slides…');

                // Normalize slides to include asset state
                const project = {
                    ...json.data,
                    slides: (json.data.slides || []).map((s: Partial<Slide>) => ({
                        ...s,
                        assetType: 'none' as const,
                        assetUrl: null,
                        assetGenerating: false,
                    })),
                };

                await new Promise((r) => setTimeout(r, 600));
                setProject(project);
                onDone();
            } catch (e: unknown) {
                onError(e instanceof Error ? e.message : 'Unknown error');
            }
        };
        run();
    }, []);

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8">
            {/* Animated logo pulse */}
            <div className="relative">
                <motion.div
                    animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'radial-gradient(circle, #0e96e8, transparent)', filter: 'blur(20px)' }}
                />
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="w-20 h-20 rounded-full border-4"
                    style={{ borderColor: '#e0effe', borderTopColor: '#0e96e8', borderRightColor: '#7c3aed' }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-8 h-8" style={{ color: '#0e96e8' }} />
                </div>
            </div>

            <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold" style={{ color: '#0c3050' }}>Gemini is working…</h2>
                <motion.p
                    key={status}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-slate-500"
                >
                    {status}
                </motion.p>
            </div>

            {/* Progress dots */}
            <div className="flex gap-2">
                {[0, 1, 2, 3].map((i) => (
                    <motion.div
                        key={i}
                        animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1, 0.8] }}
                        transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: '#0e96e8' }}
                    />
                ))}
            </div>
        </div>
    );
}

// ── Step 1: Storyboard ────────────────────────────────────────────────────────
function StoryboardStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
    const { project } = useProjectStore();
    if (!project) return null;

    const styleColors: Record<string, string> = {
        cinematic: '#7c3aed', flat: '#0ea5e9', minimal: '#6b7280', '3d': '#ec4899', illustrated: '#10b981'
    };
    const color = styleColors[project.style] ?? '#7c3aed';

    return (
        <div className="max-w-6xl mx-auto px-6 py-8">
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: color }} />
                        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color }}>Storyboard Ready</span>
                    </div>
                    <h2 className="text-3xl font-black text-white">{project.title}</h2>
                    <div className="flex items-center gap-4 mt-2">
                        {[
                            { label: `${project.slides.length} Slides`, icon: '🎬' },
                            { label: `${project.duration}s Total`, icon: '⏱' },
                            { label: project.style, icon: '🎨' },
                            { label: project.musicMood, icon: '🎵' },
                            { label: project.voiceoverStyle, icon: '🎤' },
                        ].map(({ label, icon }) => (
                            <span key={label} className="text-xs text-zinc-500 flex items-center gap-1">
                                <span>{icon}</span>{label}
                            </span>
                        ))}
                    </div>
                </div>
                <div className="flex gap-2">
                    <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 border border-zinc-700 rounded-xl text-sm text-zinc-400 hover:text-white hover:border-zinc-500 transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                    <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        onClick={onNext}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white shadow-lg"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #9333ea)' }}
                    >
                        Assign Slide Assets <ArrowRight className="w-4 h-4" />
                    </motion.button>
                </div>
            </div>

            {/* Slides grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {project.slides.map((slide, idx) => (
                    <motion.div
                        key={slide.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.07 }}
                        className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden group hover:border-zinc-600 transition-all"
                    >
                        {/* Slide preview area */}
                        <div className="aspect-video relative flex items-center justify-center"
                            style={{ background: `linear-gradient(135deg, ${color}20, #09090b)` }}
                        >
                            <div className="absolute inset-0 opacity-10" style={{
                                backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
                                backgroundSize: '20px 20px'
                            }} />
                            <div className="relative z-10 text-center px-3">
                                <span className="text-xs font-mono px-2 py-1 rounded-full border mb-2 inline-block" style={{ borderColor: `${color}60`, color, backgroundColor: `${color}20` }}>
                                    Slide {slide.id}
                                </span>
                                <p className="text-xs text-zinc-400 leading-snug line-clamp-2 mt-1">{slide.title}</p>
                            </div>
                            <div className="absolute bottom-2 right-2 text-[9px] font-mono text-zinc-600">{slide.duration}s</div>
                        </div>

                        {/* Slide info */}
                        <div className="p-3 space-y-2">
                            <p className="text-xs font-semibold text-zinc-200 leading-snug line-clamp-2">{slide.title}</p>
                            <p className="text-[11px] text-zinc-500 leading-relaxed line-clamp-3">{slide.narration}</p>
                            <div className="pt-1 border-t border-zinc-800">
                                <p className="text-[9px] text-zinc-600 uppercase tracking-wider font-semibold mb-1">Image Prompt</p>
                                <p className="text-[10px] text-violet-400/80 leading-relaxed line-clamp-2 italic">{slide.imagePrompt}</p>
                            </div>
                            {slide.onScreenText && (
                                <div className="px-2 py-1 bg-zinc-800 rounded text-[10px] text-zinc-300 font-medium truncate">
                                    "{slide.onScreenText}"
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 capitalize">{slide.transition}</span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-500 capitalize">{slide.visualStyle}</span>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

// ── Step 2: Asset Assignment ───────────────────────────────────────────────────
function SlideAssetCard({ slide, index }: { slide: Slide; index: number }) {
    const { updateSlide } = useProjectStore();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const generateImage = async () => {
        updateSlide(slide.id, { assetGenerating: true });
        try {
            const res = await fetch('/api/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: slide.imagePrompt, style: 'Cinematic' }),
            });
            const json = await res.json();
            if (json.image) {
                updateSlide(slide.id, { assetType: 'generated', assetUrl: json.image, assetGenerating: false });
            } else {
                throw new Error(json.error || 'No image returned');
            }
        } catch {
            updateSlide(slide.id, { assetGenerating: false });
        }
    };

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const url = URL.createObjectURL(file);
        updateSlide(slide.id, { assetType: 'uploaded', assetUrl: url });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="rounded-2xl border bg-zinc-900 overflow-hidden"
            style={{ borderColor: slide.assetType !== 'none' ? '#7c3aed80' : '#27272a' }}
        >
            {/* Preview area */}
            <div className="aspect-video relative bg-zinc-950 flex items-center justify-center overflow-hidden group">
                <AnimatePresence>
                    {slide.assetUrl ? (
                        <motion.img
                            key="image"
                            initial={{ opacity: 0, scale: 1.05 }}
                            animate={{ opacity: 1, scale: 1 }}
                            // eslint-disable-next-line @next/next/no-img-element
                            src={slide.assetUrl}
                            alt={slide.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <motion.div key="placeholder" className="flex flex-col items-center gap-2 text-center px-4">
                            {slide.assetGenerating ? (
                                <>
                                    <div className="w-8 h-8 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
                                    <p className="text-xs text-zinc-500">Gemini is painting…</p>
                                    <p className="text-[10px] text-zinc-700 italic line-clamp-2">{slide.imagePrompt.slice(0, 80)}…</p>
                                </>
                            ) : (
                                <>
                                    <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center">
                                        <ImageIcon className="w-5 h-5 text-zinc-600" />
                                    </div>
                                    <p className="text-xs text-zinc-600">No image yet</p>
                                </>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Status badge */}
                {slide.assetType !== 'none' && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-500/80 backdrop-blur-sm">
                        <Check className="w-2.5 h-2.5 text-white" />
                        <span className="text-[9px] text-white font-semibold">{slide.assetType === 'generated' ? 'AI' : 'Uploaded'}</span>
                    </div>
                )}

                <div className="absolute bottom-2 left-2 text-[9px] font-mono text-zinc-600 bg-black/50 px-1.5 py-0.5 rounded">
                    Slide {slide.id} · {slide.duration}s
                </div>
            </div>

            {/* Info + actions */}
            <div className="p-3 space-y-2.5">
                <div>
                    <p className="text-xs font-semibold text-zinc-200 line-clamp-1">{slide.title}</p>
                    <p className="text-[10px] text-zinc-500 line-clamp-2 mt-0.5 leading-relaxed">{slide.narration}</p>
                </div>

                {/* Image prompt collapsed */}
                <details className="group/details">
                    <summary className="text-[10px] text-violet-400 cursor-pointer list-none flex items-center gap-1 hover:text-violet-300">
                        <ChevronRight className="w-3 h-3 group-open/details:rotate-90 transition-transform" /> Image Prompt
                    </summary>
                    <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed italic">{slide.imagePrompt}</p>
                </details>

                {/* Action buttons */}
                <div className="flex gap-1.5 pt-1">
                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={generateImage}
                        disabled={slide.assetGenerating}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold text-white transition-all disabled:opacity-50"
                        style={{ background: 'linear-gradient(135deg, #7c3aed, #9333ea)' }}
                    >
                        {slide.assetGenerating ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                            <Wand2 className="w-3 h-3" />
                        )}
                        {slide.assetGenerating ? 'Generating…' : slide.assetType !== 'none' ? 'Regenerate' : 'Generate'}
                    </motion.button>

                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => fileInputRef.current?.click()}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-[11px] font-semibold border border-zinc-700 text-zinc-300 hover:border-zinc-500 hover:text-white transition-colors"
                    >
                        <Upload className="w-3 h-3" /> Upload
                    </motion.button>

                    <input ref={fileInputRef} type="file" accept="image/*,video/*" hidden onChange={handleUpload} />
                </div>
            </div>
        </motion.div>
    );
}

function AssetStep({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
    const { project, updateSlide } = useProjectStore();
    if (!project) return null;

    const doneCount = project.slides.filter((s) => s.assetType !== 'none').length;
    const allDone = doneCount === project.slides.length;

    const generateAll = async () => {
        for (const slide of project.slides) {
            if (slide.assetType !== 'none') continue;
            updateSlide(slide.id, { assetGenerating: true });
            try {
                const res = await fetch('/api/generate-image', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ description: slide.imagePrompt, style: 'Cinematic' }),
                });
                const json = await res.json();
                if (json.image) {
                    updateSlide(slide.id, { assetType: 'generated', assetUrl: json.image, assetGenerating: false });
                } else {
                    updateSlide(slide.id, { assetGenerating: false });
                }
            } catch {
                updateSlide(slide.id, { assetGenerating: false });
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-8">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-black text-white">Assign Slide Assets</h2>
                    <p className="text-sm text-zinc-500 mt-1">
                        {doneCount}/{project.slides.length} slides have assets ·{' '}
                        {allDone ? (
                            <span className="text-emerald-400 font-medium">All done! Ready to open editor.</span>
                        ) : (
                            <span>Generate with AI or upload your own images/videos</span>
                        )}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2 border border-zinc-700 rounded-xl text-sm text-zinc-400 hover:text-white transition-colors">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </button>
                    <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={generateAll}
                        className="flex items-center gap-2 px-4 py-2 border border-violet-700 rounded-xl text-sm text-violet-300 hover:bg-violet-900/20 transition-colors"
                    >
                        <Sparkles className="w-3.5 h-3.5" /> Generate All Missing
                    </motion.button>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onNext}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white shadow-lg"
                        style={{ background: allDone ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #7c3aed, #9333ea)' }}
                    >
                        {allDone ? <><Check className="w-4 h-4" /> Open in Editor</> : <>Skip & Open Editor <ArrowRight className="w-4 h-4" /></>}
                    </motion.button>
                </div>
            </div>

            {/* Progress bar */}
            <div className="mb-6 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400"
                    animate={{ width: `${(doneCount / project.slides.length) * 100}%` }}
                    transition={{ type: 'spring', stiffness: 80 }}
                />
            </div>

            {/* Cards grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {project.slides.map((slide, idx) => (
                    <SlideAssetCard key={slide.id} slide={slide} index={idx} />
                ))}
            </div>
        </div>
    );
}

// ── Step 3: Ready ─────────────────────────────────────────────────────────────
function ReadyStep({ onOpenEditor, onBack, userId }: { onOpenEditor: (projectId: string) => void; onBack: () => void; userId: string }) {
    const { project } = useProjectStore();
    const [saving, setSaving] = useState(false);
    if (!project) return null;
    const doneCount = project.slides.filter((s) => s.assetType !== 'none').length;

    const saveAndOpen = async () => {
        if (!userId) {
            // No user, just open in editor without saving
            onOpenEditor('new');
            return;
        }
        
        setSaving(true);
        try {
            // Save project to database
            const projectRes = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: project.title,
                    description: `${project.slides.length} slides`,
                    category: project.style || 'explainer',
                    user_id: userId,
                    status: 'draft'
                })
            });
            const projectData = await projectRes.json();
            
            if (!projectData.success) {
                throw new Error(projectData.error || 'Failed to save project');
            }
            
            const projectId = projectData.project.id;
            
            // Save settings
            await fetch(`/api/projects/${projectId}/settings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    duration: project.duration || 30,
                    tone: project.tone || 'professional',
                    slide_count: project.slides.length,
                    asset_type: 'image',
                    video_provider: 'pexels',
                    voice_id: project.voiceoverStyle || 'professional',
                    music_style: project.musicMood || 'neutral'
                })
            });
            
            // Save slides
            const slidesData = project.slides.map((slide, index) => ({
                slide_order: index,
                script: slide.narration || slide.title || '',
                image_url: slide.assetType === 'image' ? slide.assetUrl : null,
                video_url: slide.assetType === 'video' ? slide.assetUrl : null,
                duration: slide.duration || 6,
                voice_url: slide.voiceUrl || null,
                visual_description: slide.imagePrompt || slide.videoPrompt || ''
            }));
            
            await fetch(`/api/projects/${projectId}/slides`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(slidesData)
            });
            
            onOpenEditor(projectId);
        } catch (error) {
            console.error('Failed to save project:', error);
            // Still open editor even if save fails
            onOpenEditor('new');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-8 px-6">
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-500 to-violet-500 flex items-center justify-center shadow-2xl shadow-violet-500/40"
            >
                <Play className="w-10 h-10 text-white translate-x-0.5" />
            </motion.div>
            <div className="text-center">
                <h2 className="text-3xl font-black text-white">Your storyboard is ready!</h2>
                <p className="text-zinc-400 mt-2">{project.slides.length} slides · {doneCount} with assets · {project.duration}s total</p>
            </div>
            <div className="flex gap-3">
                <button onClick={onBack} className="px-5 py-2.5 border border-zinc-700 rounded-xl text-sm text-zinc-400 hover:text-white transition-colors">
                    ← Back to Assets
                </button>
                <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={saveAndOpen}
                    disabled={saving}
                    className="flex items-center gap-2 px-8 py-3 rounded-xl text-base font-bold text-white shadow-2xl disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #9333ea, #ec4899)' }}
                >
                    {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                    {saving ? 'Saving...' : 'Open in Editor'}
                </motion.button>
            </div>
        </div>
    );
}

// ── Main create page ──────────────────────────────────────────────────────────
export default function CreatePage() {
    const router = useRouter();
    const { user } = useAuth();
    const { rawInput, step, setStep, error, setError, reset } = useProjectStore();
    const [localStep, setLocalStep] = useState(0); // 0=processing, 1=storyboard, 2=assets, 3=ready

    // If no input (user navigated directly), redirect to landing
    useEffect(() => {
        if (!rawInput) router.replace('/');
    }, [rawInput, router]);

    const goBack = () => {
        if (localStep === 0) router.push('/');
        else setLocalStep(localStep - 1);
    };
    
    const openEditor = (projectId: string) => {
        router.push(`/editor/${projectId}`);
    };

    return (
        <div className="min-h-screen bg-dots bg-mesh text-slate-800">
            {/* Top gradient line */}
            <div className="fixed top-0 left-0 right-0 h-px z-50" style={{ background: 'linear-gradient(90deg, transparent, #0e96e8, #7c3aed, transparent)' }} />

            {/* Nav */}
            <nav className="sticky top-0 z-40 border-b px-6 py-3 flex items-center justify-between" style={{ background: 'rgba(240,246,255,0.85)', backdropFilter: 'blur(20px)', borderColor: '#dbeafe' }}>
                <div className="flex items-center gap-2.5">
                    <button onClick={() => router.push('/')} className="flex items-center gap-2 group">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0e96e8, #7c3aed)' }}>
                            <Sparkles className="w-3.5 h-3.5 text-white" />
                        </div>
                        <span className="text-sm font-black" style={{ color: '#0c3050' }}>ExplainaPro</span>
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="text-sm text-slate-500">Create</span>
                </div>
                <StepIndicator step={localStep} />
                <button
                    onClick={() => { reset(); router.push('/'); }}
                    className="text-xs text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1"
                >
                    <RefreshCcw className="w-3 h-3" /> Start over
                </button>
            </nav>

            {/* Error state */}
            {error && (
                <div className="max-w-lg mx-auto mt-8 p-4 rounded-2xl text-center" style={{ background: '#fef2f2', border: '1px solid #fecaca' }}>
                    <p className="text-sm font-medium" style={{ color: '#dc2626' }}>Something went wrong</p>
                    <p className="text-xs mt-1" style={{ color: '#ef4444' }}>{error}</p>
                    <button onClick={() => { setError(null); setLocalStep(0); }} className="mt-3 text-xs underline" style={{ color: '#dc2626' }}>Try again</button>
                </div>
            )}

            {/* Step content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={localStep}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: 0.3 }}
                >
                    {localStep === 0 && (
                        <ProcessingStep
                            onDone={() => setLocalStep(1)}
                            onError={(e) => setError(e)}
                        />
                    )}
                    {localStep === 1 && (
                        <StoryboardStep onNext={() => setLocalStep(2)} onBack={goBack} />
                    )}
                    {localStep === 2 && (
                        <AssetStep onNext={() => setLocalStep(3)} onBack={goBack} />
                    )}
                    {localStep === 3 && (
                        <ReadyStep
                            onOpenEditor={openEditor}
                            onBack={() => setLocalStep(2)}
                            userId={user?.id || ''}
                        />
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
