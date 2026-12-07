import { useState } from 'react';
import { ArrowRight, Check, ChevronLeft, ShieldCheck } from 'lucide-react';
import { Modal, Range, Select } from './primitives';
import { Pixie } from '../graphics/Pixie';
import { themes } from '../core/themes';
import { graphics, skins, type Preferences } from '../core/preferences';
import type { Change } from './settings';
const steps = [
  [
    'Welcome to Pixora',
    'A local workspace for original-quality images. Meet Pixie and choose how the workspace looks and feels.',
  ],
  [
    'Discover image sources',
    'Start a scan from the toolbar or Discover. Inspect page images, responsive variants and linked originals in the session gallery.',
  ],
  [
    'See the original detail',
    'Slide across this bundled sample to compare a small preview with the full-resolution landscape.',
  ],
  [
    'Your personal Studio',
    'Studio and GIF Studio have dedicated workspaces. Editing and animation tools arrive in Part 4.',
  ],
  [
    'Meet your companion',
    'Pick a skin and a graphics mode for Pixie. You can change both in Settings.',
  ],
  [
    'Make it yours',
    'Choose your workspace theme and starting preferences for future scans and downloads.',
  ],
  [
    'Your workspace is ready',
    'Pixora keeps preferences on this device. Page access starts when you click the toolbar icon. Persistent site permissions are optional in Settings.',
  ],
] as const;
export default function Tour({
  p,
  change,
  finish,
}: {
  p: Preferences;
  change: Change;
  finish: () => void;
}) {
  const [step, setStep] = useState(0),
    [split, setSplit] = useState(50);
  const content = steps[step]!;
  return (
    <Modal title="Workspace tour" onClose={finish}>
      <div className={'tour-scene step-' + step}>
        {step === 2 ? (
          <>
            <div
              className="compare-sample"
              style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }}
            />
            <div className="compare-line" style={{ left: split + '%' }} />
          </>
        ) : (
          <Pixie p={p} compact={step !== 0 && step !== 4} />
        )}
      </div>
      <div className="tour-copy">
        <div className="eyebrow">
          GET STARTED{' '}
          <span>
            {step + 1} / {steps.length}
          </span>
        </div>
        <h2>{content[0]}</h2>
        <p>{content[1]}</p>
      </div>
      {step === 2 && (
        <Range
          label="Preview / full resolution"
          min={0}
          max={100}
          value={split}
          onChange={setSplit}
        />
      )}
      {step === 4 && (
        <div className="settings-grid">
          <Select
            label="Pixie skin"
            value={p.skin}
            options={skins}
            onChange={(skin) => change({ skin })}
          />
          <Select
            label="Graphics quality"
            value={p.graphics}
            options={graphics}
            onChange={(graphics) => change({ graphics })}
          />
          <Range
            label="Motion intensity"
            min={0}
            max={1}
            step={0.1}
            value={p.intensity}
            onChange={(intensity) => change({ intensity })}
          />
        </div>
      )}
      {step === 5 && (
        <div className="settings-grid">
          <Select
            label="Theme"
            value={p.theme.name}
            options={[...new Set([...themes.map((t) => t.name), p.theme.name])]}
            onChange={(v) => change({ theme: themes.find((t) => t.name === v) ?? p.theme })}
          />
          <Select
            label="Density"
            value={p.density}
            options={['Comfortable', 'Compact', 'Spacious']}
            onChange={(density) => change({ density })}
          />
          <Select
            label="Default scan mode"
            value={p.scanMode}
            options={['Quick', 'Deep']}
            onChange={(scanMode) => change({ scanMode })}
          />
          <Select
            label="Download names"
            value={p.naming}
            options={['Original filename', 'Domain and filename']}
            onChange={(naming) => change({ naming })}
          />
        </div>
      )}
      {step === 6 && (
        <div className="tour-private">
          <ShieldCheck size={18} /> Local storage · On-demand site access
        </div>
      )}
      <div className="tour-dots" aria-hidden="true">
        {steps.map((s, i) => (
          <i key={s[0]} className={i === step ? 'active' : ''} />
        ))}
      </div>
      <div className="tour-actions">
        <button className="text-btn" onClick={finish}>
          Skip tour
        </button>
        <div>
          {step > 0 && (
            <button aria-label="Previous step" onClick={() => setStep(step - 1)}>
              <ChevronLeft size={16} />
            </button>
          )}
          <button className="primary" onClick={() => (step === 6 ? finish() : setStep(step + 1))}>
            {step === 6 ? 'Open workspace' : 'Continue'}
            {step === 6 ? <Check size={15} /> : <ArrowRight size={15} />}
          </button>
        </div>
      </div>
    </Modal>
  );
}
