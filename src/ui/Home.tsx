import { useState } from 'react';
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  SlidersHorizontal,
  Orbit,
  Layers3,
  ScanLine,
  Palette,
  Activity as Pulse,
  Check,
  Grid2X2,
  ShieldCheck,
  Database,
  Clock3,
  Box,
} from 'lucide-react';
import { Pixie } from '../graphics/Pixie';
import { type Preferences } from '../core/preferences';
import { activity, storageSummary, type Activity } from '../core/db';
import { type Palette as Theme, themes } from '../core/themes';
import { useLive } from './hooks';
import { go } from './routes';
import { vars } from './primitives';
const recent = () => activity.orderBy('id').reverse().limit(5).toArray();
export const formatBytes = (b: number) =>
  b < 1024
    ? b + ' B'
    : b < 1048576
      ? (b / 1024).toFixed(1) + ' KB'
      : (b / 1048576).toFixed(1) + ' MB';
export function useSummary() {
  return useLive(storageSummary, {
    assets: 0,
    downloads: 0,
    sessions: 0,
    collections: 0,
    bytes: 0,
  });
}
export function ActivityList({ all = false }: { all?: boolean }) {
  const records = useLive(all ? allActivity : recent, [] as Activity[]);
  return (
    <div className="activity-list">
      {records.length ? (
        records.map((v) => (
          <div className="activity-row" key={v.id}>
            <span className="activity-symbol">
              {v.kind === 'Appearance' ? (
                <Palette size={15} />
              ) : v.kind === 'Pixie' ? (
                <Orbit size={15} />
              ) : (
                <Pulse size={15} />
              )}
            </span>
            <div>
              <b>{v.title}</b>
              <small>{v.kind}</small>
            </div>
            <time dateTime={new Date(v.time).toISOString()}>
              {new Date(v.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </time>
          </div>
        ))
      ) : (
        <div className="activity-row">
          <span className="activity-symbol">
            <Clock3 size={16} />
          </span>
          <div>
            <b>No activity yet</b>
            <small>Your workspace changes will appear here.</small>
          </div>
        </div>
      )}
    </div>
  );
}
const allActivity = () => activity.orderBy('id').reverse().limit(100).toArray();
export const modules = [
  {
    name: 'Discover',
    sub: 'Find images and inspect their sources.',
    icon: ScanLine,
    key: 'discovery',
  },
  {
    name: 'Studio',
    sub: 'Shape, refine and transform images.',
    icon: SlidersHorizontal,
    key: 'studio',
  },
  { name: 'Vault', sub: 'Organize your visual collections.', icon: Layers3, key: 'vault' },
] as const;
export function CardArt({ kind }: { kind: string }) {
  return (
    <div aria-hidden="true" className={'card-art ' + kind}>
      <div className="art-grid" />
      <div className="art-shape">
        {Array.from({ length: kind === 'studio' ? 19 : 5 }, (_, i) => (
          <i key={i} style={vars({ '--i': i })} />
        ))}
      </div>
    </div>
  );
}
export function ThemeTile({
  t,
  selected,
  onClick,
}: {
  t: Theme;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={'theme-tile ' + (selected ? 'chosen' : '')}
      aria-pressed={selected}
      onClick={onClick}
      style={vars({ '--c1': t.bg, '--c2': t.accent, '--c3': t.secondary, '--cs': t.surface })}
    >
      <span className="theme-land">
        <i />
        <i />
        <i />
        {selected && (
          <b>
            <Check size={12} />
          </b>
        )}
      </span>
      <span>{t.name}</span>
    </button>
  );
}
export function Home({
  p,
  apply,
  openDirectory,
}: {
  p: Preferences;
  apply: (t: Theme) => void;
  openDirectory: () => void;
}) {
  const metrics = useSummary();
  const [art, setArt] = useState(true);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">
            <span className="line" />
            WORKSPACE
          </div>
          <h1>Overview</h1>
        </div>
        <span className="local-chip">
          <i />
          Local workspace
        </span>
      </div>
      <section className={'hero ' + (art ? '' : 'quiet-scene')}>
        <div className="hero-backdrop" />
        <div className="hero-grid" />
        <div className="hero-copy">
          <div className="hero-label">
            <span /> PIXORA DIMENSIONS
          </div>
          <h2>
            Every pixel.
            <br />
            <em>Original quality.</em>
          </h2>
          <p>Your private workspace for visual assets.</p>
          <div className="hero-actions">
            <button className="primary" onClick={() => go('Settings', 'pixie')}>
              <Orbit size={16} />
              Meet Pixie
              <ArrowUpRight size={15} />
            </button>
            <button className="glass-button" onClick={() => go('Settings', 'appearance')}>
              <SlidersHorizontal size={15} />
              Personalize
            </button>
          </div>
        </div>
        <Pixie p={p} />
        <button
          className="scene-label"
          aria-pressed={art}
          title="Toggle landscape lighting"
          onClick={() => setArt(!art)}
        >
          <i />
          Vesper landscape
        </button>
      </section>
      <section className="home-section">
        <div className="section-title">
          <h2>Workspace launchpad</h2>
          <button className="text-btn" onClick={openDirectory}>
            All workspaces <ArrowRight size={14} />
          </button>
        </div>
        <div className="module-grid">
          {modules.map(({ name, sub, icon: Icon, key }) => (
            <button className={'module ' + key} key={name} onClick={() => go(name)}>
              <CardArt kind={key} />
              <div className="module-top">
                <span className="module-icon">
                  <Icon size={20} />
                </span>
                <ArrowUpRight size={16} />
              </div>
              <div className="module-copy">
                <h3>{name}</h3>
                <p>{sub}</p>
              </div>
            </button>
          ))}
        </div>
      </section>
      <div className="home-lower">
        <section className="panel">
          <div className="section-title">
            <h2>
              <Palette size={17} />
              Spectrum themes
            </h2>
            <button className="text-btn" onClick={() => go('Settings', 'appearance')}>
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="theme-strip">
            {[themes[1]!, themes[2]!, themes[14]!, themes[4]!].map((t) => (
              <ThemeTile
                key={t.name}
                t={t}
                selected={t.name === p.theme.name}
                onClick={() => apply(t)}
              />
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="section-title">
            <h2>
              <Pulse size={17} />
              Recent activity
            </h2>
            <button
              className="icon-btn"
              aria-label="View activity history"
              onClick={() => go('History')}
            >
              <ArrowUpRight size={15} />
            </button>
          </div>
          <ActivityList />
        </section>
      </div>
      <div className="status-footer">
        <span>
          <ShieldCheck />
          On-device only
        </span>
        <span>
          <Database />
          {formatBytes(metrics.bytes)} used
        </span>
        <a href="#Discover">{metrics.sessions} scan sessions</a>
        <a href="#Downloads">{metrics.downloads} download jobs</a>
        <a href="#Collections">{metrics.collections} collections</a>
        <span>
          <Box />
          v1.0.0
        </span>
      </div>
    </>
  );
}
export function Statistics() {
  const s = useSummary();
  return (
    <div className="stats-grid">
      {[
        ['Scan sessions', s.sessions],
        ['Download jobs', s.downloads],
        ['Indexed assets', s.assets],
        ['Collections', s.collections],
        ['Local storage', formatBytes(s.bytes)],
      ].map(([label, value]) => (
        <article className="panel stat" key={label}>
          <Grid2X2 size={17} />
          <strong>{value}</strong>
          <span>{label}</span>
        </article>
      ))}
    </div>
  );
}
