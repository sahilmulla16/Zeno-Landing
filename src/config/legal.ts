/** Public metadata shared by the website's legal documents. */
export const legalConfig = {
  productName: 'Zeno Finance',
  developer: 'sahilpvt (Zeno Finance)',
  packageName: 'com.sahilmulla.pocketflow',
  domain: 'https://zeno.sahiltech.app',
  version: 'v2.0',
  lastUpdated: 'December 7, 2026',
  effectiveDate: 'December 7, 2026',
  privacyEmail: 'privacy@zeno.app',
  minimumAge: 18,
  jurisdiction: 'India',
  operator: {
    privacyEmail: 'privacy@zeno.app',
    supportEmail: (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) || 'privacy@zeno.app',
  },
} as const
