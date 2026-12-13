import {
  createContext,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type ReactNode,
} from 'react'
import { shareImage, seoOrigin, seoPages, seoSchema, type SeoPath } from '../config/seo'

interface RouterContextType {
  path: string
  navigate: (to: string, replace?: boolean) => void
}

const RouterContext = createContext<RouterContextType>({
  path: '/',
  navigate: () => {},
})

/** Normalizes a pathname: e.g. '/privacy/' -> '/privacy', empty -> '/' */
function normalizePath(raw: string): string {
  const p = raw.split('?')[0].split('#')[0].replace(/\/+$/, '')
  return p === '' ? '/' : p
}

export function RouterProvider({ children, initialPath = '/' }: { children: ReactNode; initialPath?: string }) {
  const [path, setPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : normalizePath(initialPath),
  )

  useEffect(() => {
    const onPop = () => {
      setPath(normalizePath(window.location.pathname))
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const navigate = (to: string, replace = false) => {
    const target = normalizePath(to)
    if (typeof window !== 'undefined') {
      if (replace) {
        window.history.replaceState({}, '', to)
      } else {
        window.history.pushState({}, '', to)
      }
      setPath(target)
      const hash = to.includes('#') ? to.split('#')[1] : null
      if (hash) {
        const scrollWhenReady = (attempt = 0) => {
          const el = document.getElementById(hash)
          if (el) el.scrollIntoView({ behavior: 'smooth' })
          else if (attempt < 60) requestAnimationFrame(() => scrollWhenReady(attempt + 1))
        }
        requestAnimationFrame(() => scrollWhenReady())
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
  }

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

export function useRouter() {
  return useContext(RouterContext)
}

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  replace?: boolean
}

/**
 * Universal Link: for internal paths like `/privacy` or `/#features`, intercepts and performs client-side navigation.
 * For external URLs (`https://`, `mailto:`), acts as standard HTML anchor.
 */
export function Link({ href, replace = false, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter()

  const isInternal = href.startsWith('/') && !href.startsWith('//')

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (
      !e.defaultPrevented &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      isInternal
    ) {
      e.preventDefault()
      navigate(href, replace)
    }
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

/** Keeps client-side navigation metadata aligned with prerendered HTML. */
export function PageMeta({ title, description }: { title: string; description?: string }) {
  useEffect(() => {
    const rawPath = normalizePath(window.location.pathname)
    const path = (rawPath in seoPages ? rawPath : '/') as SeoPath
    const page = seoPages[path]
    const pageTitle = page?.title ?? title
    const pageDescription = page?.description ?? description
    const canonical = `${seoOrigin}${path === '/' ? '/' : path}`

    const setMeta = (attribute: 'name' | 'property', key: string, value: string) => {
      let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(attribute, key)
        document.head.appendChild(element)
      }
      element.content = value
    }

    document.title = pageTitle
    if (pageDescription) setMeta('name', 'description', pageDescription)
    setMeta('name', 'robots', page.index ? 'index, follow' : 'noindex, follow')
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:site_name', 'Zeno Finance')
    setMeta('property', 'og:title', pageTitle)
    setMeta('property', 'og:description', pageDescription ?? '')
    setMeta('property', 'og:url', canonical)
    setMeta('property', 'og:image', shareImage(path))
    setMeta('property', 'og:image:alt', 'Zeno Finance app expense tracking screen')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', pageTitle)
    setMeta('name', 'twitter:description', pageDescription ?? '')
    setMeta('name', 'twitter:image', shareImage(path))

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = canonical

    const schema = seoSchema(path)
    let script = document.head.querySelector<HTMLScriptElement>('#seo-schema')
    if (schema) {
      if (!script) {
        script = document.createElement('script')
        script.id = 'seo-schema'
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(schema)
    } else {
      script?.remove()
    }
  }, [title, description])

  return null
}
