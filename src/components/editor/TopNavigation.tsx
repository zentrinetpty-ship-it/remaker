'use client';

import { useState } from 'react';
import { useBrandKitStore } from '@/store/useBrandKitStore';
import { useProjectStore } from '@/store/useProjectStore';
import { useAuth } from '@/contexts/AuthContext';
import { Download, ChevronDown, Type, Sparkles, Home, X, Loader2, Video, CheckCircle2, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

const FONTS = ['Inter', 'Outfit', 'Roboto', 'Poppins', 'Montserrat'];

export default function TopNavigation() {
    const { primaryColor, setPrimaryColor, selectedFont, setSelectedFont } = useBrandKitStore();
    const { setProject, videoDuration, videoTone, videoCategory, slideCount, assetType, videoProvider } = useProjectStore();
    const { user } = useAuth();
    const project = useProjectStore(s => s.project);
    const [title, setTitle] = useState('Untitled Project');
    const [fontOpen, setFontOpen] = useState(false);
    const [exportModalOpen, setExportModalOpen] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [exportStage, setExportStage] = useState<'idle' | 'saving' | 'rendering' | 'done'>('idle');
    const [downloadUrls, setDownloadUrls] = useState<string[]>([]);
    const [saved, setSaved] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleSave = async () => {
        if (!user || !project) {
            alert('Please log in to save your project');
            return;
        }

        setSaving(true);
        try {
            const projectData = {
                title: title,
                project: {
                    ...project,
                    duration: videoDuration,
                    videoTone,
                    videoCategory,
                    slideCount,
                    assetType,
                    videoProvider
                },
                userId: user.id
            };

            const response = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error);

            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save project. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    const handleExport = async () => {
        if (!user || !project) {
            alert('Please log in to export your project');
            return;
        }

        setExportModalOpen(true);
        setExportStage('saving');
        setExportProgress(0);
        setDownloadUrls([]);

        try {
            // Step 1: Save the project first
            setExportProgress(20);
            const projectData = {
                title: title,
                project: {
                    ...project,
                    duration: videoDuration,
                    videoTone,
                    videoCategory,
                    slideCount,
                    assetType,
                    videoProvider
                },
                userId: user.email
            };

            const saveResponse = await fetch('/api/projects', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(projectData)
            });

            const saveData = await saveResponse.json();
            if (!saveResponse.ok) throw new Error(saveData.error);

            setExportProgress(40);
            setExportStage('rendering');

            // Step 2: Render the video using the saved project data
            let progress = 40;
            const interval = setInterval(() => {
                progress += Math.random() * 8;
                setExportProgress(Math.min(progress, 90));
            }, 800);

            const renderResponse = await fetch('/api/render', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectTitle: title,
                    project: saveData.project // Use saved project data
                })
            });

            const renderData = await renderResponse.json();
            if (!renderResponse.ok) throw new Error(renderData.error);

            clearInterval(interval);
            setExportProgress(100);
            setDownloadUrls(renderData.downloadUrls || []);
            setExportStage('done');

            // Also update the current project with saved data
            if (saveData.project) {
                // Update local state with saved project if needed
                console.log('Project saved and rendered successfully');
            }

        } catch (error) {
            console.error('Export failed:', error);
            setExportModalOpen(false);
            alert('Failed to export video: ' + (error instanceof Error ? error.message : 'Unknown error'));
        }
    };

    return (
        <header className="h-12 flex items-center justify-between px-4 sm:px-6 z-50 flex-shrink-0 border-b border-slate-200 bg-white shadow-sm">

            {/* Left: Logo + breadcrumb + title */}
            <div className="flex items-center gap-3 min-w-0">
                <Link href="/" className="flex items-center gap-1.5 group flex-shrink-0">
                    <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                        style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}>
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                    </div>
                    <span className="text-xs font-bold text-slate-800 tracking-wide group-hover:text-black transition-colors">
                        ExplainaPro
                    </span>
                </Link>

                <div className="w-px h-4 bg-slate-200" />

                <div className="flex items-center gap-1.5 text-slate-500 text-xs font-medium">
                    <Home className="w-3 h-3 text-slate-400" />
                    <span className="text-slate-300">/</span>
                    <span className="text-slate-600 truncate max-w-[10px] sm:max-w-none">Editor</span>
                    <span className="text-slate-300">/</span>
                </div>

                <input
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="bg-transparent text-sm text-slate-800 font-semibold focus:outline-none border-b border-transparent focus:border-slate-300 transition-colors min-w-0 w-44 placeholder:text-slate-400"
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
                            className="w-5 h-5 rounded-full border shadow-sm transition-all hover:ring-2 hover:ring-slate-200"
                            style={{ backgroundColor: primaryColor, borderColor: 'rgba(0,0,0,0.1)' }}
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
                        className="flex items-center gap-1.5 text-xs text-slate-600 font-medium border rounded-lg px-2.5 py-1 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                        style={{ borderColor: '#e2e8f0', background: '#ffffff' }}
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
                                className="absolute top-9 left-0 rounded-xl overflow-hidden z-50 min-w-[140px] shadow-lg border border-slate-200 bg-white"
                            >
                                {FONTS.map(f => (
                                    <button
                                        key={f}
                                        onClick={() => { setSelectedFont(f); setFontOpen(false); }}
                                        className="w-full text-left px-3 py-2 text-xs transition-colors hover:bg-slate-50 rounded-md"
                                        style={selectedFont === f
                                            ? { color: primaryColor, background: `${primaryColor}15`, fontWeight: 600 }
                                            : { color: '#475569' }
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
                    disabled={saving}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all"
                    style={saved
                        ? { background: 'rgba(16,185,129,0.12)', borderColor: 'rgba(16,185,129,0.3)', color: '#059669' }
                        : saving
                            ? { background: 'rgba(59,130,246,0.12)', borderColor: 'rgba(59,130,246,0.3)', color: '#2563eb' }
                            : { background: 'white', borderColor: '#e2e8f0', color: '#475569' }
                    }
                >
                    {saving ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : saved ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                        <Save className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden sm:inline">
                        {saving ? 'Saving...' : saved ? 'Saved' : 'Save'}
                    </span>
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
                            className="w-[400px] rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col bg-white"
                        >
                            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                                    <Video className="w-4 h-4" style={{ color: primaryColor }} />
                                    Export Project
                                </h3>
                                <button onClick={() => setExportModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="p-6 flex flex-col items-center justify-center min-h-[200px]">
                                {exportStage === 'rendering' ? (
                                    <div className="w-full space-y-6">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="w-8 h-8 animate-spin" style={{ color: primaryColor }} />
                                            <p className="text-sm font-medium text-slate-600">Rendering high-quality video...</p>
                                        </div>
                                        <div className="space-y-2">
                                            <div className="flex justify-between text-xs font-semibold text-slate-500">
                                                <span>Progress</span>
                                                <span>{Math.round(exportProgress)}%</span>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full overflow-hidden bg-slate-100">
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
                                        <div className="w-16 h-16 rounded-full flex items-center justify-center bg-emerald-50">
                                            <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                                        </div>
                                        <div className="text-center space-y-1">
                                            <h4 className="font-semibold text-slate-800">Export Complete!</h4>
                                            <p className="text-sm text-slate-500">Your video has been successfully rendered.</p>
                                        </div>
                                        <div className="w-full grid grid-cols-2 gap-2 mt-2">
                                            <button className="py-2.5 text-slate-600 font-medium text-xs rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors">
                                                Copy Link
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (!downloadUrls.length) return;
                                                    downloadUrls.forEach((url, i) => {
                                                        setTimeout(() => {
                                                            const a = document.createElement('a');
                                                            a.style.display = 'none';
                                                            a.href = url;
                                                            a.setAttribute('download', title ? `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-clip${i + 1}.mp4` : `ExplainaPro-Output-clip${i + 1}.mp4`);
                                                            document.body.appendChild(a);
                                                            a.click();
                                                            setTimeout(() => document.body.removeChild(a), 100);
                                                        }, i * 300); // Stagger downloads slightly
                                                    });
                                                    setExportModalOpen(false);
                                                }}
                                                className="py-2.5 text-white font-medium text-xs rounded-xl shadow-md transition-all hover:brightness-110"
                                                style={{ background: `linear-gradient(135deg, ${primaryColor}, #8b5cf6)` }}
                                            >
                                                Download Clips ({downloadUrls.length})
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
