import { useEffect, useRef, useState } from 'react'

export interface ScreenShot {
  src: string
  alt: string
  videoSrc?: string
  videoPoster?: string
}

interface Props {
  screens: ScreenShot[]
  /** index of the screen currently shown; others are cross-faded out */
  active?: number
  /** any CSS width, e.g. `min(360px, 38vh)` */
  width?: string
  glow?: boolean
  priority?: boolean
  className?: string
}

/**
 * Titanium-rim phone built from CSS. Sizes in `cqw` so every radius scales with the width.
 * Screens are stacked and cross-faded with opacity only (cheap, no layout work).
 */
export function PhoneFrame({ screens, active = 0, width = '320px', glow = true, priority = false, className = '' }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const manuallyPaused = useRef(false)
  const [playback, setPlayback] = useState({ screen: active, playing: false })
  const playing = playback.screen === active && playback.playing
  const setPlaying = (value: boolean) => setPlayback({ screen: active, playing: value })

  useEffect(() => {
    const video = videoRefs.current[active]
    videoRefs.current.forEach((item, index) => { if (index !== active) item?.pause() })
    manuallyPaused.current = false
    if (!video || !frameRef.current) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const syncPlayback = () => {
      if (visible && !motion.matches && !manuallyPaused.current) {
        void video.play().then(() => setPlayback({ screen: active, playing: true })).catch(() => setPlayback({ screen: active, playing: false }))
      } else {
        video.pause()
        setPlayback({ screen: active, playing: false })
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    }, { threshold: 0.2 })
    observer.observe(frameRef.current)
    motion.addEventListener('change', syncPlayback)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', syncPlayback)
      video.pause()
    }
  }, [active])

  function togglePlayback() {
    const video = videoRefs.current[active]
    if (!video) return
    if (playing) {
      manuallyPaused.current = true
      video.pause()
      setPlaying(false)
    } else {
      manuallyPaused.current = false
      void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    }
  }

  return (
    <div ref={frameRef} className={`@container relative shrink-0 ${className}`} style={{ width }}>
      {glow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[28%] -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(124_58_237/0.34),rgb(236_72_153/0.10)_55%,transparent_75%)]"
        />
      )}
      <div
        className="relative aspect-[0.462] w-full rounded-[14cqw] p-[1.1cqw] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
        style={{
          background:
            'linear-gradient(150deg,#8e8ca0 0%,#2a2a33 18%,#0d0d12 45%,#1b1b22 70%,#7d7b8f 100%)',
        }}
      >
        {/* side buttons */}
        <span aria-hidden className="absolute -left-[0.9cqw] top-[20%] h-[6%] w-[1.2cqw] rounded-l bg-[#34343e]" />
        <span aria-hidden className="absolute -left-[0.9cqw] top-[29%] h-[10%] w-[1.2cqw] rounded-l bg-[#34343e]" />
        <span aria-hidden className="absolute -right-[0.9cqw] top-[27%] h-[14%] w-[1.2cqw] rounded-r bg-[#34343e]" />
        <div className="relative size-full overflow-hidden rounded-[12.9cqw] bg-black p-[2.2cqw]">
          <div className="relative size-full overflow-hidden rounded-[10.7cqw] bg-[#f4f6fb]">
            {screens.map((s, i) => s.videoSrc ? (
              <video
                key={s.src}
                ref={(node) => { videoRefs.current[i] = node }}
                src={s.videoSrc}
                poster={s.videoPoster ?? s.src}
                aria-label={s.alt}
                aria-hidden={i === active ? undefined : true}
                tabIndex={-1}
                muted
                loop
                playsInline
                preload="none"
                className="absolute inset-0 size-full scale-[1.015] object-cover transition-opacity duration-700 ease-out"
                style={{ opacity: i === active ? 1 : 0 }}
              />
            ) : (
              <img
                key={s.src}
                src={s.src}
                alt={i === active ? s.alt : ''}
                aria-hidden={i === active ? undefined : true}
                width={720}
                height={1560}
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full scale-[1.015] object-cover transition-opacity duration-700 ease-out"
                style={{ opacity: i === active ? 1 : 0 }}
              />
            ))}
            {screens[active]?.videoSrc && (
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={`${playing ? 'Pause' : 'Play'} ${screens[active].alt} video`}
                className="absolute bottom-[5cqw] right-[5cqw] z-10 rounded-full border border-white/20 bg-[#111827]/85 px-2.5 py-1.5 text-[clamp(10px,3.2cqw,13px)] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#111827]"
              >
                {playing ? 'Pause' : 'Play'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export const SCREENS = {
  home: { src: '/img/screen-home.webp', alt: 'Zeno Quick Add expense recording', videoSrc: '/media/zeno/quick.mp4', videoPoster: '/media/zeno/quick.webp' },
  budget: { src: '/media/zeno/budget.webp', alt: 'Zeno budgets screen showing monthly limits and budget spent', videoSrc: '/media/zeno/budget.mp4' },
  spending: { src: '/media/zeno/transactions.webp', alt: 'Zeno transactions screen showing spending by purchase and category', videoSrc: '/media/zeno/transactions.mp4' },
  ai: { src: '/img/screen-ai.webp', alt: 'Zeno AI assistant answering a spending question', videoSrc: '/media/zeno/ai.mp4', videoPoster: '/media/zeno/ai.webp' },
} satisfies Record<string, ScreenShot>
