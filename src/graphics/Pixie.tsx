import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { Rotate3D } from 'lucide-react';
import { emit, listen, transition, type Pose } from '../core/events';
import { skins, skinColors, type Preferences } from '../core/preferences';
import { vars } from '../ui/primitives';
import { useMedia } from '../ui/useMedia';
const Scene = lazy(() => import('./Scene'));
class Guard extends Component<{ children: ReactNode; failed: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: Error) {
    console.warn('Pixora switched to its lightweight scene.', error.message);
    this.props.failed();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function MiniPixie({ p, mood = 'idle' }: { p: Preferences; mood?: string }) {
  return (
    <span
      className={'mini-pixie mood-' + mood + ' finish-' + p.material.toLowerCase()}
      style={vars({
        '--skin': skinColors[skins.indexOf(p.skin)]!,
        '--eyes': p.eyes,
        '--model-size': p.size,
      })}
      aria-hidden="true"
    >
      <i className="bot-shadow" />
      <i className="bot-orbit" />
      <i className="bot-body" />
      <i className="bot-arm left" />
      <i className="bot-arm right" />
      <i className="bot-head">
        {p.antenna && <i className="bot-antenna" />}
        <i className="bot-ear" />
        <i className="bot-visor">
          <i />
          <i />
          <b />
        </i>
      </i>
    </span>
  );
}
export function Pixie({ p, compact = false }: { p: Preferences; compact?: boolean }) {
  const root = useRef<HTMLButtonElement>(null),
    pose = useRef<Pose>({ mood: 'greeting', until: performance.now() + 1400 });
  const [mood, setMood] = useState(pose.current.mood),
    [visible, setVisible] = useState(false),
    [ready, setReady] = useState(false),
    [failed, setFailed] = useState(false),
    [awake, setAwake] = useState(false),
    [retry, setRetry] = useState(0);
  const systemMotion = useMedia('(prefers-reduced-motion: reduce)');
  const reduced = systemMotion || p.motion === 'Reduced' || p.intensity === 0;
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const rest = () => {
      pose.current = { mood: 'idle', until: 0 };
      setMood('idle');
      timer = setTimeout(() => {
        pose.current = { mood: 'sleep', until: 0 };
        setMood('sleep');
      }, 60000);
    };
    timer = setTimeout(rest, 1400);
    const off = listen('pose', (m) => {
      const next = transition(pose.current, m, performance.now());
      if (next === pose.current) return;
      pose.current = next;
      setMood(m);
      clearTimeout(timer);
      timer = setTimeout(rest, next.until - performance.now());
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    if (!root.current) return;
    let inView = false;
    const update = () => {
      const modal = document.querySelector('dialog[open]');
      setVisible(inView && !document.hidden && (!modal || modal.contains(root.current)));
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = Boolean(entry?.isIntersecting);
      update();
    });
    io.observe(root.current);
    document.addEventListener('visibilitychange', update);
    document.addEventListener('pixora:modal', update);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      document.removeEventListener('pixora:modal', update);
    };
  }, [p.mascot]);
  useEffect(() => {
    if (!visible || compact) return;
    const id = setTimeout(() => setAwake(true), 180);
    return () => clearTimeout(id);
  }, [visible, compact]);
  const render3d =
    !compact &&
    p.mascot === 'Auto' &&
    p.graphics !== 'Eco' &&
    !reduced &&
    visible &&
    awake &&
    !failed;
  useEffect(() => {
    if (!render3d) setReady(false);
  }, [render3d]);
  if (p.mascot === 'Hidden') return null;
  return (
    <div
      className={'pixie-stage ' + (compact ? 'compact' : '')}
      data-ambient={p.ambient && !reduced && visible}
    >
      <button
        className="pixie-target"
        ref={root}
        title="Greet Pixie · double-click to play · drag to rotate"
        aria-label="Greet Pixie"
        onClick={() => emit('pose', 'greeting')}
        onDoubleClick={() => emit('pose', 'playful')}
        onPointerEnter={() => emit('pose', 'curious')}
      >
        {(!ready || !render3d) && <MiniPixie p={p} mood={mood} />}
        {render3d && (
          <Guard key={retry} failed={() => setFailed(true)}>
            <Suspense fallback={null}>
              <Scene
                p={p}
                mood={mood}
                onReady={() => setReady(true)}
                onFail={() => setFailed(true)}
              />
            </Suspense>
          </Guard>
        )}
      </button>
      {failed && !compact && (
        <button
          className="scene-retry"
          onClick={() => {
            setRetry((x) => x + 1);
            setFailed(false);
          }}
        >
          <Rotate3D size={13} />
          Retry 3D
        </button>
      )}
    </div>
  );
}
