import { features, guides } from './product'

export const seoOrigin = 'https://zeno.sahiltech.app'
export const seoImage = `${seoOrigin}/img/hand-home.webp`

type Metadata = { title: string; description: string; index: boolean; media?: string }
export const seoPages: Record<string, Metadata> = {
  '/features': {
    title: 'Expense Tracking and Budgeting Features | Zeno Finance',
    description:
      'Explore automatic expense tracking, Quick Add, monthly budgets, recurring subscriptions and local spending insights in Zeno Finance for Android.',
    index: true,
    media: 'budget',
  },
  '/blog': {
    title: 'Everyday Expense Tracking Guides | Zeno Finance',
    description:
      'Learn how to keep track of everyday cash and UPI payments with practical examples from Zeno Finance.',
    index: true,
    media: 'weekly',
  },
  ...Object.fromEntries(features.map((f) => ['/features/' + f.slug, { ...f, index: true }])),
  ...Object.fromEntries(
    guides.map((g) => ['/blog/' + g.slug, { ...g, title: g.heading + ' | Zeno Finance', index: true }]),
  ),
  '/': {
    title: 'Expense Tracker App for Android | Zeno Finance',
    description:
      'Track expenses, set budgets, and understand your spending with Zeno Finance, a local-first Android money tracker. Join the early access waitlist.',
    index: true,
  },
  '/privacy': {
    title: 'Privacy Policy | Zeno Finance',
    description:
      'Read how Zeno Finance handles local financial records, optional analytics, Android permissions, and website data in its Privacy Policy v2.0.',
    index: true,
  },
  '/terms': {
    title: 'Terms & Conditions | Zeno Finance',
    description:
      'Read the Zeno Finance Terms & Conditions v2.0 for the Android app, website, local data, subscriptions, and responsible use.',
    index: true,
  },
  '/cookies': {
    title: 'Cookie Policy | Zeno Finance',
    description:
      'Learn which browser storage the Zeno Finance website uses and how to clear campaign, research, and onboarding data in your browser.',
    index: true,
  },
  '/support': {
    title: 'Contact & Support | Zeno Finance',
    description:
      'Contact Zeno Finance for app support, waitlist questions, feedback, or privacy requests through the support form.',
    index: true,
  },
  '/delete-account': {
    title: 'Delete your Zeno Finance account | Zeno Finance',
    description:
      'Request permanent deletion of your Zeno Finance account, authentication profile, and associated server data.',
    index: true,
  },
  '/research': {
    title: 'Early Access Research | Zeno Finance',
    description: 'Tell Zeno Finance what you need from an Android expense tracker.',
    index: false,
  },
} as const

export type SeoPath = string
export function shareImage(path: string) {
  const media = seoPages[path]?.media
  return media ? seoOrigin + '/media/zeno/' + media + '.webp' : seoImage
}

export function seoSchema(path: string) {
  if (!seoPages[path]?.index) return null
  const url = seoOrigin + path
  const name = seoPages[path].title.split(' | ')[0]
  if (path === '/')
    return {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', name: 'Zeno Finance', url },
        { '@type': 'Organization', name: 'Zeno Finance', url, logo: seoOrigin + '/img/mascot.webp' },
        {
          '@type': 'SoftwareApplication',
          name: 'Zeno Finance',
          operatingSystem: 'Android',
          applicationCategory: 'FinanceApplication',
          url,
          description: seoPages[path].description,
        },
      ],
    }
  const parent = path.split('/')[1]
  const items = [['Home', '/']]
  if (path.split('/').length === 3) items.push([parent === 'blog' ? 'Blog' : 'Features', '/' + parent])
  items.push([name, path])
  const article = guides.find((g) => '/blog/' + g.slug === path)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: items.map(([label, item], i) => ({
          '@type': 'ListItem',
          name: label,
          item: seoOrigin + item,
          position: i + 1,
        })),
      },
      ...(article
        ? [
            {
              '@type': 'BlogPosting',
              headline: article.heading,
              author: { '@type': 'Organization', name: 'Zeno Finance', url: seoOrigin + '/' },
              dateModified: '2026-12-13',
              mainEntityOfPage: url,
            },
          ]
        : []),
    ],
  }
}
