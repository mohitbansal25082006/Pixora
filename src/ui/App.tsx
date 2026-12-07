import { lazy, Suspense, useEffect, useState, useRef } from 'react';
import {
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Search,
  BookOpen,
  CheckCircle2,
  TriangleAlert,
  Monitor,
  Settings2,
} from 'lucide-react';

import { defaults, type Preferences } from '../core/preferences';
import { foreground } from '../core/themes';
import { emit, listen, report } from '../core/events';
import { routeNames } from '../core/messaging';
import { useMedia } from './useMedia';
import { routes, routeFromHash } from './routes';
import { Logo, IconButton, vars } from './primitives';
const Home = lazy(() => import('./Home').then((module) => ({ default: module.Home })));
const Discovery = lazy(() => import('./Discovery'));
import { Compact } from './Compact';
const Settings = lazy(() => import('./settings')),
  Tour = lazy(() => import('./Tour')),
  Commands = lazy(() => import('./Palette')),
  Workspaces = lazy(() => import('./Workspaces').then((m) => ({ default: m.Workspaces })));
const path = location.pathname;
const previewSurface = new URLSearchParams(location.search).get('surface');
const popup = path.includes('popup') || previewSurface === 'popup',
  panel = path.includes('sidepanel') || previewSurface === 'sidepanel',
  options = path.includes('options');
function Toaster() {
  const [message, set] = useState<{ message: string; error?: boolean } | null>(null);
  useEffect(() => {
    let id: ReturnType<typeof setTimeout>;
    const off = listen('toast', (msg) => {
      set(msg);
      clearTimeout(id);
      id = setTimeout(() => set(null), msg.error ? 7500 : 2600);
    });
    return () => {
      off();
      clearTimeout(id);
    };
  }, []);
  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      {message && (
        <div className={'toast ' + (message.error ? 'error' : '')}>
          {message.error ? <TriangleAlert size={17} /> : <CheckCircle2 size={17} />}
          <span>{message.message}</span>
          <IconButton label="Dismiss notification" onClick={() => set(null)}>
            <X size={14} />
          </IconButton>
        </div>
      )}
    </div>
  );
}
export default function App() {
  const [p, setPreferences] = useState(defaults);
  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    void import('../core/db')
      .then((db) => {
        if (active) unsubscribe = db.subscribePreferences(setPreferences, report);
      })
      .catch(report);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  const [hash, setHash] = useState(location.hash);
  const route = options && (!hash || hash === '#welcome') ? 'Settings' : routeFromHash();
  const section = hash.split('/')[1] ?? 'appearance';
  const [command, setCommand] = useState<'commands' | 'directory' | null>(null),
    [tour, setTour] = useState(location.hash === '#welcome'),
    [mobile, setMobile] = useState(false);
  const scroller = useRef<HTMLElement>(null),
    mobileMenu = useRef<HTMLDialogElement>(null);
  const narrow = useMedia('(max-width: 780px)'),
    systemMotion = useMedia('(prefers-reduced-motion: reduce)');
  useEffect(() => {
    const sync = () => {
      setHash(location.hash);
      setMobile(false);
      if (location.hash === '#welcome') setTour(true);
      scroller.current?.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useEffect(() => {
    document.title = (popup ? 'Quick access' : panel ? 'Side panel' : route) + ' · Pixora';
  }, [route]);
  useEffect(() => {
    if (narrow && mobile) mobileMenu.current?.showModal();
    else mobileMenu.current?.close();
    document.dispatchEvent(new Event('pixora:modal'));
  }, [narrow, mobile]);
  const change = (patch: Partial<Preferences>, title?: string) => {
    void import('../core/db')
      .then(({ updatePreferences }) =>
        updatePreferences(
          patch,
          title
            ? { title, kind: patch.theme ? 'Appearance' : patch.skin ? 'Pixie' : 'Settings' }
            : undefined,
        ),
      )
      .then(() => {
        if (patch.theme) emit('pose', 'theme');
        if (title) emit('toast', { message: title });
      })
      .catch(report);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.altKey ||
        e.shiftKey ||
        document.querySelector('dialog[open]') ||
        popup ||
        panel
      )
        return;
      if ((e.target as HTMLElement)?.closest('input, select, textarea, [contenteditable="true"]'))
        return;
      if (e.code === (p.shortcut === 'Space' ? 'Space' : 'Key' + p.shortcut)) {
        e.preventDefault();
        setCommand('commands');
      }
      if (e.code === 'KeyB') {
        e.preventDefault();
        if (narrow) setMobile(true);
        else change({ collapsed: !p.collapsed });
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [p.shortcut, p.collapsed, narrow]);
  useEffect(() => {
    performance.mark('pixora-ui-ready');
  }, []);
  const finish = () => {
    setTour(false);
    if (!p.onboarded) change({ onboarded: true }, 'Completed workspace setup');
    if (location.hash === '#welcome') history.replaceState(null, '', '#Overview');
  };
  const t = p.theme,
    contrast = p.contrast,
    light = foreground(t.bg) === '#101016';
  const style = vars({
    '--bg': contrast ? (light ? '#ffffff' : '#050508') : t.bg,
    '--surface': contrast ? (light ? '#f6f6f6' : '#15151a') : t.surface,
    '--text': contrast ? (light ? '#080808' : '#ffffff') : t.text,
    '--border': contrast ? (light ? '#53535b' : '#9e9eac') : t.border,
    '--accent': t.accent,
    '--secondary': t.secondary,
    '--on-accent': foreground(t.accent),
    '--radius': t.radius + 'px',
    '--glow': t.glow,
    '--glass': t.glass * 100 + '%',
    '--blur': t.blur + 'px',
    '--shadow': t.shadow,
    '--angle': t.angle + 'deg',
    '--space': p.spacing + 'px',
    '--row': p.density === 'Compact' ? '30px' : p.density === 'Spacious' ? '43px' : '36px',
    '--scale': p.scale,
    '--font':
      p.font === 'Monospace'
        ? 'ui-monospace, Consolas, monospace'
        : p.font === 'System'
          ? 'system-ui, sans-serif'
          : '"Space Grotesk Variable", "Segoe UI", sans-serif',
    '--duration': Math.round(190 * p.intensity) + 'ms',
  });
  useEffect(() => {
    document.documentElement.style.fontSize = 16 * p.scale + 'px';
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
    document.body.style.backgroundColor = t.bg;
  }, [p.scale, light, t.bg]);
  const sidebar = (drawer = false) => (
    <>
      <div className="brand-row">
        <a href="#Overview" aria-label="Pixora overview">
          <Logo />
        </a>
        {drawer ? (
          <IconButton label="Close navigation" onClick={() => setMobile(false)}>
            <X size={16} />
          </IconButton>
        ) : (
          <IconButton
            label={p.collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => change({ collapsed: !p.collapsed })}
          >
            {p.collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </IconButton>
        )}
      </div>
      <nav aria-label="Workspace navigation">
        {['Workspace', 'Creative tools', 'Library'].map((group) => (
          <div className="nav-group" key={group}>
            <div className="nav-label">{group}</div>
            {routeNames
              .filter((n) => routes[n].group === group)
              .map((n) => {
                const Icon = routes[n].icon;
                return (
                  <a
                    className={'nav-link ' + (n === route ? 'selected' : '')}
                    key={n}
                    href={'#' + encodeURIComponent(n)}
                    aria-current={n === route ? 'page' : undefined}
                    title={n}
                    onClick={() => setMobile(false)}
                  >
                    <Icon size={16} />
                    <span>{n}</span>
                  </a>
                );
              })}
          </div>
        ))}
      </nav>
      <div className="nav-bottom">
        <a
          className={'nav-link ' + (route === 'Settings' ? 'selected' : '')}
          title="Settings"
          href="#Settings"
          onClick={() => setMobile(false)}
        >
          <Settings2 size={16} />
          <span>Settings</span>
        </a>
        <div className="profile">
          <div className="profile-icon">
            <Monitor size={16} />
          </div>
          <div>
            <b>Local workspace</b>
            <small>On this device</small>
          </div>
          <i />
        </div>
      </div>
    </>
  );
  const skeleton = (
    <div className="skeleton" role="status">
      Opening workspace…
    </div>
  );
  return (
    <div
      className={'app ' + (p.collapsed ? 'collapsed' : '')}
      style={style}
      data-motion={systemMotion || p.motion === 'Reduced' || p.intensity === 0 ? 'reduced' : 'full'}
      data-contrast={contrast}
    >
      <a
        className="skip"
        href="#main-content"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector<HTMLElement>('main')?.focus();
        }}
      >
        Skip to content
      </a>
      {popup || panel ? (
        <Compact p={p} panel={panel} />
      ) : (
        <div className="layout">
          {!narrow && <aside className="sidebar">{sidebar()}</aside>}
          {narrow && (
            <dialog
              ref={mobileMenu}
              className="drawer"
              aria-label="Navigation"
              onCancel={() => setMobile(false)}
            >
              {sidebar(true)}
            </dialog>
          )}
          <div className="main-column">
            <header className="topbar">
              <div className="breadcrumb">
                {narrow ? (
                  <IconButton label="Open navigation" onClick={() => setMobile(true)}>
                    <Menu size={18} />
                  </IconButton>
                ) : (
                  <span className="breadcrumb-dot" />
                )}
                <span>Workspace</span>
                <ChevronRight size={12} />
                <b>{route}</b>
              </div>
              <div className="top-actions">
                <button className="command-trigger" onClick={() => setCommand('commands')}>
                  <Search size={15} />
                  <span>Find a command</span>
                  <kbd>Ctrl {p.shortcut}</kbd>
                </button>
                <IconButton label="Open workspace tour" onClick={() => setTour(true)}>
                  <BookOpen size={17} />
                </IconButton>
              </div>
            </header>
            <main tabIndex={-1} id="main-content" ref={scroller}>
              <div className="content" key={route}>
                <Suspense fallback={skeleton}>
                  {route === 'Overview' ? (
                    <Home
                      p={p}
                      apply={(theme) => change({ theme }, 'Applied ' + theme.name)}
                      openDirectory={() => setCommand('directory')}
                    />
                  ) : route === 'Discover' || route === 'Original Hunt' || route === 'Compare' ? (
                    <Discovery route={route} defaultMode={p.scanMode} />
                  ) : route === 'Settings' ? (
                    <Settings p={p} change={change} section={section} tour={() => setTour(true)} />
                  ) : (
                    <Workspaces route={route} />
                  )}
                </Suspense>
              </div>
            </main>
          </div>
        </div>
      )}
      {command && (
        <Suspense fallback={null}>
          <Commands
            directory={command === 'directory'}
            close={() => setCommand(null)}
            tour={() => setTour(true)}
          />
        </Suspense>
      )}
      {tour && (
        <Suspense fallback={null}>
          <Tour p={p} change={change} finish={finish} />
        </Suspense>
      )}
      <Toaster />
    </div>
  );
}
