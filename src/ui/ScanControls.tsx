import { useEffect, useState } from 'react';
import {
  ScanLine,
  SlidersHorizontal,
  ListFilter,
  Square,
  Pause,
  Play,
  LoaderCircle,
  CheckCircle2,
  CircleAlert,
} from 'lucide-react';
import { installed, request, pageOrigin } from '../core/messaging';
import { emit, report } from '../core/events';
import {
  instructions,
  modes,
  scanDefaults,
  type Mode,
  type Options,
  type Session,
} from '../discovery/model';
import { Range, Select, Toggle } from './primitives';
import { adapterFor } from '../discovery/adapters';
import { scanOptions } from '../discovery/contracts';
import { adapters as platforms } from '../discovery/adapters';
type Source = { id: number; url: string; title: string };
function readOptions(): Options {
  try {
    return scanOptions.parse({
      ...scanDefaults,
      ...JSON.parse(localStorage.getItem('discovery-options') ?? '{}'),
    });
  } catch {
    return scanDefaults;
  }
}
export function ScanControls({
  initial = 'Quick Scan',
  compact = false,
  onStart,
}: {
  initial?: Mode;
  compact?: boolean;
  onStart: (id: string) => void;
}) {
  const [mode, setMode] = useState<Mode>(initial),
    [options, setOptions] = useState<Options>(readOptions),
    [sites, setSites] = useState<Source[]>([]),
    [activeId, setActiveId] = useState<number>(),
    [ids, setIds] = useState<number[]>([]),
    [link, setLink] = useState(''),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (!installed()) return;
    let current = true;
    const load = () =>
      void Promise.all([
        chrome.tabs.query({}),
        chrome.tabs.query({ active: true, lastFocusedWindow: true }),
      ])
        .then(([tabs, active]) => {
          if (!current) return;
          const viable = tabs
            .filter((t) => t.id !== undefined && pageOrigin(t.url))
            .sort(
              (a, b) =>
                Number(b.active) - Number(a.active) ||
                (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0),
            )
            .map((t) => ({ id: t.id!, url: t.url!, title: t.title || new URL(t.url!).hostname }));
          setSites(viable);
          setActiveId(active[0]?.id);
          setIds((old) => {
            const kept = old.filter((id) => viable.some((t) => t.id === id));
            return kept.length ? kept : viable[0] ? [viable[0].id] : [];
          });
        })
        .catch(report);
    load();
    chrome.tabs.onActivated.addListener(load);
    chrome.tabs.onRemoved.addListener(load);
    chrome.tabs.onUpdated.addListener(load);
    return () => {
      current = false;
      chrome.tabs.onActivated.removeListener(load);
      chrome.tabs.onRemoved.removeListener(load);
      chrome.tabs.onUpdated.removeListener(load);
    };
  }, [refresh]);
  const change = (patch: Partial<Options>) => {
    const next = { ...options, ...patch };
    setOptions(next);
    localStorage.setItem('discovery-options', JSON.stringify(next));
  };
  const originFor = (url: string) => {
    const origin = pageOrigin(url);
    if (!origin) throw new Error('Enter an HTTP or HTTPS page URL.');
    return origin + '/*';
  };
  async function allowTabs() {
    try {
      if (!(await chrome.permissions.request({ permissions: ['tabs'] })))
        throw new Error('Tab selection requires permission to list your open tabs.');
      setRefresh((r) => r + 1);
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }
  const useActive = compact && mode !== 'Multi-Tab Scan' && mode !== 'Link Scan';
  const chosen = sites.filter((t) => (useActive ? t.id === activeId : ids.includes(t.id)));
  async function launch() {
    setBusy(true);
    setError('');
    try {
      if (!installed()) throw new Error('Load Pixora in Chrome or Brave to scan a webpage.');
      const tabIds = useActive
        ? activeId === undefined
          ? []
          : [activeId]
        : mode === 'Multi-Tab Scan'
          ? ids
          : ids.slice(0, 1);
      const selected = chosen.filter((t) => tabIds.includes(t.id));
      if (mode === 'Link Scan' || mode === 'Multi-Tab Scan' || mode === 'Network Scan') {
        const origins =
          mode === 'Link Scan'
            ? [originFor(link)]
            : [...new Set(selected.map((t) => originFor(t.url)))];
        if (!origins.length) throw new Error('Choose an accessible webpage first.');
        const ok = await chrome.permissions.request({
          origins,
          ...(mode === 'Network Scan' ? { permissions: ['webRequest' as const] } : {}),
        });
        if (!ok)
          throw new Error(
            'Permission declined. Choose another source or grant the requested access.',
          );
      }
      const id = await request({
        type: 'scan.start',
        mode,
        options,
        ...(mode === 'Link Scan'
          ? { url: link }
          : compact && mode !== 'Multi-Tab Scan'
            ? {}
            : tabIds.length
              ? { tabIds }
              : {}),
      });
      onStart(id);
      emit('pose', mode === 'Original Hunt' ? 'hunting' : 'scanning');
    } catch (e) {
      setError((e as Error).message);
      emit('pose', 'permission');
    } finally {
      setBusy(false);
    }
  }
  const allowSite = async () => {
    try {
      const site = chosen[0];
      if (!site) throw new Error('List open tabs and choose a webpage first.');
      if (!(await chrome.permissions.request({ origins: [originFor(site.url)] })))
        throw new Error('Site access declined.');
      setError('');
      setRefresh((r) => r + 1);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const platform = chosen[0] && adapterFor(new URL(chosen[0].url).hostname);
  return (
    <section className="panel scan-controls" aria-label="Scan controls">
      <div className="scan-form">
        <Select
          label="Scan mode"
          value={mode}
          options={modes}
          onChange={(m) => {
            setMode(m);
            setError('');
          }}
        />
        {mode === 'Link Scan' ? (
          <label className="field">
            <span>Page URL</span>
            <input
              type="url"
              value={link}
              placeholder="https://example.com/gallery"
              onChange={(e) => setLink(e.target.value)}
            />
          </label>
        ) : (
          (!compact || mode === 'Multi-Tab Scan') && (
            <label className="field">
              <span>{mode === 'Multi-Tab Scan' ? 'Source tabs' : 'Source tab'}</span>
              <select
                aria-label="Source tabs"
                multiple={mode === 'Multi-Tab Scan'}
                value={mode === 'Multi-Tab Scan' ? ids.map(String) : String(ids[0] ?? '')}
                onChange={(e) =>
                  setIds([...e.currentTarget.selectedOptions].map((n) => Number(n.value)))
                }
              >
                {!sites.length && <option value="">Choose an accessible webpage</option>}
                {sites.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} · {new URL(t.url).host}
                  </option>
                ))}
              </select>
            </label>
          )
        )}
        <button
          className="primary scan-start"
          disabled={busy || !installed()}
          onClick={() => void launch()}
        >
          {busy ? <LoaderCircle size={16} /> : <ScanLine size={16} />}{' '}
          {busy ? 'Starting…' : 'Start scan'}
        </button>
      </div>
      <p>
        {installed()
          ? instructions[mode]
          : 'Install the extension in Chrome or Brave to scan a webpage.'}
      </p>
      {(!compact || mode === 'Multi-Tab Scan') && mode !== 'Link Scan' && installed() && (
        <div className="scan-access">
          <button className="text-btn" onClick={() => void allowTabs()}>
            <ListFilter size={14} />
            List open tabs
          </button>
          {chosen.length > 0 && (
            <button className="text-btn" onClick={() => void allowSite()}>
              Allow selected site
            </button>
          )}
        </div>
      )}
      <details>
        <summary>
          <SlidersHorizontal size={14} /> Scan settings
        </summary>
        <div className="settings-grid">
          <Range
            label="Image limit"
            min={1}
            max={2000}
            value={options.limit}
            onChange={(limit) => change({ limit })}
          />
          <Range
            label="Duration in seconds"
            min={10}
            max={3600}
            value={options.seconds}
            onChange={(seconds) => change({ seconds })}
          />
          {mode === 'Auto Scroll Scan' && (
            <>
              <Range
                label="Scroll steps"
                min={1}
                max={200}
                value={options.scrolls}
                onChange={(scrolls) => change({ scrolls })}
              />
              <Range
                label="Wait between scrolls (ms)"
                min={200}
                max={5000}
                step={100}
                value={options.wait}
                onChange={(wait) => change({ wait })}
              />
            </>
          )}
          <Toggle
            label="Website and CDN adapters"
            value={options.adapters}
            onChange={(adapters) => change({ adapters })}
          />
          <Toggle
            label="Prefer original source evidence"
            value={options.preserve}
            onChange={(preserve) => change({ preserve })}
          />
          <Toggle
            label="Floating actions during live scans"
            value={options.overlay}
            onChange={(overlay) => change({ overlay })}
          />
        </div>
        <small>
          {options.adapters && !options.disabledAdapters?.includes(platform?.name ?? '')
            ? (platform?.name ?? 'Universal') + ' rules active'
            : 'Universal HTML rules active'}{' '}
          · Bundled rules v1
        </small>
        {options.adapters && (
          <details>
            <summary>Platform adapters</summary>
            <div className="settings-grid">
              {platforms.map((a) => (
                <Toggle
                  key={a.name}
                  label={a.name}
                  value={!options.disabledAdapters?.includes(a.name)}
                  onChange={(enabled) =>
                    change({
                      disabledAdapters: enabled
                        ? (options.disabledAdapters ?? []).filter((n) => n !== a.name)
                        : [...(options.disabledAdapters ?? []), a.name],
                    })
                  }
                />
              ))}
            </div>
          </details>
        )}
      </details>
      {error && (
        <p role="alert" className="scan-error">
          {error}
        </p>
      )}
    </section>
  );
}
export function SessionStatus({ session }: { session: Session }) {
  const running = session.state === 'running';
  const Icon = running ? LoaderCircle : session.state === 'error' ? CircleAlert : CheckCircle2;
  return (
    <div className={'scan-status ' + (running ? 'scanning' : '')}>
      <div role="status">
        <Icon size={17} />
        <strong>{session.paused && running ? 'Paused' : session.state}</strong>
        <span>
          {session.count} {session.count === 1 ? 'image' : 'images'} · {session.mode}
        </span>
      </div>
      {running && (
        <div className="scan-actions">
          {session.mode === 'Auto Scroll Scan' && (
            <button
              onClick={() =>
                void request({
                  type: 'scan.control',
                  id: session.id,
                  action: session.paused ? 'resume' : 'pause',
                }).catch(report)
              }
            >
              {session.paused ? <Play size={14} /> : <Pause size={14} />}{' '}
              {session.paused ? 'Resume' : 'Pause'}
            </button>
          )}
          <button
            onClick={() =>
              void request({ type: 'scan.control', id: session.id, action: 'stop' }).catch(report)
            }
          >
            <Square size={13} />
            Stop scan
          </button>
        </div>
      )}
      {session.targets
        .filter((t) => t.error)
        .map((t) => (
          <small key={t.id}>
            {new URL(t.origin).host} · {t.error}
          </small>
        ))}
    </div>
  );
}
