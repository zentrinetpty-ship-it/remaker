'use client';

import { useRef, useState, useCallback, useMemo } from 'react';
import { motion, PanInfo } from 'framer-motion';
import { useEditorStore } from '@/store/useEditorStore';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import { useProjectStore } from '@/store/useProjectStore';
import { Scissors, Film, Music, AlignLeft, Plus } from 'lucide-react';

const FALLBACK_DURATION = 32;
const PX_PER_SEC = 40;

interface TimelineBlock {
    id: string;
    label: string;
    start: number;
    duration: number;
    color: string;
}

const FALLBACK_VIDEO_BLOCKS: TimelineBlock[] = [
    { id: 'v1', label: 'Scene 1 – Intro', start: 0, duration: 8, color: '#7c3aed' },
    { id: 'v2', label: 'Scene 2 – Demo', start: 8, duration: 8, color: '#9333ea' },
    { id: 'v3', label: 'Scene 3 – CTA', start: 16, duration: 8, color: '#7c3aed' },
    { id: 'v4', label: 'Scene 4 – Outro', start: 24, duration: 8, color: '#6d28d9' },
];

const FALLBACK_SUBTITLE_BLOCKS: TimelineBlock[] = [
    { id: 's1', label: 'Welcome to...', start: 0, duration: 7.5, color: '#d97706' },
    { id: 's2', label: 'With our powerful...', start: 8, duration: 7.5, color: '#d97706' },
    { id: 's3', label: 'Simply drag...', start: 16, duration: 7.5, color: '#d97706' },
];

const SLIDE_COLORS = ['#7c3aed', '#9333ea', '#6d28d9', '#7c3aed', '#8b5cf6', '#a78bfa', '#c084fc'];

const AUDIO_BLOCKS: TimelineBlock[] = [
    { id: 'a1', label: 'Voice Narration', start: 0, duration: 32, color: '#059669' },
    { id: 'bgm', label: 'Background Music', start: 0, duration: 32, color: '#0284c7' },
];

export default function BottomPanel() {
    const { playheadPosition, setPlayheadPosition } = useEditorStore();
    const { primaryColor } = useBrandKitStore();
    const { project } = useProjectStore();

    const { videoBlocks: initVideoBlocks, subtitleBlocks, totalDuration } = useMemo(() => {
        if (!project?.slides?.length) {
            return { videoBlocks: FALLBACK_VIDEO_BLOCKS, subtitleBlocks: FALLBACK_SUBTITLE_BLOCKS, totalDuration: FALLBACK_DURATION };
        }
        let cursor = 0;
        const vBlocks: TimelineBlock[] = [];
        const sBlocks: TimelineBlock[] = [];
        project.slides.forEach((slide, i) => {
            const dur = slide.duration || 6;
            vBlocks.push({ id: `v${slide.id}`, label: `${i + 1}. ${slide.title}`, start: cursor, duration: dur, color: SLIDE_COLORS[i % SLIDE_COLORS.length] });
            sBlocks.push({ id: `s${slide.id}`, label: slide.narration.slice(0, 30) + '…', start: cursor, duration: dur, color: '#d97706' });
            cursor += dur;
        });
        return { videoBlocks: vBlocks, subtitleBlocks: sBlocks, totalDuration: cursor };
    }, [project]);

    const TIMELINE_W = totalDuration * PX_PER_SEC;
    const audioBlocks: TimelineBlock[] = [
        { ...AUDIO_BLOCKS[0], duration: totalDuration },
        { ...AUDIO_BLOCKS[1], duration: totalDuration },
    ];

    const [videoBlocks, setVideoBlocks] = useState<TimelineBlock[]>(initVideoBlocks);
    const [contextMenu, setContextMenu] = useState<{ x: number; y: number; blockId: string } | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const ticks = Array.from({ length: Math.ceil(totalDuration) + 1 }, (_, i) => i);

    const handlePlayheadDrag = useCallback((_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const newPos = Math.max(0, Math.min(totalDuration, playheadPosition + info.delta.x / PX_PER_SEC));
        setPlayheadPosition(newPos);
    }, [playheadPosition, setPlayheadPosition, totalDuration]);

    const handleContextMenu = (e: React.MouseEvent, blockId: string) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY, blockId });
    };

    const splitBlock = (blockId: string) => {
        const block = videoBlocks.find((b) => b.id === blockId);
        if (!block) return;
        const splitAt = playheadPosition - block.start;
        if (splitAt <= 0 || splitAt >= block.duration) return;
        const first: TimelineBlock = { ...block, duration: splitAt };
        const second: TimelineBlock = { ...block, id: `${block.id}_split_${Date.now()}`, label: `${block.label} (B)`, start: block.start + splitAt, duration: block.duration - splitAt };
        setVideoBlocks((prev) => prev.map((b) => b.id === blockId ? first : b).concat(second).sort((a, b) => a.start - b.start));
        setContextMenu(null);
    };

    return (
        <div
            className="h-44 flex flex-col flex-shrink-0 relative border shadow-sm rounded-xl overflow-hidden bg-white border-slate-200"
            onClick={() => setContextMenu(null)}
        >
            {/* Panel Header */}
            <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-200 flex-shrink-0 bg-slate-50/50">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Timeline</span>
                <button className="flex items-center gap-1 text-[10px] font-medium transition-colors text-slate-500 hover:text-slate-800">
                    <Plus className="w-3 h-3" /> Add Track
                </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Track Labels */}
                <div className="w-[120px] flex-shrink-0 border-r border-slate-200 flex flex-col bg-slate-50/50">
                    {[
                        { icon: Film, label: 'Video', color: '#7c3aed' },
                        { icon: Music, label: 'Audio', color: '#059669' },
                        { icon: AlignLeft, label: 'Subtitles', color: '#d97706' },
                    ].map(({ icon: Icon, label, color }) => (
                        <div key={label} className="flex items-center gap-2 px-2.5 border-b border-slate-200 flex-1 hover:bg-slate-100 transition-colors cursor-pointer">
                            <Icon className="w-3 h-3 flex-shrink-0" style={{ color }} />
                            <span className="text-[10px] text-slate-600 font-medium">{label}</span>
                        </div>
                    ))}
                </div>

                {/* Scrollable tracks */}
                <div ref={scrollRef} className="flex-1 overflow-x-auto overflow-y-hidden scrollbar-thin relative">
                    <div style={{ width: TIMELINE_W, minWidth: '100%' }} className="relative">
                        {/* Ruler */}
                        <div className="h-5 border-b border-slate-200 flex items-end relative flex-shrink-0 bg-slate-50/50">
                            {ticks.map((t) => (
                                <div key={t} className="absolute bottom-0 flex flex-col items-center" style={{ left: t * PX_PER_SEC }}>
                                    <span className="text-[9px] mb-[1px] text-slate-400 font-medium">{t}s</span>
                                    <div className="w-px h-1.5 bg-slate-300" />
                                </div>
                            ))}
                        </div>

                        {/* Video Track */}
                        <div className="flex-1 flex flex-col min-h-0">
                            <div className="flex-1 border-b border-slate-200 relative bg-transparent min-h-[2.5rem]">
                                {videoBlocks.map((block) => (
                                    <motion.div
                                        key={block.id}
                                        drag="x"
                                        dragMomentum={false}
                                        dragConstraints={{ left: -(block.start * PX_PER_SEC), right: (totalDuration - block.start - block.duration) * PX_PER_SEC }}
                                        onContextMenu={(e) => handleContextMenu(e, block.id)}
                                        className="absolute top-1.5 bottom-1.5 rounded-lg border cursor-grab active:cursor-grabbing overflow-hidden flex items-center px-2 select-none"
                                        style={{
                                            left: block.start * PX_PER_SEC + 1,
                                            width: block.duration * PX_PER_SEC - 2,
                                            backgroundColor: `${block.color}20`,
                                            borderColor: `${block.color}50`,
                                        }}
                                        whileDrag={{ scale: 1.02, zIndex: 10, opacity: 0.9 }}
                                    >
                                        <span className="text-[10px] font-semibold truncate" style={{ color: block.color }}>{block.label}</span>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Audio Track */}
                            <div className="flex-1 border-b border-slate-200 relative bg-transparent min-h-[2.5rem]">
                                {audioBlocks.map((block) => (
                                    <div
                                        key={block.id}
                                        className="absolute top-1.5 bottom-1.5 rounded-lg border overflow-hidden flex items-center px-2"
                                        style={{
                                            left: block.start * PX_PER_SEC + 1,
                                            width: block.duration * PX_PER_SEC - 2,
                                            backgroundColor: `${block.color}12`,
                                            borderColor: `${block.color}35`,
                                        }}
                                    >
                                        <div className="flex items-center gap-px flex-1 overflow-hidden h-6">
                                            {Array.from({ length: Math.floor(block.duration * 6) }, (_, i) => (
                                                <div key={i} className="w-0.5 rounded-full flex-shrink-0"
                                                    style={{ height: `${20 + Math.sin(i * 1.3) * 60}%`, backgroundColor: `${block.color}60` }} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Subtitle Track */}
                            <div className="flex-1 relative bg-transparent border-b border-transparent min-h-[2.5rem]">
                                {subtitleBlocks.map((block) => (
                                    <div
                                        key={block.id}
                                        className="absolute top-1.5 bottom-1.5 rounded-lg border overflow-hidden flex items-center px-2"
                                        style={{
                                            left: block.start * PX_PER_SEC + 1,
                                            width: block.duration * PX_PER_SEC - 2,
                                            backgroundColor: `${block.color}12`,
                                            borderColor: `${block.color}35`,
                                        }}
                                    >
                                        <span className="text-[10px] truncate" style={{ color: block.color + 'cc' }}>{block.label}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Playhead */}
                            <motion.div
                                drag="x"
                                dragMomentum={false}
                                dragConstraints={{ left: 0, right: TIMELINE_W - 2 }}
                                onDrag={handlePlayheadDrag}
                                className="absolute top-0 bottom-0 z-30 cursor-ew-resize"
                                style={{ left: playheadPosition * PX_PER_SEC - 1 }}
                            >
                                <div className="w-0.5 h-full relative" style={{ backgroundColor: primaryColor }}>
                                    <div className="absolute top-[2px] -left-1.5 w-3.5 h-3.5 rounded-full border border-white shadow-md z-10"
                                        style={{ backgroundColor: primaryColor }} />
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Context Menu */}
            {contextMenu && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="fixed z-50 rounded-lg shadow-xl overflow-hidden border border-slate-200 bg-white"
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                >
                    <button
                        onClick={() => splitBlock(contextMenu.blockId)}
                        className="flex items-center gap-2 px-4 py-2 text-xs font-medium w-full text-left transition-colors hover:bg-slate-50 text-slate-700"
                    >
                        <Scissors className="w-3.5 h-3.5" style={{ color: primaryColor }} /> Split Clip at Playhead
                    </button>
                    <button
                        onClick={() => setContextMenu(null)}
                        className="flex items-center gap-2 px-4 py-2 text-xs w-full text-left transition-colors hover:bg-slate-50 text-slate-500"
                    >
                        Cancel
                    </button>
                </motion.div>
            )}
        </div>
    );
}
