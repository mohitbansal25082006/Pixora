import { cssUrls } from './model';
type Actions = {
  pick: (el: Element, url?: string, hunt?: boolean) => void;
  area: (rect: DOMRect) => void;
  finish: () => void;
};
export function overlay(mode: string, actions: Actions, signal: AbortSignal) {
  const host = document.createElement('div');
  host.setAttribute('data-pixora-overlay', '');
  host.style.cssText =
    'all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important';
  const shadow = host.attachShadow({ mode: 'closed' });
  const style = document.createElement('style');
  style.textContent =
    '*{box-sizing:border-box} .frame,.picked{position:fixed;pointer-events:none;border:2px solid #b6a1ff;border-radius:7px;box-shadow:0 0 0 2px #261d40,0 0 16px #ba9aff77;background:#9573ff14}.picked{border-style:dashed;background:transparent}.bar{pointer-events:auto;position:fixed;background:#221e30;color:#fff;border:1px solid #756785;border-radius:12px;padding:6px;display:flex;gap:6px;align-items:center;box-shadow:0 6px 24px #15122455;font:13px/1.3 system-ui}.bar span{padding:3px 6px;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}button{font:inherit;color:#241b34;background:#e2d6ff;border:0;border-radius:7px;padding:6px 9px;cursor:pointer}button:focus-visible{outline:2px solid white}[hidden]{display:none!important}@media(prefers-reduced-motion:no-preference){.frame{transition:width .08s,height .08s}}';
  const frame = document.createElement('div'),
    bar = document.createElement('div'),
    label = document.createElement('span');
  frame.className = 'frame';
  frame.hidden = true;
  bar.className = 'bar';
  const button = (name: string, action: () => void) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = action;
    bar.append(b);
  };
  let target: Element | null = null,
    url: string | undefined,
    start: { x: number; y: number } | undefined;
  const marks = new Map<Element, HTMLElement>();
  const draw = (box: HTMLElement, r: DOMRect) => {
    Object.assign(box.style, {
      left: r.x + 'px',
      top: r.y + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    });
    box.hidden = false;
  };
  const pick = (hunt = false) => {
    if (!target) return;
    actions.pick(target, url, hunt);
    if (!marks.has(target) && marks.size < 150) {
      const mark = document.createElement('div');
      mark.className = 'picked';
      shadow.append(mark);
      marks.set(target, mark);
      draw(mark, target.getBoundingClientRect());
    }
    label.textContent = hunt ? 'Checking variants…' : 'Image selected';
  };
  bar.append(label);
  label.textContent = mode === 'Area Scan' ? 'Drag to select an area' : 'Point to an image';
  if (mode !== 'Area Scan') {
    button('Pick', () => pick());
    button('Find original', () => pick(true));
  }
  button('Finish', actions.finish);
  bar.style.bottom = '12px';
  bar.style.right = '12px';
  shadow.append(style, frame, bar);
  document.documentElement.append(host);
  const listen = <K extends keyof WindowEventMap>(key: K, cb: (e: WindowEventMap[K]) => void) =>
    window.addEventListener(key, cb, { capture: true, signal });
  const point = (e: PointerEvent | MouseEvent) => {
    if (e.composedPath().includes(host)) return;
    target = null;
    url = undefined;
    for (const node of e.composedPath()) {
      if (!(node instanceof Element)) continue;
      if (node.localName === 'img' || node.localName === 'image') {
        target = node;
        break;
      }
      const bg = cssUrls(getComputedStyle(node).backgroundImage)[0];
      if (bg) {
        target = node;
        url = bg;
        break;
      }
    }
    if (!target) {
      frame.hidden = true;
      return;
    }
    const r = target.getBoundingClientRect();
    draw(frame, r);
    const img = target as HTMLImageElement;
    label.textContent = img.naturalWidth
      ? img.naturalWidth + ' × ' + img.naturalHeight
      : 'CSS image';
    Object.assign(bar.style, {
      bottom: 'auto',
      right: 'auto',
      left: Math.max(4, Math.min(r.left, innerWidth - bar.offsetWidth - 4)) + 'px',
      top: Math.max(4, Math.min(r.bottom + 4, innerHeight - bar.offsetHeight - 4)) + 'px',
    });
  };
  const rect = (x: number, y: number) =>
    new DOMRect(
      Math.min(x, start!.x),
      Math.min(y, start!.y),
      Math.abs(x - start!.x),
      Math.abs(y - start!.y),
    );
  listen('pointermove', (e) => {
    if (start) draw(frame, rect(e.clientX, e.clientY));
    else if (mode !== 'Area Scan') point(e);
  });
  listen('pointerdown', (e) => {
    if (mode === 'Area Scan' && e.button === 0 && !e.composedPath().includes(host)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      start = { x: e.clientX, y: e.clientY };
    }
  });
  listen('pointerup', (e) => {
    if (start) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const r = rect(e.clientX, e.clientY);
      start = undefined;
      if (r.width > 2 && r.height > 2) actions.area(r);
    }
  });
  listen('click', (e) => {
    if (mode === 'Pick Mode' && !e.composedPath().includes(host)) {
      point(e);
      if (target) {
        e.preventDefault();
        e.stopImmediatePropagation();
        pick();
      }
    }
  });
  listen('scroll', () => {
    frame.hidden = true;
    for (const [el, mark] of marks) {
      if (el.isConnected) draw(mark, el.getBoundingClientRect());
      else mark.hidden = true;
    }
  });
  listen('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      actions.finish();
    }
  });
  signal.addEventListener('abort', () => host.remove(), { once: true });
}
