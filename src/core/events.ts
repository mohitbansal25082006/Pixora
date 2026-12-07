export type Mood =
  | 'idle'
  | 'greeting'
  | 'curious'
  | 'playful'
  | 'theme'
  | 'permission'
  | 'error'
  | 'sleep'
  | 'scanning'
  | 'hunting';
const priority: Record<Mood, number> = {
  idle: 0,
  sleep: 0,
  curious: 1,
  scanning: 2,
  hunting: 3,
  greeting: 2,
  playful: 3,
  theme: 4,
  permission: 5,
  error: 6,
};
export type Pose = { mood: Mood; until: number };
export function transition(current: Pose, mood: Mood, time: number): Pose {
  if (current.until > time && priority[current.mood] >= priority[mood]) return current;
  return { mood, until: time + (mood === 'error' ? 3500 : mood === 'curious' ? 1000 : 1900) };
}
type Events = { pose: Mood; toast: { message: string; error?: boolean } };
const bus = new EventTarget();
export function emit<K extends keyof Events>(key: K, value: Events[K]) {
  bus.dispatchEvent(new CustomEvent(key, { detail: value }));
}
export function listen<K extends keyof Events>(key: K, callback: (value: Events[K]) => void) {
  const handler = (e: Event) => callback((e as CustomEvent<Events[K]>).detail);
  bus.addEventListener(key, handler);
  return () => bus.removeEventListener(key, handler);
}
export function report(error: unknown) {
  const message = error instanceof Error ? error.message : 'The operation could not finish.';
  emit('toast', { message: message.slice(0, 220), error: true });
  emit('pose', 'error');
}
