import { Composition, getInputProps } from 'remotion';
import { MainVideo, MainVideoProps } from './MainVideo';

// Define the schema for the props passed to our composition
export const defaultMyCompProps: MainVideoProps = {
    slides: [],
    primaryColor: '#7c3aed',
    selectedFont: 'Inter',
    captionMode: 'sentence',
    captionStyleId: 'default',
};

export const RemotionRoot: React.FC = () => {
    // If running in development player, getInputProps() handles default values
    // In production SSR, the server passes the real props
    const props = getInputProps() as MainVideoProps;

    // We compute the total duration dynamically based on the slides
    // Default to at least 150 frames (5 sec) if empty to prevent remotion errors
    const totalDurationInSeconds = props.slides?.reduce((acc, slide) => acc + (slide.duration || 6), 0) || 5;
    const fps = 30;
    const durationInFrames = Math.max(150, Math.floor(totalDurationInSeconds * fps));

    return (
        <>
            <Composition
                id="MainVideo"
                component={MainVideo}
                durationInFrames={durationInFrames}
                fps={fps}
                width={1280}
                height={720}
                defaultProps={defaultMyCompProps}
            />
        </>
    );
};
