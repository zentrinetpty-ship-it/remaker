'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ArrowRight, Clock, Mic2, Wand2, Newspaper,
  Lightbulb, Palette, BookOpen, User, GraduationCap, BarChart3,
  Search, Globe, Zap, ChevronDown, ChevronUp, Play, Upload, Loader2, Video,
  Star, Check, Layers, Image as ImageIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useProjectStore, VideoCategory } from '@/store/useProjectStore';
import { useAuth } from '@/contexts/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { UserMenu, AuthButton } from '@/components/UserMenu';

// ── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES: {
  id: VideoCategory;
  icon: typeof Newspaper;
  label: string;
  tagline: string;
  color: string;
  gradient: string;
  badge?: string;
  placeholder: string;
  defaultTone: string;
  defaultMode: 'idea' | 'script';
  sources?: string[];
}[] = [
    {
      id: 'news',
      icon: Newspaper,
      label: 'Trending News',
      tagline: 'Researches 20+ credible sources automatically',
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444, #f97316)',
      badge: 'HOT',
      placeholder: 'Enter a news topic or headline…\ne.g. "Impact of AI on global job markets in 2025"',
      defaultTone: 'documentary',
      defaultMode: 'idea',
      sources: ['Reuters', 'AP', 'BBC', 'Bloomberg', 'NYT', 'The Guardian', 'Al Jazeera', 'FT', 'The Economist', 'CNN', 'NPR', 'Foreign Policy', 'Axios', 'Politico', 'TIME', 'Le Monde', 'Der Spiegel', 'SCMP', 'Arab News', 'Washington Post'],
    },
    {
      id: 'explainer',
      icon: Lightbulb,
      label: 'Explainer Video',
      tagline: 'Turn any concept into a crystal-clear visual story',
      color: '#3b82f6',
      gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
      badge: 'POPULAR',
      placeholder: 'What do you want to explain?\ne.g. "How blockchain works for complete beginners"',
      defaultTone: 'professional',
      defaultMode: 'idea',
    },
    {
      id: 'cartoon',
      icon: Palette,
      label: 'Cartoon Animation',
      tagline: 'Character-driven stories with illustrated visuals',
      color: '#a855f7',
      gradient: 'linear-gradient(135deg, #a855f7, #ec4899)',
      placeholder: 'Describe the cartoon story or concept…\ne.g. "A curious robot who wants to learn about friendship"',
      defaultTone: 'humorous',
      defaultMode: 'idea',
    },
    {
      id: 'ebook',
      icon: BookOpen,
      label: 'Ebook Summary',
      tagline: 'Transform books into engaging bite-sized video summaries',
      color: '#10b981',
      gradient: 'linear-gradient(135deg, #10b981, #3b82f6)',
      placeholder: 'Which book would you like to summarize?\ne.g. "Atomic Habits by James Clear"',
      defaultTone: 'storytelling',
      defaultMode: 'idea',
    },
    {
      id: 'biography',
      icon: User,
      label: 'Biography',
      tagline: 'Documentary-style life stories with cinematic narration',
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)',
      placeholder: 'Who is this biography about?\ne.g. "Elon Musk — from South Africa to Mars"',
      defaultTone: 'documentary',
      defaultMode: 'idea',
    },
    {
      id: 'tutorial',
      icon: GraduationCap,
      label: 'Tutorial / How-To',
      tagline: 'Step-by-step guides that actually teach and get results',
      color: '#06b6d4',
      gradient: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
      placeholder: 'What do you want to teach?\ne.g. "How to set up a React project from scratch in 5 minutes"',
      defaultTone: 'professional',
      defaultMode: 'idea',
    },
    {
      id: 'datastory',
      icon: BarChart3,
      label: 'Data Story',
      tagline: 'Turn statistics and data into powerful visual narratives',
      color: '#14b8a6',
      gradient: 'linear-gradient(135deg, #14b8a6, #3b82f6)',
      placeholder: 'What data story do you want to tell?\ne.g. "The global rise of remote work — trends from 2019 to 2025"',
      defaultTone: 'professional',
      defaultMode: 'idea',
    },
    {
      id: 'youtube',
      icon: Play,
      label: 'YouTube Analysis',
      tagline: 'Paste a YouTube link or transcript to extract insights',
      color: '#ef4444',
      gradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
      badge: 'NEW',
      placeholder: 'Paste a YouTube URL or full video transcript here...\ne.g. "https://youtube.com/watch?v=..."',
      defaultTone: 'professional',
      defaultMode: 'idea',
    },
    {
      id: 'remaker',
      icon: Video,
      label: 'Video Remaker',
      tagline: 'Upload a reference video and generate a similar new one',
      color: '#8b5cf6',
      gradient: 'linear-gradient(135deg, #8b5cf6, #d946ef)',
      badge: 'NEW',
      placeholder: 'Upload a video to analyze and remake...',
      defaultTone: 'professional',
      defaultMode: 'idea',
    },
  ];

const DURATIONS = [
  { label: '15s', value: 15 }, { label: '30s', value: 30 },
  { label: '60s', value: 60 }, { label: '90s', value: 90 },
  { label: '2 min', value: 120 }, { label: '5 min', value: 300 },
  { label: '10 min', value: 600 }, { label: '15 min', value: 900 },
  { label: '20 min', value: 1200 },
];

const TONES = [
  { label: 'Professional', value: 'professional', emoji: '💼' },
  { label: 'Energetic', value: 'energetic', emoji: '⚡' },
  { label: 'Soft & Warm', value: 'soft', emoji: '🌅' },
  { label: 'Bold', value: 'bold', emoji: '🔥' },
  { label: 'Documentary', value: 'documentary', emoji: '🎬' },
  { label: 'Storytelling', value: 'storytelling', emoji: '📖' },
  { label: 'Minimalist', value: 'minimalist', emoji: '🧊' },
  { label: 'Humorous', value: 'humorous', emoji: '😄' },
];

// ── Animated grid background ──────────────────────────────────────────────────
function HeroBackground({ accentColor }: { accentColor: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Base dark bg */}
      <div className="absolute inset-0 bg-[#070d1a]" />
      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `linear-gradient(#4a6fa5 1px, transparent 1px), linear-gradient(90deg, #4a6fa5 1px, transparent 1px)`,
          backgroundSize: '48px 48px',
        }}
      />
      {/* Radial accent glow */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/4 w-[1000px] h-[600px] rounded-full"
        style={{ background: `radial-gradient(ellipse, ${accentColor}25 0%, transparent 65%)` }}
      />
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        className="absolute bottom-0 -right-40 w-[600px] h-[500px] rounded-full"
        style={{ background: 'radial-gradient(ellipse, rgba(139,92,246,0.2) 0%, transparent 70%)' }}
      />
      {/* Noise overlay */}
      <div className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          backgroundRepeat: 'repeat',
        }}
      />
    </div>
  );
}

// ── Source ticker ─────────────────────────────────────────────────────────────
function SourceTicker({ sources }: { sources: string[] }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % sources.length), 900);
    return () => clearInterval(t);
  }, [sources]);
  return (
    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 overflow-hidden">
      <Globe className="w-3 h-3 text-red-400 shrink-0" />
      <span className="shrink-0 text-slate-600">Sources:</span>
      <div className="flex gap-1 overflow-hidden flex-wrap">
        {sources.map((s, i) => (
          <motion.span
            key={s}
            animate={{ opacity: i <= idx ? 1 : 0.2 }}
            transition={{ duration: 0.3 }}
            className="font-medium shrink-0"
            style={{ color: i <= idx ? '#ef4444' : '#64748b' }}
          >{s}{i < sources.length - 1 ? ',' : ''}</motion.span>
        ))}
      </div>
    </div>
  );
}

// ── Trust badge ───────────────────────────────────────────────────────────────
function TrustBadge({ text }: { text: string }) {
  return (
    <span className="flex items-center gap-1.5 text-xs text-slate-400">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_6px_#34d399]" />
      {text}
    </span>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function LandingPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const {
    setRawInput, setInputType, setStep, setVideoDuration,
    setVideoTone, setVideoCategory, setVideoCountry,
    setSlideCount, setAssetType, setVideoProvider
  } = useProjectStore();

  const [selectedCategory, setSelectedCategory] = useState<VideoCategory>('explainer');
  const [inputValue, setInputValue] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [country, setCountry] = useState<string>('Global');
  const [duration, setDuration] = useState(30);
  const [tone, setTone] = useState('professional');
  const [slideCount, setLocalSlideCount] = useState(5);
  const [assetType, setLocalAssetType] = useState<'image' | 'video'>('image');
  const [videoProvider, setLocalVideoProvider] = useState<'pexels' | 'veo3'>('pexels');

  const [showTone, setShowTone] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoryBarRef = useRef<HTMLDivElement>(null);

  const cat = CATEGORIES.find(c => c.id === selectedCategory)!;

  useEffect(() => {
    setTone(cat.defaultTone);
    setInputValue('');
  }, [selectedCategory, cat.defaultTone]);

  // Scroll active category into view
  useEffect(() => {
    const bar = categoryBarRef.current;
    if (!bar) return;
    const btn = bar.querySelector(`[data-cat="${selectedCategory}"]`) as HTMLElement;
    if (btn) btn.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
  }, [selectedCategory]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('video', file);
      const res = await fetch('/api/analyze-video', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze video');
      setInputValue(`Topic: ${data.topic}\n\nGenerated Script:\n${data.script}`);
    } catch (err) {
      console.error(err);
      alert('Failed to analyze video');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    if (!inputValue.trim() || isSubmitting) return;
    
    // Check if user is authenticated
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    
    setIsSubmitting(true);
    setRawInput(inputValue.trim());
    setInputType(cat.defaultMode);
    setVideoDuration(duration);
    setVideoTone(tone);
    setVideoCategory(selectedCategory);
    setVideoCountry(country === 'Global' ? null : country);
    setSlideCount(slideCount);
    setAssetType(assetType);
    setVideoProvider(videoProvider);
    setStep('processing');
    router.push('/create');
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#070d1a]">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-20 flex items-center justify-between px-6 py-4 max-w-7xl mx-auto"
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center shadow-lg"
            style={{ background: cat.gradient }}>
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-black tracking-tight text-white">
            Explaina<span style={{
              background: cat.gradient,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>Pro</span>
          </span>
        </div>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-6">
          {['Docs', 'Templates', 'Pricing'].map(l => (
            <button key={l} className="text-sm text-slate-400 hover:text-white transition-colors">
              {l}
            </button>
          ))}
        </div>

        {/* Auth/User Menu */}
        {!authLoading && (
          user ? <UserMenu /> : <AuthButton onOpen={() => setShowAuthModal(true)} />
        )}
      </motion.nav>

      {/* ── Hero Section ───────────────────────────────────────────────────── */}
      <section className="relative z-10">
        <HeroBackground accentColor={cat.color} />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-16 pb-20 text-center">

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border text-xs font-semibold"
            style={{
              background: `${cat.color}18`,
              borderColor: `${cat.color}40`,
              color: cat.color,
            }}
          >
            <Sparkles className="w-3 h-3" />
            AI Video Creator · 9 Content Categories · Powered by Gemini 2.5
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.6 }}
            className="text-5xl sm:text-6xl md:text-7xl font-black leading-[1.05] tracking-tight mb-6 text-white"
          >
            Pick your format.{' '}
            <AnimatePresence mode="wait">
              <motion.span
                key={cat.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                style={{
                  background: cat.gradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  display: 'inline-block',
                }}
              >
                {cat.label}.
              </motion.span>
            </AnimatePresence>
          </motion.h1>

          {/* Sub-copy */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            Describe your topic. ExplainaPro writes the script, generates the visuals, adds the voiceover — and delivers a publish-ready video in minutes.
          </motion.p>

          {/* CTA row */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-3 mb-8 flex-wrap"
          >
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: `0 8px 32px ${cat.color}50` }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById('creator-card')?.scrollIntoView({ behavior: 'smooth' })}
              className="flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white shadow-xl transition-all"
              style={{ background: cat.gradient }}
            >
              <Wand2 className="w-4 h-4" />
              Start Creating
              <ArrowRight className="w-4 h-4" />
            </motion.button>
            <button className="flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-semibold text-slate-300 border border-white/10 hover:border-white/20 hover:text-white transition-all bg-white/5">
              <Play className="w-4 h-4" />
              Watch Demo
            </button>
          </motion.div>

          {/* Trust bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
            className="flex items-center justify-center gap-6 flex-wrap"
          >
            {['Gemini 2.5 Flash', '9 content types', 'AI-generated assets', 'No sign-up needed'].map(t => (
              <TrustBadge key={t} text={t} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Category Selector ──────────────────────────────────────────────── */}
      <section className="relative z-10 bg-[#0c1525] border-y border-white/[0.06] py-0">
        <div
          ref={categoryBarRef}
          className="flex overflow-x-auto scrollbar-hide px-4 sm:px-6 max-w-6xl mx-auto"
        >
          {CATEGORIES.map((c, i) => {
            const active = c.id === selectedCategory;
            return (
              <motion.button
                key={c.id}
                data-cat={c.id}
                onClick={() => setSelectedCategory(c.id)}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                whileTap={{ scale: 0.96 }}
                className="relative flex flex-col items-center gap-1 py-4 px-5 min-w-fit flex-shrink-0 transition-all group"
              >
                {/* Active underline */}
                {active && (
                  <motion.div
                    layoutId="cat-underline"
                    className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full"
                    style={{ background: c.gradient }}
                  />
                )}

                {/* Icon */}
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
                  style={{
                    background: active ? c.gradient : 'rgba(255,255,255,0.06)',
                    boxShadow: active ? `0 4px 14px ${c.color}40` : 'none',
                  }}
                >
                  <c.icon className="w-4 h-4 transition-colors" style={{ color: active ? '#fff' : '#94a3b8' }} />
                </div>

                {/* Label */}
                <span
                  className="text-[11px] font-semibold whitespace-nowrap transition-colors"
                  style={{ color: active ? '#fff' : '#64748b' }}
                >
                  {c.label}
                </span>

                {/* Badge */}
                {c.badge && (
                  <span
                    className="absolute top-2 right-3 text-[8px] font-black px-1.5 py-0.5 rounded-full text-white leading-none"
                    style={{ background: c.gradient }}
                  >
                    {c.badge}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ── Creator Card ───────────────────────────────────────────────────── */}
      <section id="creator-card" className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory}
            initial={{ opacity: 0, y: 20, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.3 }}
            className="rounded-3xl overflow-hidden"
            style={{
              background: 'rgba(15, 23, 42, 0.85)',
              backdropFilter: 'blur(24px)',
              border: `1px solid ${cat.color}30`,
              boxShadow: `0 0 0 1px rgba(255,255,255,0.04), 0 24px 64px -12px ${cat.color}20`,
            }}
          >
            {/* ── Card header ── */}
            <div
              className="flex items-center gap-3 px-6 py-4 border-b"
              style={{ borderColor: `${cat.color}20`, background: `${cat.color}0a` }}
            >
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: cat.gradient, boxShadow: `0 4px 14px ${cat.color}40` }}
              >
                <cat.icon className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{cat.label}</span>
                  {cat.badge && (
                    <span
                      className="text-[9px] font-black px-1.5 py-0.5 rounded-full text-white leading-none"
                      style={{ background: cat.gradient }}
                    >
                      {cat.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400">{cat.tagline}</span>
              </div>
            </div>

            {/* ── News extras ── */}
            {cat.sources && (
              <div className="px-6 pt-4 pb-2 flex flex-col gap-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Target Region:</span>
                  <select
                    value={country}
                    onChange={e => setCountry(e.target.value)}
                    className="text-[11px] font-semibold bg-white/5 border border-white/10 rounded-lg px-2.5 py-1 outline-none focus:border-red-400 text-slate-300 cursor-pointer transition-all"
                  >
                    {['Global', 'Nigeria', 'South Africa', 'America'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <SourceTicker sources={cat.sources} />
              </div>
            )}

            {/* ── Textarea / Upload ── */}
            <div className="px-6 pt-4 pb-2">
              {cat.id === 'remaker' && !inputValue ? (
                <div
                  className="min-h-[120px] flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 transition-all cursor-pointer hover:bg-white/[0.03]"
                  style={{ borderColor: `${cat.color}40`, background: `${cat.color}06` }}
                  onClick={() => !isAnalyzing && fileInputRef.current?.click()}
                >
                  <input type="file" accept="video/mp4,video/webm,video/quicktime" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-7 h-7 mb-2 animate-spin" style={{ color: cat.color }} />
                      <p className="text-sm font-semibold text-slate-300">Analyzing video context &amp; audio…</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 mb-2" style={{ color: cat.color }} />
                      <p className="text-sm font-semibold text-white">Click to upload reference video</p>
                      <p className="text-xs text-slate-500 mt-1">MP4, WebM up to 50MB</p>
                    </>
                  )}
                </div>
              ) : (
                <div className="relative">
                  <Textarea
                    key={selectedCategory}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    placeholder={cat.placeholder}
                    className="min-h-[120px] resize-none bg-transparent text-slate-200 text-sm leading-relaxed placeholder:text-slate-600 focus-visible:ring-0 focus-visible:ring-offset-0 border-0 p-0"
                    onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleSubmit(); }}
                  />
                  {cat.id === 'remaker' && inputValue && (
                    <button onClick={() => setInputValue('')} className="absolute top-0 right-0 text-[10px] text-red-400 font-semibold hover:text-red-300 transition-colors">
                      Clear & Upload New
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* ── Divider ── */}
            <div className="mx-6" style={{ height: '1px', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.06), transparent)' }} />

            {/* ── Settings Row: Duration, Slides, Type ── */}
            <div className="px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-6">

              {/* Duration */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-slate-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Duration</span>
                </div>
                <select
                  value={duration}
                  onChange={e => setDuration(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold text-slate-300 outline-none focus:border-violet-500 transition-colors"
                >
                  {DURATIONS.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              {/* Slide Count */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3 h-3 text-slate-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Slide Count</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={slideCount}
                    onChange={e => setLocalSlideCount(Number(e.target.value))}
                    className="flex-1 accent-violet-500"
                  />
                  <span className="text-xs font-bold text-slate-300 w-12 text-right">{slideCount} slides</span>
                </div>
              </div>

              {/* Asset Type */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <ImageIcon className="w-3 h-3 text-slate-500" />
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Visual Style</span>
                </div>
                <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
                  <button
                    onClick={() => setLocalAssetType('image')}
                    className="flex-1 text-xs font-semibold py-1 rounded-lg transition-all"
                    style={assetType === 'image' ? { background: 'rgba(255,255,255,0.1)', color: '#fff' } : { color: '#64748b' }}
                  >
                    Images
                  </button>
                  <button
                    onClick={() => setLocalAssetType('video')}
                    className="flex-1 text-xs font-semibold py-1 rounded-lg transition-all"
                    style={assetType === 'video' ? { background: 'rgba(255,255,255,0.1)', color: '#fff' } : { color: '#64748b' }}
                  >
                    Videos
                  </button>
                </div>
              </div>

            </div>

            {/* ── Sub-Settings: Video Provider ── */}
            <AnimatePresence>
              {assetType === 'video' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="px-6 pb-2"
                >
                  <div className="flex items-center justify-end gap-3 p-3 bg-violet-500/10 rounded-xl border border-violet-500/20">
                    <span className="text-[10px] font-semibold text-violet-300 uppercase tracking-wider flex-1">Video Generation Engine</span>

                    <button
                      onClick={() => setLocalVideoProvider('pexels')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${videoProvider === 'pexels' ? 'bg-violet-500 text-white shadow-lg' : 'bg-black/20 text-slate-400 hover:text-white'}`}
                    >
                      Pexels Stock
                    </button>
                    <button
                      onClick={() => setLocalVideoProvider('veo3')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${videoProvider === 'veo3' ? 'bg-violet-500 text-white shadow-lg' : 'bg-black/20 text-slate-400 hover:text-white'}`}
                    >
                      <Sparkles className="w-3 h-3" />
                      Google Veo 3
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Tone toggle ── */}
            <div className="px-6 pb-3">
              <button
                onClick={() => setShowTone(v => !v)}
                className="flex items-center gap-1.5 text-[11px] text-slate-500 hover:text-slate-300 transition-colors"
              >
                <Mic2 className="w-3 h-3" />
                Tone & Style
                {showTone ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </button>
              <AnimatePresence>
                {showTone && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="flex gap-1.5 flex-wrap pt-2.5">
                      {TONES.map(t => (
                        <motion.button
                          key={t.value}
                          onClick={() => setTone(t.value)}
                          whileTap={{ scale: 0.9 }}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all"
                          style={tone === t.value
                            ? { background: cat.gradient, color: '#fff', borderColor: 'transparent' }
                            : { background: 'rgba(255,255,255,0.04)', color: '#64748b', borderColor: 'rgba(255,255,255,0.08)' }
                          }
                        >
                          {t.emoji} {t.label}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Card footer / submit ── */}
            <div
              className="px-6 py-4 border-t flex items-center justify-between gap-3"
              style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
              <div className="flex items-center gap-3">
                {cat.id === 'news' && (
                  <div className="flex items-center gap-1 text-[10px] text-slate-500">
                    <Search className="w-3 h-3 text-red-400" />
                    <span>Researches <strong className="text-red-400">20 sources</strong></span>
                  </div>
                )}
                <span className="text-[10px] text-slate-600 font-mono">{inputValue.length} chars · ⌘↵</span>
              </div>
              <motion.button
                onClick={handleSubmit}
                disabled={!inputValue.trim() || isSubmitting}
                whileHover={{ scale: 1.03, boxShadow: `0 8px 28px ${cat.color}50` }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40 transition-all"
                style={{ background: cat.gradient }}
              >
                {isSubmitting
                  ? <><div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating…</>
                  : <><Wand2 className="w-3.5 h-3.5" /> Generate {cat.label}</>
                }
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ── Feature showcase strip ─────────────────────────────────────────── */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-4">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-2">
            Every video format you need
          </h2>
          <p className="text-sm text-slate-400">Click any category to switch and start creating instantly</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((c, i) => (
            <motion.button
              key={c.id}
              onClick={() => { setSelectedCategory(c.id); document.getElementById('creator-card')?.scrollIntoView({ behavior: 'smooth' }); }}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -3 }}
              className="text-left p-5 rounded-2xl border transition-all group"
              style={{
                background: 'rgba(255,255,255,0.03)',
                borderColor: 'rgba(255,255,255,0.07)',
              }}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: c.gradient, boxShadow: `0 4px 16px ${c.color}35` }}
                >
                  <c.icon className="w-5 h-5 text-white" />
                </div>
                {c.badge && (
                  <span className="text-[9px] font-black px-2 py-0.5 rounded-full text-white" style={{ background: c.gradient }}>
                    {c.badge}
                  </span>
                )}
              </div>
              <p className="font-bold text-white text-sm mb-1">{c.label}</p>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">{c.tagline}</p>
              <div
                className="flex items-center gap-1 text-[11px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ color: c.color }}
              >
                <Play className="w-3 h-3" /> Try this format <ArrowRight className="w-3 h-3" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ── Why ExplainaPro ───────────────────────────────────────────────── */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl border border-white/[0.07] p-8 sm:p-12"
          style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.9), rgba(30,15,60,0.6))' }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Sparkles, color: '#3b82f6', title: 'AI Script Generation', desc: 'Gemini 2.5 Flash writes a detailed, factual script optimized for your chosen format and duration.' },
              { icon: Wand2, color: '#a855f7', title: 'Visual Asset Generation', desc: 'Automatically generates matching images, video clips or retrieves stock assets per slide.' },
              { icon: Mic2, color: '#10b981', title: 'Professional Voiceover', desc: 'Choose from 20+ lifelike AI voices. Sync narration, captions, and music perfectly.' },
            ].map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className="flex flex-col gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
                  <Icon className="w-5 h-5" style={{ color }} />
                </div>
                <h3 className="font-bold text-white text-sm">{title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/[0.07] grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { value: '9', label: 'Video formats' },
              { value: '20+', label: 'AI voices' },
              { value: '4K', label: 'Export quality' },
              { value: '∞', label: 'Creativity' },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-3xl font-black text-white mb-1">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-white/[0.06] py-6">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: cat.gradient }}>
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white">ExplainaPro</span>
          </div>
          <p className="text-xs text-slate-500">© 2026 ExplainaPro · Powered by Gemini 2.5 Flash</p>
          <div className="flex items-center gap-4">
            {['Privacy', 'Terms', 'Contact'].map(l => (
              <button key={l} className="text-xs text-slate-500 hover:text-slate-300 transition-colors">{l}</button>
            ))}
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
      />
    </div>
  );
}
