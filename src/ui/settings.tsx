import { useEffect, useRef, useState } from 'react';
import {
  Activity as Pulse,
  ArrowRight,
  Check,
  Download,
  Eye,
  HardDrive,
  KeyRound,
  Layers3,
  MonitorCog,
  Orbit,
  Paintbrush,
  Palette as Paint,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { themeFile } from '../core/validation';
import { themes, foreground, type Palette } from '../core/themes';
import { skins, graphics, defaults, type Preferences } from '../core/preferences';
import { activity, presets, resetAppearance, saveTheme } from '../core/db';
import { emit, report } from '../core/events';
import { installed, pageOrigin, request } from '../core/messaging';
import { Pixie } from '../graphics/Pixie';
import { ThemeTile, formatBytes, useSummary } from './Home';
import { Modal, Range, Select, Toggle, vars } from './primitives';
import { useLive } from './hooks';
import { go } from './routes';
export type Change = (patch: Partial<Preferences>, title?: string) => void;
export const tabs = [
  ['appearance', 'Appearance', Paint],
  ['pixie', 'Pixie', Orbit],
  ['graphics', 'Graphics', MonitorCog],
  ['access', 'Accessibility', Eye],
  ['local', 'Storage & privacy', ShieldCheck],
] as const;
const readPresets = () => presets.toArray();
function exportTheme(theme: Palette) {
  const data = new Blob([JSON.stringify({ format: 'pixora-theme', version: 1, theme }, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(data);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = (theme.name.replace(/[^a-z0-9-]/gi, '-') || 'spectrum') + '.pixora.json';
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Editor({ base, onClose }: { base: Palette; onClose: () => void }) {
  const [draft, set] = useState<Palette>({ ...base, name: base.name.slice(0, 40) + ' copy' }),
    [saving, setSaving] = useState(false);
  const patch = (v: Partial<Palette>) => set((previous) => ({ ...previous, ...v }));
  return (
    <Modal title="Theme editor" onClose={onClose} wide>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (themes.some((t) => t.name === draft.name.trim())) {
            report(new Error('Choose a custom name for this preset.'));
            return;
          }
          setSaving(true);
          try {
            await saveTheme(draft);
            emit('pose', 'theme');
            emit('toast', { message: 'Custom theme saved' });
            onClose();
          } catch (e) {
            report(e);
          } finally {
            setSaving(false);
          }
        }}
      >
        <div
          className="theme-preview"
          style={{
            background:
              'linear-gradient(' + draft.angle + 'deg,' + draft.bg + ',' + draft.surface + ')',
            color: draft.text,
            borderColor: draft.border,
            borderRadius: draft.radius,
            boxShadow:
              'inset 0 0 45px ' +
              draft.accent +
              Math.round(draft.glow * 70)
                .toString(16)
                .padStart(2, '0'),
          }}
        >
          <Layers3 color={draft.secondary} />
          <strong>Spectrum preview</strong>
          <b style={{ background: draft.accent, color: foreground(draft.accent) }}>Accent</b>
        </div>
        <label className="field">
          Preset name
          <input
            required
            maxLength={48}
            value={draft.name}
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <div className="settings-grid">
          {(['accent', 'secondary', 'bg', 'surface', 'text', 'border'] as const).map((key, i) => (
            <label className="color-row" key={key}>
              <span>
                {
                  ['Primary accent', 'Secondary accent', 'Background', 'Cards', 'Text', 'Borders'][
                    i
                  ]
                }
              </span>
              <input
                type="color"
                value={draft[key]}
                onChange={(e) => patch({ [key]: e.target.value })}
              />
            </label>
          ))}
          {(['radius', 'glow', 'glass', 'blur', 'shadow', 'angle'] as const).map((key, i) => (
            <Range
              key={key}
              label={
                [
                  'Corner radius',
                  'Glow intensity',
                  'Glass opacity',
                  'Background blur',
                  'Shadow intensity',
                  'Gradient angle',
                ][i]!
              }
              value={draft[key]}
              min={key === 'glass' ? 0.55 : 0}
              max={[28, 1, 1, 24, 1, 360][i]!}
              step={['glow', 'glass', 'shadow'].includes(key) ? 0.05 : 1}
              onChange={(v) => patch({ [key]: v })}
            />
          ))}
        </div>
        <div className="modal-actions">
          <button type="button" onClick={onClose}>
            Cancel
          </button>
          <button disabled={saving} className="primary">
            Save and apply
          </button>
        </div>
      </form>
    </Modal>
  );
}
export function Appearance({ p, change }: { p: Preferences; change: Change }) {
  const saved = useLive(readPresets, [] as Palette[]);
  const [editing, setEditing] = useState(false),
    [preview, setPreview] = useState<Palette | null>(null);
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <section className="panel settings-panel">
        <div className="section-title">
          <div>
            <h2>Spectrum themes</h2>
            <p>Preview a palette, then apply it across Pixora.</p>
          </div>
          <button onClick={() => setEditing(true)}>
            <Paintbrush size={15} />
            Edit theme
          </button>
        </div>
        <div className="all-themes">
          {[...themes, ...saved].map((t) => (
            <ThemeTile
              key={t.name}
              t={t}
              selected={p.theme.name === t.name}
              onClick={() => setPreview(t)}
            />
          ))}
        </div>
        <div className="button-row">
          <button onClick={() => exportTheme(p.theme)}>
            <Download size={14} />
            Export current
          </button>
          <button onClick={() => input.current?.click()}>
            <Upload size={14} />
            Import preset
          </button>
        </div>
        <input
          ref={input}
          hidden
          type="file"
          accept=".json,application/json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (!file) return;
            try {
              if (file.size > 16384) throw new Error('Choose a theme file under 16 KB.');
              const result = themeFile.safeParse(JSON.parse(await file.text()));
              if (!result.success) throw new Error('This file is not a valid Pixora theme.');
              const imported = result.data.theme;
              let name = imported.name;
              let suffix = 1;
              while (themes.some((t) => t.name === name) || saved.some((t) => t.name === name)) {
                name = imported.name.slice(0, 40) + ' (' + suffix++ + ')';
              }
              await saveTheme({ ...imported, name });
              emit('pose', 'theme');
              emit('toast', { message: 'Theme imported' });
            } catch (err) {
              report(err);
            }
          }}
        />
      </section>
      <section className="panel settings-panel">
        <h2>Interface</h2>
        <div className="settings-grid">
          <Select
            label="Density"
            value={p.density}
            options={['Compact', 'Comfortable', 'Spacious']}
            onChange={(density) => change({ density })}
          />
          <Select
            label="Typeface"
            value={p.font}
            options={['Spectrum', 'System', 'Monospace']}
            onChange={(font) => change({ font })}
          />
          <Range
            label="Text scale"
            value={p.scale}
            min={0.85}
            max={1.3}
            step={0.05}
            onChange={(scale) => change({ scale })}
          />
          <Range
            label="Grid spacing"
            value={p.spacing}
            min={8}
            max={28}
            onChange={(spacing) => change({ spacing })}
          />
        </div>
        <button
          onClick={() =>
            void resetAppearance()
              .then(() => emit('toast', { message: 'Default appearance restored' }))
              .catch(report)
          }
        >
          Restore appearance defaults
        </button>
      </section>
      {editing && <Editor base={p.theme} onClose={() => setEditing(false)} />}
      {preview && (
        <Modal title={preview.name} onClose={() => setPreview(null)}>
          <div
            className="preset-preview"
            style={vars({
              '--c1': preview.bg,
              '--c2': preview.accent,
              '--c3': preview.secondary,
              '--cs': preview.surface,
            })}
          >
            <span className="theme-land">
              <i />
              <i />
              <i />
            </span>
          </div>
          <div className="palette-chips">
            {[preview.bg, preview.surface, preview.accent, preview.secondary, preview.text].map(
              (c, i) => (
                <span key={i} style={{ background: c }} title={c} />
              ),
            )}
          </div>
          <div className="modal-actions">
            <button onClick={() => setPreview(null)}>Cancel</button>
            <button
              className="primary"
              onClick={() => {
                change({ theme: preview }, 'Applied ' + preview.name);
                setPreview(null);
              }}
            >
              <Check size={15} />
              Apply theme
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
function Privacy({ tour }: { tour: () => void }) {
  const s = useSummary();
  const [diagnosis, setDiagnosis] = useState(''),
    [busy, setBusy] = useState(false),
    [permission, setPermission] = useState(''),
    [allowed, setAllowed] = useState<string[]>([]),
    [confirm, setConfirm] = useState(false);
  const refresh = () => {
    if (installed())
      void chrome.permissions
        .getAll()
        .then((v) => setAllowed(v.origins ?? []))
        .catch(report);
  };
  useEffect(refresh, []);
  return (
    <>
      <section className="panel settings-panel">
        <h2>
          <HardDrive size={18} />
          Local storage
        </h2>
        <p>Your settings, presets and activity are stored in this browser profile.</p>
        <div className="storage-line">
          <strong>{formatBytes(s.bytes)}</strong>
          <small>Estimated storage used</small>
        </div>
        <button onClick={() => setConfirm(true)}>
          <Trash2 size={14} />
          Clear workspace activity
        </button>
      </section>
      <section className="panel settings-panel">
        <h2>
          <KeyRound size={18} />
          Site permissions
        </h2>
        <p>
          Clicking the toolbar icon permits a page summary for the active tab. You can also grant
          and revoke access to an individual site here.
        </p>
        <form
          className="permission-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const origin = pageOrigin(permission);
            if (!origin) {
              report(new Error('Enter a complete HTTP or HTTPS site address.'));
              return;
            }
            try {
              const yes = await chrome.permissions.request({ origins: [origin + '/*'] });
              emit('toast', { message: yes ? 'Site access granted' : 'Permission declined' });
              emit('pose', yes ? 'greeting' : 'permission');
              setPermission('');
              refresh();
            } catch (err) {
              report(err);
            }
          }}
        >
          <label className="field">
            Website address
            <input
              type="url"
              placeholder="https://example.com"
              required
              value={permission}
              onChange={(e) => setPermission(e.target.value)}
            />
          </label>
          <button disabled={!installed()}>
            <Plus size={14} />
            Grant access
          </button>
        </form>
        {allowed.map((origin) => (
          <div className="access-row" key={origin}>
            {origin}
            <button
              onClick={() =>
                void chrome.permissions
                  .remove({ origins: [origin] })
                  .then(refresh)
                  .catch(report)
              }
            >
              Revoke
            </button>
          </div>
        ))}
      </section>
      <section className="panel settings-panel">
        <h2>
          <Pulse size={18} />
          Workspace diagnostics
        </h2>
        <p>Check the database, service worker connection and offscreen parser.</p>
        <button
          disabled={!installed() || busy}
          onClick={async () => {
            setBusy(true);
            try {
              const result = await request({ type: 'runtime.check' });
              setDiagnosis(
                'Service worker connected · Database v' +
                  result.database +
                  ' · DOM parser ' +
                  result.offscreen,
              );
            } catch (e) {
              report(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          <Play size={14} />
          {busy ? 'Checking…' : 'Run check'}
        </button>
        <p role="status">
          {diagnosis ||
            (!installed() ? 'Browser diagnostics are available in the installed extension.' : '')}
        </p>
      </section>
      <section className="panel settings-panel">
        <h2>Workspace tour</h2>
        <button onClick={tour}>
          Replay onboarding <ArrowRight size={14} />
        </button>
      </section>
      {confirm && (
        <Modal title="Clear workspace activity?" onClose={() => setConfirm(false)}>
          <p>This removes all entries from your local activity history.</p>
          <div className="modal-actions">
            <button onClick={() => setConfirm(false)}>Cancel</button>
            <button
              className="primary"
              onClick={() =>
                void activity
                  .clear()
                  .then(() => {
                    setConfirm(false);
                    emit('toast', { message: 'Activity cleared' });
                  })
                  .catch(report)
              }
            >
              Clear activity
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
export default function Settings({
  p,
  change,
  section,
  tour,
}: {
  p: Preferences;
  change: Change;
  section: string;
  tour: () => void;
}) {
  const selected = tabs.find((t) => t[0] === section)?.[0] ?? 'appearance';
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">WORKSPACE</div>
          <h1>Settings</h1>
        </div>
      </div>
      <nav className="tabs" aria-label="Settings sections">
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-current={id === selected ? 'page' : undefined}
            onClick={() => go('Settings', id)}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>
      {selected === 'appearance' && <Appearance p={p} change={change} />}
      {selected === 'pixie' && (
        <>
          <div className="mascot-preview">
            <div>
              <div className="hero-label">PIXORA DIMENSIONS</div>
              <h2>Meet Pixie.</h2>
              <p>Click to greet. Drag the 3D model to rotate.</p>
            </div>
            <Pixie p={p} />
          </div>
          <section className="panel settings-panel">
            <h2>Companion appearance</h2>
            <div className="settings-grid">
              <Select
                label="Skin"
                value={p.skin}
                options={skins}
                onChange={(skin) => change({ skin }, 'Selected ' + skin + ' skin')}
              />
              <Select
                label="Rendering"
                value={p.mascot}
                options={['Auto', '2D', 'Hidden']}
                onChange={(mascot) => change({ mascot })}
              />
              <Select
                label="Body finish"
                value={p.material}
                options={['Ceramic', 'Metal', 'Satin']}
                onChange={(material) => change({ material })}
              />
              <label className="color-row">
                Eye color
                <input
                  type="color"
                  value={p.eyes}
                  onChange={(e) => change({ eyes: e.target.value })}
                />
              </label>
              <Range
                label="Character scale"
                min={0.7}
                max={1.2}
                step={0.05}
                value={p.size}
                onChange={(size) => change({ size })}
              />
              <Toggle
                label="Antenna"
                value={p.antenna}
                onChange={(antenna) => change({ antenna })}
              />
            </div>
          </section>
        </>
      )}
      {selected === 'graphics' && (
        <section className="panel settings-panel">
          <h2>Pixora Dimensions</h2>
          <p>
            Automatic adjusts rendering resolution to measured frame rate. Eco uses the lightweight
            companion.
          </p>
          <div className="settings-grid">
            <Select
              label="Graphics quality"
              value={p.graphics}
              options={graphics}
              onChange={(graphics) => change({ graphics }, 'Set ' + graphics + ' graphics')}
            />
            <Toggle
              label="Orbital particles"
              value={p.particles}
              onChange={(particles) => change({ particles })}
            />
            <Toggle
              label="Ambient animation"
              value={p.ambient}
              onChange={(ambient) => change({ ambient })}
            />
          </div>
        </section>
      )}
      {selected === 'access' && (
        <section className="panel settings-panel">
          <h2>Motion and accessibility</h2>
          <p>Pixora respects your device’s reduced-motion setting.</p>
          <div className="settings-grid">
            <Select
              label="Motion preference"
              value={p.motion}
              options={['System', 'Reduced', 'Full']}
              onChange={(motion) => change({ motion })}
            />
            <Range
              label="Animation intensity"
              value={p.intensity}
              min={0}
              max={1}
              step={0.1}
              onChange={(intensity) => change({ intensity })}
            />
            <Toggle
              label="High contrast"
              value={p.contrast}
              onChange={(contrast) => change({ contrast })}
            />
            <Select
              label="Command shortcut (Ctrl / ⌘ +)"
              value={p.shortcut}
              options={['K', 'J', 'Space']}
              onChange={(shortcut) => change({ shortcut })}
            />
          </div>
          <button
            onClick={() =>
              change(
                {
                  contrast: defaults.contrast,
                  motion: defaults.motion,
                  intensity: defaults.intensity,
                  shortcut: defaults.shortcut,
                },
                'Restored accessibility defaults',
              )
            }
          >
            Restore defaults
          </button>
        </section>
      )}
      {selected === 'local' && <Privacy tour={tour} />}
    </>
  );
}
