import { lazy, Suspense, useEffect, type ComponentType } from 'react'
import { Faq } from './components/faq/Faq'
import { StillQuestions } from './components/faq/StillQuestions'
import { BenefitsSlider } from './components/feature-sections/BenefitsSlider'
import { FeatureOverview } from './components/feature-sections/FeatureOverview'
import { ShowcasePinned } from './components/feature-sections/ShowcasePinned'
import { Footer } from './components/footer/Footer'
import { Hero } from './components/hero/Hero'
import { Navbar } from './components/navigation/Navbar'
import { Premium } from './components/premium-section/Premium'
import { FinalCta } from './components/waitlist/FinalCta'
import { refreshOnLoad } from './lib/motion'
import { PageMeta, RouterProvider, useRouter } from './lib/router'
import { ContactSupport } from './pages/ContactSupport'
import { DeleteAccount } from './pages/DeleteAccount'
import { PrivacyPolicy } from './pages/PrivacyPolicy'
import { ResearchOnboarding } from './pages/ResearchOnboarding'
import { TermsOfUse } from './pages/TermsOfUse'
import { CookiePolicy } from './pages/CookiePolicy'

import { Product } from './pages/Product'
import { seoPages } from './config/seo'

// Founder stories stay local until Sahil approves the first-person drafts.
const founderModules = import.meta.env.DEV ? import.meta.glob('./pages/FounderJournal.tsx') : {}
const founderLoader = founderModules['./pages/FounderJournal.tsx'] as
  | (() => Promise<{ default: ComponentType }>)
  | undefined
const FounderJournal = founderLoader ? lazy(founderLoader) : null

function LandingPage() {
  useEffect(() => refreshOnLoad(), [])

  return (
    <>
      <PageMeta
        title="Zeno — Stop Guessing Where Your Money Goes"
        description="Track expenses, understand your spending, and make better money decisions with Zeno. Local-first personal finance with on-device AI."
      />
      <a
        href="#features"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-5 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      <Navbar />
      <main>
        <Hero />
        <FeatureOverview />
        <ShowcasePinned />
        <BenefitsSlider />
        <Premium />
        <Faq />
        <StillQuestions />
        <FinalCta />
      </main>
      <Footer />
    </>
  )
}

function Routes() {
  const { path } = useRouter()

  switch (path) {
    case '/privacy':
      return <PrivacyPolicy />
    case '/terms':
      return <TermsOfUse />
    case '/cookies':
      return <CookiePolicy />
    case '/support':
      return <ContactSupport />
    case '/delete-account':
      return <DeleteAccount />
    case '/research':
      return <ResearchOnboarding />
    case '/':
      return <LandingPage />
    default:
      if (FounderJournal && path.startsWith('/blog/') && !seoPages[path]) {
        return <Suspense fallback={<main className="min-h-screen" />}><FounderJournal /></Suspense>
      }
      return seoPages[path] ? <Product key={path}/> : <main className="p-24"><h1>Page not found</h1><a href="/">Return home</a></main>
  }
}

export default function App({ initialPath }: { initialPath?: string } = {}) {
  return (
    <RouterProvider initialPath={initialPath}>
      <Routes />
    </RouterProvider>
  )
}

