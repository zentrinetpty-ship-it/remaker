import React, { useMemo } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, useCurrentFrame, useVideoConfig, Video } from 'remotion';
import { Slide } from '@/store/useProjectStore';

export interface MainVideoProps {
    slides: Slide[];
    primaryColor: string;
    selectedFont: string;
    captionMode: string;
    captionStyleId: string;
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

                return (
                    <Sequence key={slide.id} from={startFrame} durationInFrames={durationInFrames}>
                        <SlideComponent slide={slide} primaryColor={primaryColor} />
                    </Sequence>
                );
            })}
        </AbsoluteFill>
    );
};

const SlideComponent: React.FC<{ slide: Slide; primaryColor: string }> = ({ slide, primaryColor }) => {
    return (
        <AbsoluteFill>
            {/* Background Media */}
            {slide.assetUrl ? (
                isVideoUrl(slide.assetUrl) ? (
                    <Video src={slide.assetUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                    <Img src={slide.assetUrl} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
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

            {/* Audio Voiceover */}
            {slide.voiceUrl && (
                <Audio src={slide.voiceUrl} />
            )}

            {/* Slide Title overlay */}
            <div style={{ position: 'absolute', top: 32, left: 32, background: 'rgba(0,0,0,0.5)', padding: '8px 16px', borderRadius: 8 }}>
                <span style={{ color: 'white', fontSize: 24, fontWeight: '500', fontFamily: 'Inter' }}>{slide.title}</span>
            </div>

            {/* Animated Captions could go here ... */}
        </AbsoluteFill>
    );
};
