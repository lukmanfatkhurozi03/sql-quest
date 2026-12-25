const STORAGE_KEY = 'color-scheme';

export type ResolvedTheme = 'light' | 'dark';

function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredOverride(): ResolvedTheme | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getResolvedTheme(): ResolvedTheme {
  return getStoredOverride() ?? getSystemTheme();
}

export function applyThemeToDom(): ResolvedTheme {
  const override = getStoredOverride();
  const resolved = override ?? getSystemTheme();

  if (typeof document !== 'undefined') {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (meta) {
      meta.content = override ?? 'light dark';
    }
    document.documentElement.classList.toggle('dark', resolved === 'dark');
  }
  return resolved;
}

/**
 * Two-state toggle per Modern Web Guidance:
 * Switches to the opposite of currently rendered scheme.
 * If the target matches OS system preference, removes the stored override so system preference resumes.
 */
export function toggleThemeScheme(): ResolvedTheme {
  const current = getResolvedTheme();
  const target: ResolvedTheme = current === 'dark' ? 'light' : 'dark';
  const system = getSystemTheme();

  try {
    if (target === system) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, target);
    }
  } catch {
    // Still apply visually even if storage is unavailable
    if (typeof document !== 'undefined') {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) meta.content = target;
      document.documentElement.classList.toggle('dark', target === 'dark');
    }
    return target;
  }

  return applyThemeToDom();
}

export function subscribeThemeChanges(onChange: (theme: ResolvedTheme) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const mql = window.matchMedia('(prefers-color-scheme: dark)');
  const handleMedia = () => onChange(applyThemeToDom());
  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      onChange(applyThemeToDom());
    }
  };

  mql.addEventListener('change', handleMedia);
  window.addEventListener('storage', handleStorage);
  return () => {
    mql.removeEventListener('change', handleMedia);
    window.removeEventListener('storage', handleStorage);
  };
}
