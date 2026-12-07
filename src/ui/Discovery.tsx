import { useCallback, useState } from 'react';
import {
  ArrowUpRight,
  ChevronRight,
  ScanLine,
  ScanEye,
  Columns2,
  Image as ImageIcon,
} from 'lucide-react';
import { assets, recentSessions } from '../discovery/store';
import {
  formatOf,
  ordered,
  quality,
  type Asset,
  type Variant,
  type Session,
} from '../discovery/model';
import { useLive } from './hooks';
import { ScanControls, SessionStatus } from './ScanControls';
import { Empty, Modal, Range } from './primitives';
import './discovery.css';
export function Preview({ v, name }: { v: Variant; name: string }) {
  const [failed, setFailed] = useState('');
  return failed === v.url ? (
    <span className="missing-preview">
      <ImageIcon size={20} />
      Preview unavailable
    </span>
  ) : (
    <img
      src={v.url}
      alt={name}
      referrerPolicy="no-referrer"
      loading="lazy"
      decoding="async"
      onError={() => setFailed(v.url)}
    />
  );
}
function measurement(v: Variant) {
  return [
    formatOf(v),
    v.width && v.height ? v.width + ' × ' + v.height : 'Dimensions unverified',
    v.bytes ? Math.ceil(v.bytes / 1024) + ' KB' : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
function details(v: Variant) {
  return [
    v.mime,
    v.width && v.height ? ((v.width * v.height) / 1000000).toFixed(2) + ' MP' : null,
    v.bitDepth ? v.bitDepth + '-bit' : null,
    v.frames ? v.frames + (v.frames === 1 ? ' frame' : ' frames') : null,
    v.alpha === true ? 'Transparency' : v.alpha === false ? 'Opaque' : null,
    v.profile,
    v.exif ? 'EXIF present' : null,
  ]
    .filter(Boolean)
    .join(' · ');
}
function Compare({ asset, preserve }: { asset: Asset; preserve: boolean }) {
  const variants = ordered(asset.variants, preserve);
  const [l, left] = useState(0),
    [r, right] = useState(Math.min(1, variants.length - 1)),
    [split, setSplit] = useState(50),
    [slider, setSlider] = useState(false),
    [zoom, setZoom] = useState(1),
    [pan, setPan] = useState([50, 50]);
  const a = variants[l] ?? variants[0]!,
    b = variants[r] ?? variants[0]!;
  function chooser(label: string, n: number, fn: (i: number) => void) {
    return (
      <label className="field">
        <span>{label}</span>
        <select value={n} onChange={(e) => fn(Number(e.target.value))}>
          {variants.map((v, i) => (
            <option value={i} key={v.url}>
              {i + 1}. {measurement(v)} · {v.evidence[0]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const frame = (v: Variant) => (
    <div
      className="compare-frame"
      style={{ transform: 'scale(' + zoom + ')', transformOrigin: pan[0] + '% ' + pan[1] + '%' }}
    >
      <Preview v={v} name={asset.name} />
    </div>
  );
  return (
    <div className="source-compare">
      <div className="compare-pickers">
        {chooser('Left variant', l, left)}
        {chooser('Right variant', r, right)}
      </div>
      <div
        className={'variant-stage ' + (slider ? 'split' : '')}
        onPointerMove={(e) => {
          if (zoom === 1) return;
          const rect = e.currentTarget.getBoundingClientRect();
          setPan([
            (100 * (e.clientX - rect.left)) / rect.width,
            (100 * (e.clientY - rect.top)) / rect.height,
          ]);
        }}
      >
        <div>{frame(a)}</div>
        <div style={slider ? { clipPath: 'inset(0 0 0 ' + split + '%)' } : undefined}>
          {frame(b)}
        </div>
      </div>
      <div className="scan-actions">
        <button aria-pressed={slider} onClick={() => setSlider(!slider)}>
          <Columns2 size={14} />
          {slider ? 'Side by side' : 'Overlay slider'}
        </button>
        <button onClick={() => setZoom(zoom === 1 ? 2 : 1)}>
          {zoom === 1 ? 'Zoom 2×' : 'Fit images'}
        </button>
      </div>
      {slider && (
        <Range label="Comparison split" min={0} max={100} value={split} onChange={setSplit} />
      )}
    </div>
  );
}
function Inspector({
  asset,
  preserve,
  compare,
  onClose,
}: {
  asset: Asset;
  preserve: boolean;
  compare: boolean;
  onClose: () => void;
}) {
  const [comparing, setComparing] = useState(compare);
  const variants = ordered(asset.variants, preserve),
    best = variants.find((v) => v.state === 'decoded');
  return (
    <Modal title={compare ? 'Compare variants' : 'Source inspector'} onClose={onClose} wide>
      <div className="inspector">
        <h3>{asset.name}</h3>
        <p>
          {asset.adapter} ·{' '}
          <a href={asset.page} target="_blank" rel="noreferrer">
            Source page <ArrowUpRight size={13} />
          </a>
        </p>
        {best && (
          <div className="recommendation">
            <ScanEye size={18} />
            <div>
              <b>{quality(best, true)}</b>
              <p>
                Recommended from {variants.filter((v) => v.state === 'decoded').length} decoded{' '}
                {variants.filter((v) => v.state === 'decoded').length === 1
                  ? 'candidate'
                  : 'candidates'}{' '}
                using dimensions{preserve ? ' and original-source evidence' : ''}.{' '}
                {best.evidence.join(' · ')}
              </p>
            </div>
          </div>
        )}
        {comparing ? (
          <Compare asset={asset} preserve={preserve} />
        ) : (
          <>
            <div className="inspector-image">
              <Preview v={best ?? variants[0]!} name={asset.name} />
            </div>
            {variants.length > 1 && (
              <button onClick={() => setComparing(true)}>
                <Columns2 size={15} />
                Compare variants
              </button>
            )}
          </>
        )}
        <h3>Source evidence</h3>
        {variants.map((v) => (
          <article className="evidence" key={v.url}>
            <div>
              <strong>{quality(v, v === best)}</strong>
              <small>
                {measurement(v)}
                {v.status ? ' · HTTP ' + v.status : ''}
              </small>
            </div>
            <span>{v.evidence.join(' · ')}</span>
            {details(v) && <small>{details(v)}</small>}
            {v.sha256 && (
              <details>
                <summary>File fingerprint</summary>
                <code>{v.sha256}</code>
              </details>
            )}
            <a href={v.url} target="_blank" rel="noreferrer" title={v.url}>
              {v.url.startsWith('data:') ? 'Embedded image' : v.url}
              <ArrowUpRight size={13} />
            </a>
          </article>
        ))}
      </div>
    </Modal>
  );
}
export function ResultGallery({
  session,
  compare = false,
  compact = false,
}: {
  session: Session;
  compare?: boolean;
  compact?: boolean;
}) {
  const query = useCallback(
    () => assets.where('sessionId').equals(session.id).toArray(),
    [session.id],
  );
  const rows = useLive(query, [] as Asset[]).filter((a) => a.sessionId === session.id);
  const [filter, setFilter] = useState(''),
    [show, setShow] = useState(compact ? 8 : 36),
    [selected, setSelected] = useState('');
  const asset = rows.find((a) => a.id === selected),
    visible = rows.filter(
      (a) =>
        (
          a.name +
          ' ' +
          a.page +
          ' ' +
          a.format +
          ' ' +
          a.variants.map((v) => v.evidence.join(' ')).join(' ')
        )
          .toLowerCase()
          .includes(filter.toLowerCase()) &&
        (!compare || a.variants.length > 1),
    );
  const variants = rows.flatMap((a) => a.variants);
  const platforms = [...new Set(rows.map((a) => a.adapter).filter((name) => name !== 'Universal'))];
  return (
    <>
      <SessionStatus session={session} />
      {rows.length > 0 && !compact && (
        <>
          <small>
            {variants.length} source variants ·{' '}
            {variants.filter((v) => v.state === 'decoded').length} decoded ·{' '}
            {variants.filter((v) => v.state === 'unavailable').length} unavailable
          </small>
          {platforms.map((name) => {
            const matched = rows.filter(
              (a) =>
                a.adapter === name &&
                a.variants.some((v) => v.evidence.some((e) => e.startsWith(name + ' '))),
            ).length;
            return (
              <small key={name}>
                {name} ·{' '}
                {matched
                  ? matched + ' images matched bundled rules'
                  : 'Universal extraction used on this page'}
              </small>
            );
          })}
          <label className="field gallery-filter">
            <span>Filter results</span>
            <input
              type="search"
              value={filter}
              placeholder="Name, format, domain or source"
              onChange={(e) => setFilter(e.target.value)}
            />
          </label>
        </>
      )}
      {visible.length ? (
        <div className={'result-grid ' + (compact ? 'small' : '')}>
          {visible.slice(0, show).map((a) => {
            const chosen = ordered(a.variants, session.options.preserve)[0]!;
            return (
              <button className="result-card" key={a.id} onClick={() => setSelected(a.id)}>
                <div className="result-photo">
                  <Preview v={chosen} name="" />
                  <span>{a.variants.length}×</span>
                </div>
                <div className="result-text">
                  <strong>{a.name}</strong>
                  <small>
                    {formatOf(chosen)} · {quality(chosen, chosen.state === 'decoded')}
                  </small>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <Empty
          title={
            session.state === 'running'
              ? 'Looking for images'
              : compare
                ? 'No variant pairs'
                : 'No matching images'
          }
        >
          {compare
            ? 'Choose a session with responsive or linked variants.'
            : session.state === 'running'
              ? 'Results appear as the page reports them.'
              : 'Try another mode, source or filter.'}
        </Empty>
      )}
      {visible.length > show && (
        <button onClick={() => setShow(show + 36)}>
          Show more images <ChevronRight size={14} />
        </button>
      )}
      {asset && (
        <Inspector
          asset={asset}
          compare={compare}
          preserve={session.options.preserve}
          onClose={() => setSelected('')}
        />
      )}
    </>
  );
}
export default function Discovery({
  route,
  defaultMode,
}: {
  route: 'Discover' | 'Original Hunt' | 'Compare';
  defaultMode: 'Quick' | 'Deep';
}) {
  const history = useLive(recentSessions, []),
    [id, setId] = useState('');
  const session = history.find((s) => s.id === id) ?? history[0];
  const Icon = route === 'Discover' ? ScanLine : route === 'Compare' ? Columns2 : ScanEye;
  return (
    <div className="discovery">
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE</div>
          <h1>{route}</h1>
          <p>
            {route === 'Compare'
              ? 'Inspect image variants from a saved scan.'
              : route === 'Discover'
                ? 'Find images and trace their sources.'
                : 'Find the highest-quality image you can verify.'}
          </p>
        </div>
        <div className="discovery-icon">
          <Icon size={26} />
        </div>
      </div>
      {route !== 'Compare' && (
        <ScanControls
          initial={
            route === 'Original Hunt'
              ? 'Original Hunt'
              : defaultMode === 'Quick'
                ? 'Quick Scan'
                : 'Deep Scan'
          }
          onStart={setId}
        />
      )}
      <section className="panel session-results">
        <div className="section-title">
          <h2>{route === 'Compare' ? 'Variant pairs' : 'Session gallery'}</h2>
        </div>
        {session ? (
          <>
            <label className="field">
              <span>Scan session</span>
              <select value={session.id} onChange={(e) => setId(e.target.value)}>
                {history.map((s) => (
                  <option value={s.id} key={s.id}>
                    {s.mode} · {new URL(s.targets[0]!.origin).host} ·{' '}
                    {new Date(s.startedAt).toLocaleString()}
                  </option>
                ))}
              </select>
            </label>
            <ResultGallery key={session.id} session={session} compare={route === 'Compare'} />
          </>
        ) : (
          <Empty title="No scan sessions yet">
            {route === 'Compare'
              ? 'Run Original Hunt to collect variant pairs for comparison.'
              : 'Start a scan on an accessible webpage to collect your first images.'}
          </Empty>
        )}
      </section>
    </div>
  );
}
