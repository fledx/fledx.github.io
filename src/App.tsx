import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bike,
  ClipboardList,
  Code2,
  Shield,
  Wrench,
  X,
} from 'lucide-react';
import { resolveStandaloneApp, withBasePath, type FledxAppMode } from './utils/appRouting.ts';
import { StartupShell } from './components/StartupShell.tsx';
import { classifyStartupFailure } from './utils/startupResilience.ts';
import { FledxLanguageProvider } from './hooks/useFledxLanguage.tsx';

const AdminPanel = lazy(() => import('./components/AdminPanel.tsx'));
const DeploymentAndCodeHub = lazy(() => import('./components/DeploymentAndCodeHub.tsx'));
const FormsApp = lazy(() => import('./components/FormsApp.tsx'));
const RiderMobileApp = lazy(() => import('./components/RiderMobileApp.tsx'));
const MechanicPortal = lazy(() => import('./components/MechanicPortal.tsx'));

class AppErrorBoundary extends Component<
  { children: React.ReactNode; appLabel: string; appIconSrc: string },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode; appLabel: string; appIconSrc: string }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      const failure = classifyStartupFailure(this.state.error);
      return (
        <StartupShell
          appLabel={this.props.appLabel}
          appIconSrc={this.props.appIconSrc}
          failure={failure}
          onRetry={() => {
            if (failure.kind === 'chunk_reload') {
              window.location.reload();
              return;
            }
            this.setState({ hasError: false, error: null });
          }}
        />
      );
    }
    return this.props.children;
  }
}

export type AppMode = FledxAppMode;

const APPS_META: Record<
  AppMode,
  {
    label: string;
    shortName: string;
    manifestKey: string;
    icon: React.ComponentType<{ className?: string }>;
    logo: string;
    path: string;
  }
> = {
  rider: {
    label: 'FLEDX Rider App',
    shortName: 'FLEDX Rider',
    manifestKey: 'rider',
    icon: Bike,
    logo: '/rider/icons/rider-192.png',
    path: '/rider/',
  },
  mechanic: {
    label: 'FLEDX Mechanic App',
    shortName: 'FLEDX Mech',
    manifestKey: 'mechanic',
    icon: Wrench,
    logo: '/mechanic/icons/mechanic-192.png',
    path: '/mechanic/',
  },
  forms: {
    label: 'FLEDX Fleet Forms',
    shortName: 'FLEDX Forms',
    manifestKey: 'forms',
    icon: ClipboardList,
    logo: '/forms/icons/forms-192.png',
    path: '/forms/',
  },
  admin: {
    label: 'FLEDX Admin Panel',
    shortName: 'FLEDX Admin',
    manifestKey: 'admin',
    icon: Shield,
    logo: '/admin/icons/admin-192.png',
    path: '/admin/',
  },
  code: {
    label: 'FLEDX Code Hub',
    shortName: 'FLEDX Admin',
    manifestKey: 'admin',
    icon: Code2,
    logo: '/admin/icons/admin-192.png',
    path: '/code/',
  },
};

export default function App() {
  const [resolved, setResolved] = useState<{ app: AppMode; mechDefaultTab: 'dashboard' | 'oil' }>(() =>
    resolveStandaloneApp(window.location.pathname, window.location.hash, window.location.search)
  );
  const currentApp = resolved.app;
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const handleUrlChange = () => {
      setResolved(
        resolveStandaloneApp(window.location.pathname, window.location.hash, window.location.search)
      );
    };
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, []);

  useEffect(() => {
    const meta = APPS_META[currentApp] || APPS_META.rider;
    const base = import.meta.env.BASE_URL || '/';
    document.title = `${meta.label} — FLEDX`;

    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]') as HTMLMetaElement | null;
    if (appleTitle && appleTitle.content !== meta.shortName) {
      appleTitle.content = meta.shortName;
    }

    const ensureLink = (rel: string, href: string, type?: string, crossOrigin?: string) => {
      let el = document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
      if (!el) {
        el = document.createElement('link');
        el.rel = rel;
        document.head.appendChild(el);
      }
      if (type && el.type !== type) el.type = type;
      if (crossOrigin) {
        if (el.getAttribute('crossorigin') !== crossOrigin) {
          el.setAttribute('crossorigin', crossOrigin);
        }
      } else {
        el.removeAttribute('crossorigin');
      }
      if (el.getAttribute('href') !== href) {
        el.href = href;
      }
    };

    ensureLink('manifest', withBasePath(`/${meta.manifestKey}/manifest.webmanifest`, base), undefined, 'use-credentials');
    ensureLink('apple-touch-icon', withBasePath(`/${meta.manifestKey}/icons/${meta.manifestKey}-180.png`, base));
    ensureLink('icon', withBasePath(`/${meta.manifestKey}/icons/${meta.manifestKey}.svg`, base), 'image/svg+xml');
  }, [currentApp]);

  const activeMeta = APPS_META[currentApp] || APPS_META.rider;

  return (
    <FledxLanguageProvider>
      <div className="relative min-h-screen bg-[#F5F7FA] text-[#102139] overflow-x-clip">
        {gmpQuotaExceeded && (
          <div className="sticky top-0 z-[100] bg-amber-50 border-b border-amber-300 px-4 py-2 text-xs text-amber-950 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
              <span className="truncate">
                Google Maps daily demo quota or key check reached — interactive fleet map fallback remains active.{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline"
                >
                  Upgrade or resolve quota
                </a>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setGmpQuotaExceeded(false)}
              className="p-1 rounded hover:bg-amber-200/70 text-amber-900 shrink-0"
              aria-label="Dismiss Google Maps notice"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {/* Strictly Isolated 4-App Container (Rider, Admin, Forms, Unified Mechanic) */}
        <AppErrorBoundary appLabel={activeMeta.label} appIconSrc={activeMeta.logo}>
          <Suspense
            fallback={
              <StartupShell
                appLabel={activeMeta.label}
                appIconSrc={activeMeta.logo}
                statusMessage={`Loading ${activeMeta.label}...`}
                onRetry={() => window.location.reload()}
              />
            }
          >
            {currentApp === 'forms' && <FormsApp />}
            {currentApp === 'admin' && <AdminPanel />}
            {currentApp === 'mechanic' && <MechanicPortal defaultTab={resolved.mechDefaultTab} />}
            {currentApp === 'code' && <DeploymentAndCodeHub />}
            {currentApp === 'rider' && <RiderMobileApp />}
          </Suspense>
        </AppErrorBoundary>
      </div>
    </FledxLanguageProvider>
  );
}
