import { LegalLayout } from '../components/legal/LegalLayout'
import { LegalSections, type LegalSection } from '../components/legal/LegalSections'
import { legalConfig as legal } from '../config/legal'
import { PageMeta } from '../lib/router'

const sections: LegalSection[] = [
  { title: 'Website and app are different', body: 'This policy covers browser storage on https://zeno.sahiltech.app. The Zeno Finance Android app does not use browser cookies. It stores financial records in local SQLite/AsyncStorage and session tokens in hardware-backed SecureStore. Optional PostHog and Sentry app SDKs are controlled by separate in-app consents.' },
  { title: 'Cookies on this website', body: 'The current landing-page source does not set first-party cookies or load a website analytics, advertising, or cookie-consent script. There is no cookie banner or on-site cookie preference control because this source does not use optional website cookies. Hosting or third-party destinations may have their own policies.' },
  { title: 'Session storage: campaign attribution', body: 'The website stores zeno:campaign in sessionStorage for first-touch attribution across navigation within the same tab. It contains UTM source, medium, campaign, and content, content_id or post identifier, and referrer information. It normally clears when the tab session ends.' },
  { title: 'Session storage: research backup', body: 'When you submit research answers, zeno_user_research_backup temporarily saves the submission in sessionStorage, including any email and free-text answers you supplied. It is removed after a successful server response; if submission fails or the endpoint is unavailable, it remains for that tab session.' },
  { title: 'Local storage: onboarding status', body: 'zeno_onboarded_emails stores normalized email addresses associated with completed onboarding or confirmed registration so the site can avoid duplicate submissions and repeat research questions. localStorage persists until you clear site data or the browser removes it.' },
  { title: 'Website services and links', body: 'The site sends waitlist, support, and research submissions to configured Supabase Edge Functions. Its Manrope font is bundled with the site rather than loaded from a third-party font host. External social links or other third-party destinations, when configured, are governed by their own policies. No website PostHog or Sentry script is loaded in this codebase.' },
  { title: 'Your controls', body: 'Use your browser’s site-data settings to inspect or clear localStorage and sessionStorage for zeno.sahiltech.app, and its cookie settings to manage any cookies set by other parties. Clearing onboarding storage may make the site offer research questions again. Browser privacy or private mode may restrict storage; core site content remains readable.' },
  { title: 'Contact and updates', body: 'Last Updated: December 19, 2026. For questions about website storage or to request deletion of submitted backend data, email zeno-support@sahiltech.app or visit https://zeno.sahiltech.app/delete-account.' },
]

export function CookiePolicy() {
  return <LegalLayout title="Cookie Policy" subtitle="The browser storage used by the Zeno Finance website." badge="Website Privacy" breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Legal' }, { label: 'Cookie Policy' }]}>
    <PageMeta title="Cookie Policy | Zeno Finance" description="Website cookies and browser storage used by Zeno Finance, updated December 19, 2026." />
    <p className="mb-8 break-words rounded-2xl border border-violet-soft/25 bg-violet-soft/[0.08] p-5 text-sm leading-relaxed text-white/75">Last Updated: {legal.lastUpdated} · {legal.domain} · {legal.privacyEmail}</p>
    <LegalSections sections={sections} />
  </LegalLayout>
}
