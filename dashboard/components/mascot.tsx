// Scout the fox, animated by its own frames rather than by moving the picture.
// Each pose stacks a base drawing with matching frames from the same art (eyes closed, paw mid-wave, pen
// mid-stroke, tail swished) and CSS shows a frame only for its beat: a blink, a wave, a stroke, a wag.
// Decorative: always aria-hidden. Under prefers-reduced-motion only the base drawing shows.

export type MascotPose = 'head' | 'watch' | 'clipboard' | 'highfive';

const FRAMES: Record<MascotPose, { base: string; frames: { src: string; beat: string }[] }> = {
    head: { base: '/mascot/fox-head.png', frames: [{ src: '/mascot/frames/head-blink.png', beat: 'blink' }] },
    watch: { base: '/mascot/onwatch.png', frames: [{ src: '/mascot/frames/watch-tail.png', beat: 'wag' }, { src: '/mascot/frames/watch-blink.png', beat: 'blink-slow' }] },
    clipboard: { base: '/mascot/clipboard.png', frames: [{ src: '/mascot/frames/clip-write.png', beat: 'write' }] },
    highfive: { base: '/mascot/highfive.png', frames: [{ src: '/mascot/frames/wave-2.png', beat: 'wave' }] },
};

export function Mascot({ pose, className, width, height }: { pose: MascotPose; className?: string; width?: number; height?: number }) {
    const { base, frames } = FRAMES[pose];
    return <span className={`mascot mascot-${pose}${className ? ` ${className}` : ''}`} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={base} alt="" width={width} height={height}/>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {frames.map(frame => <img key={frame.src} src={frame.src} alt="" width={width} height={height} className={`mascot-frame mascot-${frame.beat}`}/>)}
    </span>;
}
