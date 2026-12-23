import { useCallback, useEffect, useState } from 'react';
import { ROUTE_META, type RoutePath } from '../config/siteConfig';
import { normalizeRoutePath } from '../utils/siteLogic';

function updateMetaTag(selector: string, content: string) {
  const element = document.querySelector<HTMLMetaElement>(selector);
  if (element) {
    element.setAttribute('content', content);
  }
}

export function useRouter() {
  const [currentPath, setCurrentPath] = useState<RoutePath>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizeRoutePath(window.location.pathname);
  });

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const meta = ROUTE_META[currentPath];
    document.title = meta.title;
    updateMetaTag('meta[name="description"]', meta.description);
    updateMetaTag('meta[property="og:title"]', meta.title);
    updateMetaTag('meta[property="og:description"]', meta.description);
    updateMetaTag('meta[name="twitter:title"]', meta.title);
    updateMetaTag('meta[name="twitter:description"]', meta.description);
  }, [currentPath]);

  const navigate = useCallback((to: RoutePath | string) => {
    const [pathPart, hashPart] = to.split('#');
    const nextPath = normalizeRoutePath(pathPart || '/');
    const targetUrl = hashPart ? `${nextPath}#${hashPart}` : nextPath;

    if (window.location.pathname !== nextPath || (hashPart && window.location.hash !== `#${hashPart}`)) {
      window.history.pushState({}, '', targetUrl);
    }

    setCurrentPath(nextPath);

    if (hashPart) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { currentPath, navigate };
}
