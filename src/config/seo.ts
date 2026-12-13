export const seoOrigin = 'https://zeno.sahiltech.app'
export const seoImage = `${seoOrigin}/img/hand-home.webp`

export const seoPages = {
  '/': {
    title: 'Expense Tracker App for Android | Zeno Finance',
    description: 'Track expenses, set budgets, and understand your spending with Zeno Finance, a local-first Android money tracker. Join the early access waitlist.',
    index: true,
  },
  '/privacy': {
    title: 'Privacy Policy | Zeno Finance',
    description: 'Read how Zeno Finance handles local financial records, optional analytics, Android permissions, and website data in its Privacy Policy v2.0.',
    index: true,
  },
  '/terms': {
    title: 'Terms & Conditions | Zeno Finance',
    description: 'Read the Zeno Finance Terms & Conditions v2.0 for the Android app, website, local data, subscriptions, and responsible use.',
    index: true,
  },
  '/cookies': {
    title: 'Cookie Policy | Zeno Finance',
    description: 'Learn which browser storage the Zeno Finance website uses and how to clear campaign, research, and onboarding data in your browser.',
    index: true,
  },
  '/support': {
    title: 'Contact & Support | Zeno Finance',
    description: 'Contact Zeno Finance for app support, waitlist questions, feedback, or privacy requests through the support form.',
    index: true,
  },
  '/research': {
    title: 'Early Access Research | Zeno Finance',
    description: 'Tell Zeno Finance what you need from an Android expense tracker.',
    index: false,
  },
} as const

export type SeoPath = keyof typeof seoPages

export function seoSchema(path: SeoPath) {
  if (path === '/') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Zeno Finance',
      url: `${seoOrigin}/`,
      description: seoPages['/'].description,
    }
  }

  if (path === '/research') return null

  const labels: Record<Exclude<SeoPath, '/' | '/research'>, string> = {
    '/privacy': 'Privacy Policy',
    '/terms': 'Terms & Conditions',
    '/cookies': 'Cookie Policy',
    '/support': 'Contact & Support',
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${seoOrigin}/` },
      { '@type': 'ListItem', position: 2, name: labels[path], item: `${seoOrigin}${path}` },
    ],
  }
}
