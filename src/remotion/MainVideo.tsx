import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, useCurrentFrame, useVideoConfig, Video, spring, interpolate } from 'remotion';
import { Slide } from '@/store/useProjectStore';

export interface MainVideoProps {
    slides: Slide[];
    primaryColor: string;
    selectedFont: string;
    captionMode: string;
    captionStyleId: string;
    captionText?: string;
}

const isVideoUrl = (url: string | null): boolean => {
    if (!url) return false;
    return /\.(mp4|webm|mov|ogg)$/i.test(url) || url.startsWith('data:video/');
};

export const MainVideo: React.FC<MainVideoProps> = ({
    slides,
    primaryColor,
    selectedFont,
    captionMode,
    captionStyleId,
    captionText,
}) => {
    const { fps } = useVideoConfig();

    return (
        <AbsoluteFill style={{ backgroundColor: '#18181b', overflow: 'hidden' }}>
            {slides.map((slide, index) => {
                // Calculate start frame based on previous slides
                let startSeconds = 0;
                for (let i = 0; i < index; i++) {
                    startSeconds += slides[i].duration || 6;
                }
                const startFrame = Math.floor(startSeconds * fps);
                const durationInFrames = Math.floor((slide.duration || 6) * fps);

                const isLastSlide = index === slides.length - 1;

                return (
                    <Sequence key={slide.id} from={startFrame} durationInFrames={durationInFrames}>
                        <SlideComponent
                            slide={slide}
                            primaryColor={primaryColor}
                            durationInFrames={durationInFrames}
                            captionText={captionText}
                            isLastSlide={isLastSlide}
                        />
                    </Sequence>
                );
            })}
        </AbsoluteFill>
    );
};

const getVfxFilter = (vfx?: string) => {
    switch (vfx) {
        case 'cinematic': return 'contrast(1.2) saturate(0.8) sepia(0.2) brightness(0.9)';
        case 'vhs': return 'saturate(1.5) contrast(1.2) hue-rotate(-10deg) sepia(0.3) blur(0.5px)';
        case 'glitch': return 'contrast(1.5) saturate(2) hue-rotate(90deg) invert(0.1)';
        case 'grayscale': return 'grayscale(100%) contrast(1.1)';
        case 'blur': return 'blur(12px) brightness(0.8)';
        case 'none':
        default: return 'none';
    }
};

const SlideComponent: React.FC<{
    slide: Slide;
    primaryColor: string;
    durationInFrames: number;
    captionText?: string;
    isLastSlide: boolean;
}> = ({ slide, primaryColor, durationInFrames, captionText, isLastSlide }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Ken Burns slow zoom for static images
    const scale = interpolate(frame, [0, durationInFrames], [1, 1.15], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Spring bouncy entrance for the slide title
    const titleEntrance = spring({
        fps,
        frame,
        config: { damping: 12, stiffness: 90, mass: 0.8 },
    });
    const titleTranslateX = interpolate(titleEntrance, [0, 1], [-100, 0]);
    const titleOpacity = interpolate(titleEntrance, [0, 1], [0, 1]);

    // Smooth fade in for Lower Thirds / Caption
    const captionOpacity = interpolate(frame, [15, 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Progress Bar filling up across the slide's duration
    const progressWidth = interpolate(frame, [0, durationInFrames], [0, 100], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    const displayCaption = captionText || slide.onScreenText;
    const filterStyle = getVfxFilter(slide.vfx);

    return (
        <AbsoluteFill>
            {/* Background Media */}
            {slide.assetUrl ? (
                isVideoUrl(slide.assetUrl) ? (
                    <Video src={slide.assetUrl} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filterStyle }} />
                ) : (
                    <Img
                        src={slide.assetUrl}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transform: `scale(${scale})`,
                            filter: filterStyle
                        }}
                    />
                )
            ) : (
                <AbsoluteFill>
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: `radial-gradient(circle at 30% 40%, ${primaryColor}40 0%, transparent 50%), radial-gradient(circle at 70% 60%, #7c3aed40 0%, transparent 50%)`,
                        backgroundColor: '#18181b'
                    }} />
                </AbsoluteFill>
            )}

            {/* Audio Voiceover synced actively by Remotion Audio component */}
            {slide.voiceUrl && <Audio src={slide.voiceUrl} />}

            {/* Slide Title overlay (Spring Animated) */}
            <div style={{
                position: 'absolute',
                top: 48,
                left: 48,
                background: 'rgba(0,0,0,0.6)',
                padding: '12px 24px',
                borderRadius: 12,
                backdropFilter: 'blur(10px)',
                borderLeft: `4px solid ${primaryColor}`,
                transform: `translateX(${titleTranslateX}px)`,
                opacity: titleOpacity
            }}>
                <span style={{ color: 'white', fontSize: 28, fontWeight: '600', fontFamily: 'Inter', letterSpacing: '-0.02em' }}>
                    {slide.title}
                </span>
            </div>

            {/* Subtitle / Caption Lower Third */}
            {displayCaption && (
                <div style={{
                    position: 'absolute',
                    bottom: 80,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.4))',
                    padding: '24px 48px',
                    borderRadius: 16,
                    border: '1px solid rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(12px)',
                    maxWidth: '80%',
                    textAlign: 'center',
                    opacity: isLastSlide ? 1 : captionOpacity, // don't fade out on last slide
                    boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                }}>
                    <span style={{
                        color: 'white',
                        fontSize: 32,
                        fontWeight: '500',
                        fontFamily: 'Inter',
                        lineHeight: '1.4',
                        textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                    }}>
                        {displayCaption}
                    </span>
                </div>
            )}

            {/* Slide Progress Bar */}
            <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                height: 6,
                width: '100%',
                background: 'rgba(255,255,255,0.1)'
            }}>
                <div style={{
                    height: '100%',
                    width: `${progressWidth}%`,
                    background: primaryColor,
                    boxShadow: `0 0 10px ${primaryColor}`
                }} />
            </div>
        </AbsoluteFill>
    );
};
