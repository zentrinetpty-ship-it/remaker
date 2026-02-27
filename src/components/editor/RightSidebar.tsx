'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import { Sliders, Smile, Music2, ChevronDown } from 'lucide-react';

const TRANSITIONS = ['Crossfade', 'Ken Burns', 'Slide In', 'Zoom Out', 'Dissolve'];
const EMOTIONS = ['Inspiring', 'Calm', 'Energetic', 'Professional', 'Playful', 'Mysterious'];

function SliderInput({ label, value, color }: { label: string; value: number; color: string }) {
    const [val, setVal] = useState(value);
    return (
        <div className="space-y-1.5">
            <div className="flex justify-between text-[10px]">
                <span className="font-medium text-slate-400">{label}</span>
                <span className="font-mono font-semibold text-slate-500">{val}%</span>
            </div>
            <div className="relative h-1.5 rounded-full cursor-pointer bg-white/10"
                onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setVal(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                }}
            >
                <div className="absolute left-0 top-0 h-full rounded-full transition-all" style={{ width: `${val}%`, backgroundColor: color }} />
            </div>
        </div>
    );
}

function AudioBar({ height, color }: { height: number; color: string }) {
    return (
        <motion.div
            animate={{ height: `${height}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="w-1.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: color }}
        />
    );
}

export default function RightSidebar() {
    const { primaryColor } = useBrandKitStore();
    const [selectedTransition, setSelectedTransition] = useState('Crossfade');
    const [selectedEmotion, setSelectedEmotion] = useState('Professional');
    const [activeSection, setActiveSection] = useState<string | null>('transitions');

    const voiceBars = [65, 80, 45, 90, 70, 55, 85, 60, 75, 40, 88, 72];
    const bgmBars = [30, 40, 25, 35, 45, 20, 38, 28, 42, 30, 25, 35];

    const toggle = (section: string) => setActiveSection(activeSection === section ? null : section);

    return (
        <div className="flex flex-col h-full w-60 flex-shrink-0 overflow-y-auto scrollbar-thin border-l border-white/5 bg-[#18181B] shadow-sm">

            {/* Transitions */}
            <div className="border-b border-white/5 bg-white/[0.02]">
                <button
                    onClick={() => toggle('transitions')}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-white/5 text-slate-200"
                >
                    <div className="flex items-center gap-2">
                        <Sliders className="w-3.5 h-3.5" style={{ color: primaryColor }} /> Transitions
                    </div>
                    <ChevronDown className="w-3 h-3 transition-transform text-slate-400" style={{ transform: activeSection === 'transitions' ? 'rotate(180deg)' : 'none' }} />
                </button>
                {activeSection === 'transitions' && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-3 pb-3 space-y-2 overflow-hidden"
                    >
                        <div className="flex flex-wrap gap-1.5">
                            {TRANSITIONS.map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setSelectedTransition(t)}
                                    className="px-2 py-1 rounded-lg text-[11px] border transition-colors font-medium"
                                    style={selectedTransition === t ? {
                                        backgroundColor: `${primaryColor}20`,
                                        borderColor: `${primaryColor}60`,
                                        color: primaryColor,
                                    } : {
                                        backgroundColor: 'rgba(255,255,255,0.05)',
                                        borderColor: 'rgba(255,255,255,0.1)',
                                        color: '#94a3b8',
                                    }}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                        <div className="space-y-2 pt-1">
                            <SliderInput label="Duration" value={40} color={primaryColor} />
                            <SliderInput label="Intensity" value={65} color={primaryColor} />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Emotion Tags */}
            <div className="border-b border-white/5 bg-white/[0.02]">
                <button
                    onClick={() => toggle('emotions')}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-white/5 text-slate-200"
                >
                    <div className="flex items-center gap-2">
                        <Smile className="w-3.5 h-3.5 text-pink-500" /> Emotion Tags
                    </div>
                    <ChevronDown className="w-3 h-3 transition-transform text-slate-400" style={{ transform: activeSection === 'emotions' ? 'rotate(180deg)' : 'none' }} />
                </button>
                {activeSection === 'emotions' && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="px-3 pb-3 space-y-2 overflow-hidden"
                    >
                        <p className="text-[10px] text-slate-500">Tag this segment&apos;s tone:</p>
                        <div className="flex flex-wrap gap-1.5">
                            {EMOTIONS.map((e) => (
                                <button
                                    key={e}
                                    onClick={() => setSelectedEmotion(e)}
                                    className="px-2 py-1 rounded-full text-[11px] border transition-colors font-medium"
                                    style={selectedEmotion === e
                                        ? { background: 'rgba(244,63,94,0.15)', borderColor: 'rgba(244,63,94,0.4)', color: '#fb7185' }
                                        : { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8' }
                                    }
                                >
                                    {e}
                                </button>
                            ))}
                        </div>
                        <div className="p-2 rounded-xl border bg-white/5 border-white/10">
                            <p className="text-[10px] text-slate-400">Active: <span className="text-pink-400 font-semibold">{selectedEmotion}</span></p>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Audio Mixer */}
            <div className="bg-white/[0.02]">
                <button
                    onClick={() => toggle('audio')}
                    className="w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold transition-colors hover:bg-white/5 text-slate-200"
                >
                    <div className="flex items-center gap-2">
                        <Music2 className="w-3.5 h-3.5 text-emerald-500" /> Audio Mixer
                    </div>
                    <ChevronDown className="w-3 h-3 transition-transform text-slate-400" style={{ transform: activeSection === 'audio' ? 'rotate(180deg)' : 'none' }} />
                </button>
                {activeSection === 'audio' && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="px-3 pb-3 space-y-3 overflow-hidden"
                    >
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-[10px] font-medium text-slate-400">Voice</span>
                                <span className="text-[10px] font-mono font-semibold text-emerald-500">-3.2 dB</span>
                            </div>
                            <div className="flex items-end gap-0.5 h-10 rounded-xl p-1.5 bg-black/40">
                                {voiceBars.map((h, i) => <AudioBar key={i} height={h} color="#10b981" />)}
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between mb-1">
                                <span className="text-[10px] font-medium text-slate-400">BGM</span>
                                <span className="text-[10px] font-mono font-semibold text-blue-500">-18.5 dB</span>
                            </div>
                            <div className="flex items-end gap-0.5 h-10 rounded-xl p-1.5 bg-black/40">
                                {bgmBars.map((h, i) => <AudioBar key={i} height={h} color="#3b82f6" />)}
                            </div>
                        </div>
                        <div className="space-y-2">
                            <SliderInput label="Side-chain Compression" value={72} color="#8b5cf6" />
                            <SliderInput label="BGM Ducking" value={85} color="#8b5cf6" />
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
}
