import { useId, useRef, useState } from 'react';
import { Search, ArrowUpRight, Orbit, Paintbrush, BookOpen } from 'lucide-react';
import { routeNames, type Route } from '../core/messaging';
import { Modal } from './primitives';
import { routes, go } from './routes';
export default function Commands({
  directory,
  close,
  tour,
}: {
  directory: boolean;
  close: () => void;
  tour: () => void;
}) {
  const listId = useId();
  const [query, set] = useState(''),
    [active, setActive] = useState(0);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const actions = [
    ...routeNames.map((name: Route) => ({
      name,
      icon: routes[name].icon,
      group: routes[name].group,
      run: () => go(name),
    })),
    ...(directory
      ? []
      : [
          {
            name: 'Personalize Pixie',
            icon: Orbit,
            group: 'Settings',
            run: () => go('Settings', 'pixie'),
          },
          {
            name: 'Change theme',
            icon: Paintbrush,
            group: 'Settings',
            run: () => go('Settings', 'appearance'),
          },
          { name: 'Workspace tour', icon: BookOpen, group: 'Help', run: tour },
        ]),
  ].filter((x) => (x.name + ' ' + x.group).toLowerCase().includes(query.toLowerCase()));
  function run(index: number) {
    const action = actions[index];
    if (action) {
      close();
      action.run();
    }
  }
  return (
    <Modal title={directory ? 'All workspaces' : 'Command palette'} onClose={close}>
      <div
        className="command-content"
        onKeyDown={(e) => {
          if (['ArrowDown', 'ArrowUp'].includes(e.key) && actions.length) {
            e.preventDefault();
            const next =
              (active + (e.key === 'ArrowDown' ? 1 : -1) + actions.length) % actions.length;
            setActive(next);
            if (e.target instanceof HTMLButtonElement) items.current[next]?.focus();
            items.current[next]?.scrollIntoView({ block: 'nearest' });
          }
          if (e.key === 'Enter' && e.target instanceof HTMLInputElement) {
            e.preventDefault();
            run(active);
          }
        }}
      >
        <label className="cmd-input">
          <Search size={18} />
          <input
            data-autofocus
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-activedescendant={actions.length ? listId + active : undefined}
            aria-label="Search commands"
            placeholder="Search workspaces and actions…"
            value={query}
            onChange={(e) => {
              set(e.target.value);
              setActive(0);
            }}
          />
        </label>
        <div className="commands" role="listbox" aria-label="Matching commands" id={listId}>
          {actions.map(({ name, icon: Icon, group }, i) => (
            <button
              role="option"
              id={listId + i}
              aria-selected={i === active}
              ref={(el) => {
                items.current[i] = el;
              }}
              key={name}
              className={i === active ? 'active' : ''}
              onFocus={() => setActive(i)}
              onPointerMove={() => setActive(i)}
              onClick={() => run(i)}
            >
              <Icon size={17} />
              <span>{name}</span>
              <small>{group}</small>
              <ArrowUpRight size={13} />
            </button>
          ))}
          {!actions.length && <p role="status">No commands match “{query}”.</p>}
        </div>
      </div>
    </Modal>
  );
}
