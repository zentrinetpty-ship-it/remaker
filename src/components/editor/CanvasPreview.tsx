'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEditorStore } from '@/store/useEditorStore';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import { useProjectStore } from '@/store/useProjectStore';
import { CAPTION_STYLES, useCaptionStore, CaptionMode } from '@/components/editor/LeftSidebar';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { Player, PlayerRef } from '@remotion/player';
import { MainVideo } from '@/remotion/MainVideo';

const DURATION = 32;

const SUBTITLE_WORDS = [
    { word: 'Welcome', start: 0, end: 1.5 },
    { word: 'to', start: 1.5, end: 2.0 },
    { word: 'the', start: 2.0, end: 2.5 },
    { word: 'ExplainaPro', start: 2.5, end: 4.0 },
    { word: 'experience!', start: 4.0, end: 6.0 },
];

const OVERLAYS = [
    { id: 1, text: '💡 Core Concept', x: 15, y: 25 },
    { id: 2, text: '📈 Key Metric: 85%', x: 65, y: 35 },
    { id: 3, text: '✨ Pro Tip', x: 20, y: 80 },
];

function isVideoUrl(url: string | null): boolean {
    if (!url) return false;
    return /\.(mp4|webm|mov|ogg)$/i.test(url) || url.startsWith('data:video/');
}

export default function CanvasPreview() {
    const { playheadPosition, isPlaying, setIsPlaying, setPlayheadPosition } = useEditorStore();
    const { primaryColor, selectedFont } = useBrandKitStore();
    const { project } = useProjectStore();
    const { activeCaptionStyleId, captionMode } = useCaptionStore();
    const captionStyle = CAPTION_STYLES.find(s => s.id === activeCaptionStyleId) ?? CAPTION_STYLES[0];
    const cs = captionStyle.preview;
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const playerRef = useRef<PlayerRef>(null);
    const audioRefs = useRef<{ [id: string]: HTMLAudioElement | null }>({});
    const [overlayPositions, setOverlayPositions] = useState(OVERLAYS);

    const { activeSlide, totalDuration, onScreenText } = useMemo(() => {
        if (!project?.slides?.length) {
            return { activeSlide: null, totalDuration: DURATION, onScreenText: '' };
        }
        let cursor = 0;
        let found = null;
        for (const slide of project.slides) {
            const dur = slide.duration || 6;
            if (playheadPosition >= cursor && playheadPosition < cursor + dur) {
                found = slide;
                break;
            }
            cursor += dur;
        }
        if (!found) found = project.slides[project.slides.length - 1];
        const total = project.slides.reduce((s, sl) => s + (sl.duration || 6), 0);
        return { activeSlide: found, totalDuration: total, onScreenText: found?.onScreenText ?? '' };
    }, [project, playheadPosition]);

    useEffect(() => {
        let frameId: number;
        const tick = () => {
            if (!useEditorStore.getState().isPlaying || !playerRef.current) return;
            const currentFrame = playerRef.current.getCurrentFrame();
            const currentPos = currentFrame / 30;
            useEditorStore.getState().setPlayheadPosition(Math.min(currentPos, totalDuration));
            frameId = requestAnimationFrame(tick);
        };
        if (isPlaying) {
            playerRef.current?.play();
            frameId = requestAnimationFrame(tick);
        } else {
            playerRef.current?.pause();
        }
        return () => cancelAnimationFrame(frameId);
    }, [isPlaying, totalDuration]);

    useEffect(() => {
        if (playheadPosition >= totalDuration) setIsPlaying(false);
    }, [playheadPosition, setIsPlaying, totalDuration]);

    useEffect(() => {
        if (!project?.slides) return;
        let cursor = 0;
        project.slides.forEach(slide => {
            const audioEl = audioRefs.current[slide.id];
            const slideStart = cursor;
            const slideEnd = cursor + (slide.duration || 6);
            cursor = slideEnd;
            if (!audioEl || !slide.voiceUrl) return;
            const isActive = playheadPosition >= slideStart && playheadPosition < slideEnd;
            const offsetWithinSlide = playheadPosition - slideStart;
            if (isActive) {
                if (isPlaying) {
                    const duration = audioEl.duration || 0;
                    const isFinished = (duration > 0 && offsetWithinSlide >= duration) || audioEl.ended;
                    if (!isFinished) {
                        if (Math.abs(audioEl.currentTime - offsetWithinSlide) > 0.5) {
                            audioEl.currentTime = Math.max(0, offsetWithinSlide);
                        }
                        if (audioEl.paused) {
                            const playPromise = audioEl.play();
                            if (playPromise !== undefined) {
                                playPromise.catch(e => console.error('Audio play error:', e));
                            }
                        }
                    } else {
                        if (!audioEl.paused) audioEl.pause();
                    }
                } else {
                    if (!audioEl.paused) audioEl.pause();
                    const duration = audioEl.duration || 0;
                    if (duration === 0 || offsetWithinSlide < duration) {
                        if (Math.abs(audioEl.currentTime - offsetWithinSlide) > 0.1) {
                            audioEl.currentTime = Math.max(0, offsetWithinSlide);
                        }
                    }
                }
            } else {
                if (!audioEl.paused) audioEl.pause();
                if (playheadPosition < slideStart && audioEl.currentTime !== 0) {
                    audioEl.currentTime = 0;
                }
            }
        });
    }, [playheadPosition, isPlaying, project?.slides]);

    const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    const { captionText, captionKey } = useMemo(() => {
        const narration = activeSlide?.narration ?? '';
        const slideDur = activeSlide?.duration ?? 6;
        let slideStart = 0;
        if (project?.slides && activeSlide) {
            for (const sl of project.slides) {
                if (sl.id === activeSlide.id) break;
                slideStart += sl.duration || 6;
            }
        }
        const offsetWithinSlide = Math.max(0, playheadPosition - slideStart);
        if (!narration) {
            const fallbackWords = SUBTITLE_WORDS.filter(w => w.start <= playheadPosition && w.end > playheadPosition);
            return { captionText: fallbackWords.map(w => w.word).join(' '), captionKey: `fb-${Math.floor(playheadPosition)}` };
        }
        const words = narration.trim().split(/\s+/).filter(Boolean);
        if (captionMode === 'always') return { captionText: narration, captionKey: `always-${activeSlide?.id}` };
        if (captionMode === 'sentence') return { captionText: narration, captionKey: `sent-${activeSlide?.id}` };
        if (captionMode === 'lines') {
            const WORDS_PER_LINE = 6;
            const chunks: string[] = [];
            for (let i = 0; i < words.length; i += WORDS_PER_LINE) {
                chunks.push(words.slice(i, i + WORDS_PER_LINE).join(' '));
            }
            if (!chunks.length) return { captionText: '', captionKey: 'empty' };
            const chunkDur = slideDur / chunks.length;
            const chunkIdx = Math.min(Math.floor(offsetWithinSlide / chunkDur), chunks.length - 1);
            return { captionText: chunks[chunkIdx] ?? '', captionKey: `line-${activeSlide?.id}-${chunkIdx}` };
        }
        if (captionMode === 'words') {
            const WORDS_PER_SEC = 3;
            const wordIdx = Math.min(Math.floor(offsetWithinSlide * WORDS_PER_SEC), words.length - 1);
            return { captionText: words[wordIdx] ?? '', captionKey: `word-${activeSlide?.id}-${wordIdx}` };
        }
        return { captionText: narration, captionKey: `default-${activeSlide?.id}` };
    }, [activeSlide, playheadPosition, captionMode, project]);

    const showCaption = captionText.trim().length > 0;

    return (
        <div className="flex flex-col h-full" style={{ background: '#07090e' }}>
            {project?.slides?.map(s => (
                s.voiceUrl && <audio key={s.id} ref={el => { audioRefs.current[s.id] = el }} src={s.voiceUrl} preload="auto" />
            ))}

            {/* Canvas Area */}
            <div className="flex-1 flex items-center justify-center p-6 relative overflow-hidden">
                {/* Background */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-0 opacity-[0.04]"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(100,130,200,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(100,130,200,0.3) 1px, transparent 1px)',
                            backgroundSize: '32px 32px',
                        }}
                    />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-64 rounded-full opacity-10 blur-3xl"
                        style={{ backgroundColor: primaryColor }} />
                </div>

                {/* 16:9 Video Canvas */}
                <div className="relative w-full max-w-2xl aspect-video rounded-2xl overflow-hidden shadow-2xl group"
                    style={{ border: '1px solid rgba(255,255,255,0.08)', boxShadow: `0 32px 64px -16px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.04)` }}>
                    <Player
                        ref={playerRef}
                        component={MainVideo}
                        inputProps={{
                            slides: project?.slides || [],
                            primaryColor,
                            selectedFont,
                            captionMode,
                            captionStyleId: activeCaptionStyleId,
                        }}
                        durationInFrames={Math.max(150, Math.floor(totalDuration * 30))}
                        fps={30}
                        compositionWidth={1280}
                        compositionHeight={720}
                        style={{ width: '100%', height: '100%' }}
                        controls={false}
                    />

                    {/* LIVE badge */}
                    <AnimatePresence>
                        {isPlaying && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute top-3 right-3 flex items-center gap-1.5 bg-black/60 backdrop-blur-sm rounded-full px-2 py-1"
                            >
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                <span className="text-[10px] text-white font-medium">LIVE</span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Playback Controls */}
            <div className="flex-shrink-0 h-14 border-t flex items-center px-6 gap-4"
                style={{ background: '#1a1d27', borderColor: '#252836' }}>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setPlayheadPosition(0)}
                        className="p-1 transition-colors hover:text-white"
                        style={{ color: '#5a6178' }}
                    >
                        <SkipBack className="w-4 h-4" />
                    </button>
                    <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setIsPlaying(!isPlaying)}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white shadow-lg"
                        style={{ backgroundColor: primaryColor, boxShadow: `0 4px 16px ${primaryColor}50` }}
                    >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-0.5" />}
                    </motion.button>
                    <button
                        onClick={() => setPlayheadPosition(Math.min(playheadPosition + 5, DURATION))}
                        className="p-1 transition-colors hover:text-white"
                        style={{ color: '#5a6178' }}
                    >
                        <SkipForward className="w-4 h-4" />
                    </button>
                </div>

                {/* Progress Bar */}
                <div className="flex-1 relative h-1.5 rounded-full cursor-pointer group"
                    style={{ background: '#252836' }}
                    onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const ratio = (e.clientX - rect.left) / rect.width;
                        const newPos = ratio * totalDuration;
                        setPlayheadPosition(newPos);
                        playerRef.current?.seekTo(Math.floor(newPos * 30));
                    }}
                >
                    <motion.div
                        className="absolute left-0 top-0 h-full rounded-full"
                        style={{ width: `${(playheadPosition / totalDuration) * 100}%`, backgroundColor: primaryColor }}
                    />
                    <div
                        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ left: `${(playheadPosition / totalDuration) * 100}%`, marginLeft: '-6px', backgroundColor: primaryColor, borderColor: '#1a1d27' }}
                    />
                </div>

                {/* Timecode */}
                <div className="font-mono text-xs font-semibold" style={{ color: '#5a6178' }}>
                    {formatTime(playheadPosition)} / {formatTime(totalDuration)}
                </div>
                <Volume2 className="w-4 h-4" style={{ color: '#363a50' }} />
            </div>
        </div>
    );
}
