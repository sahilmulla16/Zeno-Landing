import { useEffect, useRef, useState } from 'react'
import { overview } from '../../config/content'
import { useReveal } from '../../hooks/useReveal'

const featureCards = [
  { key: 'quick', title: overview.expense.title, body: overview.expense.body, label: 'Quick Add expense recording' },
  { key: 'budget', title: overview.budgets.title, body: overview.budgets.body, label: 'Monthly budget tracking' },
  { key: 'ai', title: overview.ai.title, body: overview.ai.body, label: 'Zeno AI spending questions' },
] as const

function FeatureVideo({ name, label }: { name: string; label: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    const pause = () => { video.pause(); setPlaying(false) }
    const syncPlayback = () => {
      if (visible && !motion.matches && !userPaused.current) {
        void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
      } else {
        pause()
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    }, { threshold: 0.35 })
    observer.observe(video)
    motion.addEventListener('change', syncPlayback)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', syncPlayback)
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (playing) {
      userPaused.current = true
      video.pause()
      setPlaying(false)
    } else {
      userPaused.current = false
      void video.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    }
  }

  return (
    <div className="relative mx-auto w-[min(60%,190px)] shrink-0 rounded-[29px] border border-white/35 bg-[#121218] p-[5px] shadow-[0_26px_60px_-15px_rgba(0,0,0,0.9)]">
      <div className="overflow-hidden rounded-[23px] bg-[#f4f6fb]">
        <video
          ref={videoRef}
          className="block aspect-[540/1186] w-full object-cover"
          width={540}
          height={1186}
          poster={`/media/zeno/${name}.webp`}
          preload="none"
          muted
          loop
          playsInline
          aria-label={label}
        >
          <source src={`/media/zeno/${name}.mp4`} type="video/mp4" />
        </video>
      </div>
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={`${playing ? 'Pause' : 'Play'} ${label} video`}
        className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-[#111827]/90 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-[#111827]"
      >
        {playing ? 'Pause' : 'Play'}
      </button>
    </div>
  )
}

export function FeatureOverview() {
  const title = useRef<HTMLHeadingElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  useReveal(title, { y: 40 })
  useReveal(grid, { children: '[data-card]', y: 60, duration: 1.1 })

  return (
    <section id="features" className="relative px-5 pb-28 pt-24 md:px-10 md:pt-36">
      <h2
        ref={title}
        className="mx-auto max-w-[1000px] text-center text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-[1.08] tracking-[-0.04em]"
      >
        {overview.title}
      </h2>

      <div
        ref={grid}
        className="mx-auto mt-16 grid max-w-[1560px] grid-cols-1 gap-5 md:mt-24 lg:grid-cols-3 lg:gap-8"
      >
        {featureCards.map((card) => (
          <article key={card.key} data-card className="card flex min-h-[610px] min-w-0 flex-col overflow-hidden p-6 sm:min-h-[640px] xl:p-8">
            <div>
              <h3 className="text-[24px] font-semibold tracking-[-0.02em] sm:text-[26px]">{card.title}</h3>
              <p className="mt-2 max-w-[420px] text-[16px] leading-snug text-white/55 sm:text-[18px]">{card.body}</p>
            </div>
            <div className="mt-7 flex flex-1 items-end justify-center">
              <FeatureVideo name={card.key} label={card.label} />
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
