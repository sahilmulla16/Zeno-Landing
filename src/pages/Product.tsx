import { useEffect, useRef, useState } from 'react'
import { Navbar } from '../components/navigation/Navbar'
import { Footer } from '../components/footer/Footer'
import { Button } from '../components/ui/Button'
import { features, guides, type Feature } from '../config/product'
import { PageMeta, useRouter } from '../lib/router'
import { trackResearchEvent as track } from '../lib/analytics/researchEvents'
import './product.css'

const money = (value: number) => '₹' + value.toLocaleString('en-IN')
const image = (name: string) => '/media/zeno/' + name + '.webp'

function Device({ feature, video, eager = false, note }: { feature: Feature; video?: string; eager?: boolean; note?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const player = ref.current
    if (!player) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let manual = false
    const override = () => {
      manual = true
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.45) player.pause()
        else if (!manual && !motion.matches) void player.play().catch(() => {})
      },
      { threshold: [0, 0.45] },
    )
    player.addEventListener('pointerdown', override)
    player.addEventListener('keydown', override)
    observer.observe(player)
    return () => {
      observer.disconnect()
      player.removeEventListener('pointerdown', override)
      player.removeEventListener('keydown', override)
    }
  }, [video])
  return (
    <figure className="device">
      <div className="device-frame">
        <div className="device-screen">
          {video ? (
            <video
              ref={ref}
              controls
              muted
              playsInline
              preload="none"
              poster={image(feature.media)}
              aria-label={feature.preview}
              onPlay={() => track('product_video_played', { source: feature.slug })}
            >
              <source src={video} type={video.endsWith('.webm') ? 'video/webm' : 'video/mp4'} />
            </video>
          ) : (
            <img
              src={image(feature.media)}
              alt={feature.preview}
              fetchPriority={eager ? 'high' : 'auto'}
              loading={eager ? 'eager' : 'lazy'}
            />
          )}
        </div>
      </div>
      <figcaption>{feature.preview}
        {note && <strong className="sample-note" key={note}>Demo / {note}</strong>}
      </figcaption>
    </figure>
  )
}

const prompts = [
  ['Where is my money going?', 'Food ₹4,200 · Travel ₹2,520 · Shopping ₹1,680'],
  ['Show my recent expenses', 'Today   Lunch   ₹120\nYesterday   Metro   ₹60\nYesterday   Groceries   ₹540'],
  ['How much have I spent this month?', 'You’ve recorded ₹8,400 this month across three categories.'],
  [
    'Why did my spending increase?',
    'You spent ₹900 more than last month. Travel rose by ₹700 and food rose by ₹200.',
  ],
]
const payment = ['UPI alert received', 'Payment identified', 'Expense recorded', 'Overview updated']
const subscriptionSamples = [
  { name: 'Mobile plan', amount: 570, period: 'monthly' },
  { name: 'Streaming', amount: 299, period: 'monthly' },
  { name: 'Gym', amount: 1500, period: 'yearly' },
] as const
const flows = [
  [
    'Offline',
    'Your entries → Local ledger → Budgets and Zeno AI',
    'Expenses, accounts and budgets stay in local storage. Zeno AI can analyse those records on the device.',
  ],
  [
    'Online',
    'Sign-in → Account service → Access check',
    'Google or email sign-in and premium entitlement checks need a connection. Update checks also use the internet. Your ledger stays local.',
  ],
  [
    'Optional',
    'Your consent → Analytics or diagnostics',
    'PostHog receives selected usage events and Sentry receives scrubbed crash diagnostics only when you enable each one. Android handles voice recognition separately.',
  ],
]

function Demo({ feature: f, step, setStep }: { feature: Feature; step: number; setStep: (value: number) => void }) {
  const [budget, setBudget] = useState(12000)
  const [amount, setAmount] = useState('60')
  const [category, setCategory] = useState('Food & Drinks')
  const [saved, setSaved] = useState(false)
  const [selectedSubscriptions, setSelectedSubscriptions] = useState<string[]>(subscriptionSamples.map((item) => item.name))
  const started = useRef(false)
  const complete = useRef(false)
  function interact(done = true) {
    if (!started.current) track('interactive_demo_started', { source: f.slug })
    started.current = true
    if (done && !complete.current) track('interactive_demo_completed', { source: f.slug })
    if (done) complete.current = true
  }
  const percent = Math.round(840000 / budget)
  const over = budget < 8400
  const monthlySubscriptions = Math.round(subscriptionSamples.reduce(
    (total, item) => total + (selectedSubscriptions.includes(item.name) ? item.amount / (item.period === 'yearly' ? 12 : 1) : 0),
    0,
  ))
  return (
    <div className="trial">
      <small>Interactive demo / Sample data only</small>
      {f.media === 'transactions' && (
        <>
          <div className="sequence">
            {payment.map((label, i) => (
              <button
                key={label}
                aria-pressed={step === i}
                onClick={() => {
                  setStep(i)
                  interact(i === 3)
                }}
              >
                {i + 1}. {label}
              </button>
            ))}
          </div>
          <div className="response" aria-live="polite" key={step}>
            {
              [
                '₹120 paid to Lake Café via UPI',
                'Eligible debit · Lake Café · ₹120',
                '+ ₹120 expense · Food & Drinks',
                'Daily spend   ₹315 → ₹435',
              ][step]
            }
          </div>
          <button
            className="go"
            onClick={() => {
              setStep((step + 1) % 4)
              interact(step === 2)
            }}
          >
            {step === 3 ? 'Replay' : 'Next step →'}
          </button>
        </>
      )}
      {f.media === 'quick' &&
        (saved ? (
          <div role="status" className="response">
            ✓ {money(Number(amount))} saved to {category} in this demo.
            <button
              className="go"
              onClick={() => {
                setSaved(false)
                setAmount('60')
                setCategory('Food & Drinks')
              }}
            >
              Reset demo
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setSaved(true)
              interact()
            }}
            onChange={() => interact(false)}
          >
            <label>
              Sample amount (₹)
              <input
                type="number"
                required
                min="1"
                max="99999"
                inputMode="numeric"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <label>
              Category
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {['Food & Drinks', 'Shopping', 'Travel', 'Health', 'Entertainment'].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <div className="choices">
              <button
                type="button"
                onClick={() => {
                  setAmount('')
                  setCategory('Food & Drinks')
                }}
              >
                Clear
              </button>
              <button className="go">Save sample</button>
            </div>
          </form>
        ))}
      {f.media === 'ai' && (
        <>
          <div className="choices">
            {prompts.map(([q], i) => (
              <button
                key={q}
                aria-pressed={i === step}
                onClick={() => {
                  setStep(i)
                  interact()
                }}
              >
                {q}
              </button>
            ))}
          </div>
          <div key={step} className="response" aria-live="polite">
            <img alt="" width="48" height="48" src="/img/mascot.webp" />
            {prompts[step][1]}
            {step === 0 && <div className="breakdown" />}
          </div>
        </>
      )}
      {f.media === 'budget' && (
        <div className={over ? 'over' : ''}>
          <label>
            Monthly limit <strong>{money(budget)}</strong>
            <input
              type="range"
              min="4000"
              max="20000"
              step="100"
              value={budget}
              aria-valuetext={money(budget)}
              onChange={(e) => {
                setBudget(+e.target.value)
                interact()
              }}
            />
          </label>
          <div className="response" aria-live="polite">
            {money(8400)} spent / {percent}%
            <div className="meter">
              <div style={{ width: Math.min(100, percent) + '%' }} />
            </div>
            <b>
              {money(Math.abs(budget - 8400))} {over ? 'over budget' : 'remaining'}
            </b>
          </div>
        </div>
      )}
      {f.media === 'weekly' && (
        <>
          <div className="choices">
            {flows.map(([label], i) => (
              <button
                key={label}
                aria-pressed={step === i}
                onClick={() => {
                  setStep(i)
                  interact()
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="response" key={step} aria-live="polite">
            {flows[step][1]}
            <p>{flows[step][2]}</p>
            <a href="/privacy">Read the privacy policy →</a>
          </div>
        </>
      )}
      {f.media === 'subscriptions' && (
        <>
          <div className="sequence">
            {subscriptionSamples.map((item) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={selectedSubscriptions.includes(item.name)}
                onClick={() => {
                  setSelectedSubscriptions((current) => current.includes(item.name)
                    ? current.filter((name) => name !== item.name)
                    : [...current, item.name])
                  interact()
                }}
              >
                <span>{item.name} / {item.period}</span>
                <strong>{money(item.amount)}</strong>
              </button>
            ))}
          </div>
          <div className="response" aria-live="polite">
            Estimated monthly cost: <strong>{money(monthlySubscriptions)}</strong>
            <p>Sample amounts only. This estimate divides the yearly item by 12; the app calendar shows actual renewal dates.</p>
          </div>
        </>
      )}
    </div>
  )
}

function Related({ ids }: { ids: readonly number[] }) {
  return (
    <div className="related">
      {ids.map((i) => (
        <a
          key={i}
          href={'/features/' + features[i].slug}
          onClick={() => track('related_feature_clicked', { source: features[i].slug })}
        >
          {features[i].name} ↗
        </a>
      ))}
    </div>
  )
}

function FeatureStory({ feature: f }: { feature: Feature }) {
  const [step, setStep] = useState(0)
  useEffect(() => track('feature_page_viewed', { source: f.slug }), [f])
  return (
    <>
      <section className="spread">
        <div>
          <a className="kicker" href="/features">
            Features / {f.name}
          </a>
          <h1>{f.heading}</h1>
          <p>{f.description}</p>
          <div className="actions">
            <Button href="/#waitlist">Join the Waitlist</Button>
            <a href="#demo">Try the demo ↓</a>
          </div>
        </div>
        <Device feature={f} eager />
      </section>
      <section id="demo" className="spread story">
        <Device feature={f} video={f.media === 'weekly' ? undefined : '/media/zeno/' + f.media + '.mp4'}
          note={f.media === 'transactions' ? payment[step] : undefined} />
        <div>
          <h2>{f.problem}</h2>
          <p>{f.story}</p>
          <ol>
            {f.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <Demo feature={f} step={step} setStep={setStep} />
        </div>
      </section>
      <section className="reading">
        <h2>Common questions</h2>
        {f.questions.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
        <Related ids={f.related} />
        <a href={'/blog/' + guides[f.guide].slug}>{guides[f.guide].heading} →</a>
      </section>
    </>
  )
}

function FeatureIndex() {
  const [index, choose] = useState(0)
  return (
    <>
      <section className="spread">
        <div>
          <small>Zeno Finance / Features</small>
          <h1>From payment to pattern.</h1>
          <p>Explore the tools inside Zeno for Android.</p>
          <div className="picker">
            {features.map((f, i) => (
              <button key={f.slug} aria-pressed={index === i} onClick={() => choose(i)}>
                {f.name}
                <span>0{i + 1}</span>
              </button>
            ))}
          </div>
          <a href={'/features/' + features[index].slug}>Explore {features[index].name} →</a>
        </div>
        <Device key={index} feature={features[index]} eager />
      </section>
      {features.map((f, i) => (
        <section key={f.slug} className={'spread chapter ' + (i % 2 ? '' : 'reverse')}>
          <div>
            <small>
              0{i + 1} / {f.name}
            </small>
            <h2>{f.heading}</h2>
            <p>{f.description}</p>
            <a href={'/features/' + f.slug}>Explore {f.name} →</a>
          </div>
          <Device feature={f} video={f.media === 'weekly' ? undefined : '/media/zeno/' + f.media + '.mp4'} />
        </section>
      ))}
    </>
  )
}

function Blog({ slug }: { slug?: string }) {
  const article = guides.find((g) => g.slug === slug)
  if (!article)
    return (
      <section className="journal">
        <small>Zeno Finance / Blog</small>
        <h1>Everyday money guides</h1>
        {guides.map((g) => (
          <a key={g.slug} href={'/blog/' + g.slug}>
            <h2>{g.heading} ↗</h2>
            <p>{g.description}</p>
          </a>
        ))}
      </section>
    )
  return (
    <article className="reading">
      <a className="kicker" href="/blog">
        ← All guides
      </a>
      <h1>{article.heading}</h1>
      <small>
        By Zeno Finance / Updated <time dateTime="2026-12-13">13 December 2026</time>
      </small>
      <p>{article.intro}</p>
      {article.sections.map(([title, body], i) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
          {i === 0 && article === guides[0] && (
            <p className="sources">
              Google Pay Help on{' '}
              <a href="https://support.google.com/pay/india/answer/7430307?hl=en">transaction history</a> and{' '}
              <a href="https://support.google.com/pay/india/answer/9739577?hl=en-IN">
                matching your statement
              </a>
              .
            </p>
          )}
        </section>
      ))}
      <Related ids={article.related} />
      <a href={'/blog/' + guides.find((g) => g !== article)?.slug}>
        Read next · {guides.find((g) => g !== article)?.heading} →
      </a>
    </article>
  )
}

export function Product() {
  const { path } = useRouter()
  const slug = path.split('/')[2]
  const feature = features.find((f) => f.slug === slug)
  return (
    <>
      <PageMeta title={path} />
      <Navbar />
      <main
        className="product"
        onClick={(e) => {
          if ((e.target as Element).closest('a[href="/#waitlist"]'))
            track('waitlist_clicked', { source: path })
        }}
      >
        {path === '/features' ? (
          <FeatureIndex />
        ) : feature ? (
          <FeatureStory feature={feature} />
        ) : (
          <Blog slug={slug} />
        )}
        <section className="endcap">
          <h2>Get early access to Zeno.</h2>
          <p>Get an email when early access opens.</p>
          <Button href="/#waitlist" size="lg">
            Join the Waitlist
          </Button>
        </section>
      </main>
      <Footer />
    </>
  )
}
