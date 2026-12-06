import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Globe,
  PanelRightOpen,
  ScanLine,
  Settings2,
  LockKeyhole,
  ShieldCheck,
  ScanEye,
  MousePointer2,
  Search,
  Download,
} from 'lucide-react';
import { Logo, IconButton, Empty } from './primitives';
import { Pixie } from '../graphics/Pixie';
import type { Preferences } from '../core/preferences';
import { installed, request, pageOrigin, type Replies, type Route } from '../core/messaging';
import { report, emit } from '../core/events';
export function Compact({ panel, p }: { panel: boolean; p: Preferences }) {
  const [domain, setDomain] = useState('Current tab'),
    [summary, setSummary] = useState<Replies['page.inspect'] | null>(null),
    [busy, setBusy] = useState(false),
    [windowId, setWindowId] = useState<number>();
  const revision = useRef(0);
  useEffect(() => {
    if (!installed()) return;
    let live = true;
    let activeTab: number | undefined;
    const update = () => {
      const token = ++revision.current;
      setSummary(null);
      void chrome.tabs
        .query({ active: true, currentWindow: true })
        .then(([tab]) => {
          if (live && revision.current === token) {
            activeTab = tab?.id;
            setWindowId(tab?.windowId);
            setDomain(pageOrigin(tab?.url)?.split('//')[1] ?? 'Page access required');
          }
        })
        .catch(report);
    };
    update();
    const changed = (id: number, info: chrome.tabs.OnUpdatedInfo) => {
      if (id === activeTab && (info.status === 'loading' || info.url)) update();
    };
    chrome.tabs.onActivated.addListener(update);
    chrome.tabs.onUpdated.addListener(changed);
    return () => {
      live = false;
      revision.current = -1;
      chrome.tabs.onActivated.removeListener(update);
      chrome.tabs.onUpdated.removeListener(changed);
    };
  }, []);
  const open = (route: Route) => {
    if (installed()) void request({ type: 'workspace.open', route }).catch(report);
    else window.open('/#' + encodeURIComponent(route), '_blank', 'noopener');
  };
  const inspect = async () => {
    const token = revision.current;
    setBusy(true);
    try {
      const info = await request({ type: 'page.inspect' });
      if (token !== revision.current) return;
      setSummary(info);
      setDomain(info.domain);
      emit('pose', 'curious');
    } catch (err) {
      if (token !== revision.current) return;
      report(err);
      emit('pose', 'permission');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={'compact-app ' + (panel ? 'panel-app' : 'popup-app')}>
      <header>
        <Logo />
        <div>
          <IconButton label="Open settings" onClick={() => open('Settings')}>
            <Settings2 size={18} />
          </IconButton>
          <IconButton label="Open dashboard" onClick={() => open('Overview')}>
            <ArrowUpRight size={18} />
          </IconButton>
        </div>
      </header>
      <main>
        <div className="compact-hero">
          <div>
            <div className="hero-label">{panel ? 'SIDE PANEL' : 'QUICK ACCESS'}</div>
            <h1>Image workspace</h1>
            <p>Every pixel. Original quality.</p>
          </div>
          <Pixie p={p} compact />
        </div>
        <section className="panel">
          <div className="section-title">
            <h2>
              <Globe size={15} />
              Active page
            </h2>
          </div>
          <b className="domain">{domain}</b>
          {summary && (
            <p role="status">
              {summary.images} HTML image elements · {summary.title || summary.domain}
            </p>
          )}
          <button
            className="primary w-full"
            disabled={busy || !installed()}
            onClick={() => void inspect()}
          >
            <ScanLine size={15} />
            {busy ? 'Reading page…' : 'Read page summary'}
          </button>
        </section>
        <section className="panel">
          <div className="section-title">
            <h2>Scan tools</h2>
            <small>
              <LockKeyhole size={11} />
              Part 2
            </small>
          </div>
          <div className="compact-tools">
            {[
              [ScanLine, 'Quick scan'],
              [Search, 'Deep scan'],
              [ScanEye, 'Original Hunt'],
              [MousePointer2, 'Pick mode'],
            ].map(([I, label]) => {
              const Icon = I as typeof Search;
              return (
                <button key={String(label)} disabled>
                  <Icon size={15} />
                  {String(label)}
                </button>
              );
            })}
          </div>
        </section>
        {panel && (
          <section className="panel">
            <h2>Session gallery</h2>
            <Empty title="No scan session">Discovered images will appear here in Part 2.</Empty>
            <button className="w-full" disabled>
              <Download size={14} />
              Download selection · Part 3
            </button>
          </section>
        )}
        <div className="compact-actions">
          {!panel && (
            <button
              disabled={!installed() || windowId === undefined}
              onClick={() => {
                if (windowId !== undefined) void chrome.sidePanel.open({ windowId }).catch(report);
              }}
            >
              <PanelRightOpen size={15} />
              Open side panel
            </button>
          )}
          <button onClick={() => open('Overview')}>
            Dashboard
            <ArrowUpRight size={15} />
          </button>
        </div>
      </main>
      <footer>
        <ShieldCheck size={12} />
        Local workspace<span>v1.0.0</span>
      </footer>
    </div>
  );
}
