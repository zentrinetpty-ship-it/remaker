'use client';

import { useState } from 'react';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import { useProjectStore } from '@/store/useProjectStore';
import { Download, ChevronDown, Type, Sparkles, Home, X, Loader2, Video, CheckCircle2, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const FONTS = ['Inter', 'Outfit', 'Roboto', 'Poppins', 'Montserrat'];

export default function TopNavigation() {
    const { primaryColor, setPrimaryColor, selectedFont, setSelectedFont } = useBrandKitStore();
    const project = useProjectStore(s => s.project);
    const [title, setTitle] = useState('Untitled Project');
    const [fontOpen, setFontOpen] = useState(false);
    const [exportModalOpen, setExportModalOpen] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [exportStage, setExportStage] = useState<'idle' | 'rendering' | 'done'>('idle');
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleExport = async () => {
        setExportModalOpen(true);
        setExportStage('rendering');
        setExportProgress(0);
        setDownloadUrl(null);

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 8;
            setExportProgress(Math.min(progress, 90));
        }, 800);

        try {
            const res = await fetch('/api/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ projectTitle: title, project })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            clearInterval(interval);
            setExportProgress(100);
            setDownloadUrl(data.downloadUrl);
            setExportStage('done');
        } catch (e) {
            console.error(e);
            clearInterval(interval);
            alert('Error rendering video.');
            setExportModalOpen(false);
        }
    };

    return (
        <header className="h-12 flex items-center justify-between px-4 z-50 flex-shrink-0 border-b"
            style={{ background: '#0f1117', borderColor: '#1e2235' }}>

            {/* Left: Logo + breadcrumb + title */}
            <div className="flex items-center gap-3 min-w-0">
                <Link href="/" className="flex items-center gap-1.5 group flex-shrink-0">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}>
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-slate-300 tracking-wide group-hover:text-white transition-colors">
                        ExplainaPro
                    </span>
                </Link>

                <div className="w-px h-4 bg-white/10" />

                <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                    <Home className="w-3 h-3" />
                    <span className="text-white/20">/</span>
                    <span className="text-slate-400 truncate max-w-[10px] sm:max-w-none">Editor</span>
                    <span className="text-white/20">/</span>
                </div>

                <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="bg-transparent text-sm text-slate-300 font-medium focus:outline-none focus:text-white border-b border-transparent focus:border-white/20 transition-colors min-w-0 w-44 placeholder:text-slate-600"
                    placeholder="Untitled Project"
                />

                {/* Slide count badge */}
                {project?.slides?.length ? (
                    <span className="hidden sm:inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full"
                        style={{ background: `${primaryColor}20`, color: primaryColor }}>
                        {project.slides.length} slides
                    </span>
                ) : null}
            </div>

            {/* Center: Brand Kit */}
            <div className="flex items-center gap-4">
                {/* Color swatch */}
                <div className="hidden sm:flex items-center gap-2">
                    <span className="text-[11px] text-slate-500 font-medium">Brand</span>
                    <label className="relative cursor-pointer">
                        <div
                            className="w-5 h-5 rounded-full border-2 shadow-lg transition-all ring-1 ring-white/10 hover:ring-white/20"
                            style={{ backgroundColor: primaryColor, borderColor: 'rgba(255,255,255,0.15)' }}
                        />
                        <input
                            type="color"
                            value={primaryColor}
                            onChange={e => setPrimaryColor(e.target.value)}
                            className="absolute inset-0 opacity-0 cursor-pointer w-0 h-0"
                        />
                    </label>
                </div>

                {/* Font selector */}
                <div className="relative hidden sm:block">
                    <button
                        onClick={() => setFontOpen(!fontOpen)}
                        className="flex items-center gap-1.5 text-xs text-slate-400 border rounded-lg px-2.5 py-1 hover:text-white transition-colors"
                        style={{ borderColor: '#252836', background: '#1a1d27' }}
                    >
                        <Type className="w-3 h-3 text-slate-500" />
                        <span>{selectedFont}</span>
                        <ChevronDown className="w-3 h-3 text-slate-500" />
                    </button>
                    <AnimatePresence>
                        {fontOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -4, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: -4, scale: 0.97 }}
                                className="absolute top-9 left-0 rounded-xl overflow-hidden z-50 min-w-[140px] shadow-2xl border"
                                style={{ background: '#1a1d27', borderColor: '#252836' }}
                            >
                                {FONTS.map(f => (
                                    <button
                                        key={f}
                                        onClick={() => { setSelectedFont(f); setFontOpen(false); }}
                                        className="w-full text-left px-3 py-2 text-xs transition-colors"
                                        style={selectedFont === f
                                            ? { color: primaryColor, background: `${primaryColor}15`, fontWeight: 600 }
                                            : { color: '#94a3b8' }
                                        }
                                    >
                                        {f}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Right: Save + Export */}
            <div className="flex items-center gap-2">
                <motion.button
                    onClick={handleSave}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border transition-all"
                    style={saved
                        ? { background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.3)', color: '#34d399' }
                        : { background: '#1a1d27', borderColor: '#252836', color: '#94a3b8' }
                    }
                >
                    {saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{saved ? 'Saved' : 'Save'}</span>
                </motion.button>

                <motion.button
                    onClick={handleExport}
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ boxShadow: `0 4px 20px ${primaryColor}50` }}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-white shadow-lg transition-all"
                    style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}
                >
                    <Download className="w-3.5 h-3.5" />
                    Export
                </motion.button>
            </div>

            {/* Export Modal */}
            <AnimatePresence>
                {exportModalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}
                            className="w-[400px] rounded-2xl shadow-2xl border overflow-hidden flex flex-col"
                            style={{ background: '#13151f', borderColor: '#252836' }}
                        >
                            <div className="p-4 border-b flex items-center justify-between"
                                style={{ borderColor: '#252836', background: '#1a1d27' }}>
                                <h3 className="font-semibold text-white flex items-center gap-2">
                                    <Video className="w-4 h-4" style={{ color: primaryColor }} />
                                    Export Project
                                </h3>
                                <button onClick={() => setExportModalOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="p-6 flex flex-col items-center justify-center min-h-[200px]">
                                {exportStage === 'rendering' ? (
                                    <div className="w-full space-y-6">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-8 h-8 animate-spin" style={{ color: primaryColor }} />
                                            <p className="text-sm font-medium text-slate-300">Rendering high-quality video...</p>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-semibold text-slate-500">
                                                <span>Progress</span>
                                                <span>{Math.round(exportProgress)}%</span>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: '#252836' }}>
                                                <motion.div
                                                    className="h-full rounded-full"
                                                    style={{ background: `linear-gradient(90deg, ${primaryColor}, #8b5cf6)` }}
                                                    initial={{ width: '0%' }}
                                                    animate={{ width: `${exportProgress}%` }}
                                                    transition={{ ease: 'linear', duration: 0.8 }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="w-full flex flex-col items-center gap-4">
                                        <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)' }}>
                                            <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                                        </div>
                                        <div className="text-center space-y-1">
                                            <h4 className="font-semibold text-white">Export Complete!</h4>
                                            <p className="text-sm text-slate-400">Your video has been successfully rendered.</p>
                                        </div>
                                        <div className="w-full grid grid-cols-2 gap-2 mt-2">
                                            <button className="py-2.5 text-slate-400 font-medium text-xs rounded-xl border border-white/10 hover:bg-white/5 transition-colors">
                                                Copy Link
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (!downloadUrl) return;
                                                    const a = document.createElement('a');
                                                    a.style.display = 'none';
                                                    a.href = downloadUrl;
                                                    a.setAttribute('download', title ? `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.mp4` : 'ExplainaPro-Output.mp4');
                                                    document.body.appendChild(a);
                                                    a.click();
                                                    setTimeout(() => document.body.removeChild(a), 100);
                                                    setExportModalOpen(false);
                                                }}
                                                className="py-2.5 text-white font-medium text-xs rounded-xl shadow-md transition-all hover:brightness-110"
                                                style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}
                                            >
                                                Download MP4
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
