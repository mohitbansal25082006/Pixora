import { ArrowUpRight, LockKeyhole, PanelLeft, Rows3, Frame, Clock3 } from 'lucide-react';
import { routes, shellInfo, go } from './routes';
import { ActivityList, Statistics } from './Home';
import type { Route } from '../core/messaging';
export function Workspaces({
  route,
}: {
  route: Exclude<Route, 'Overview' | 'Settings' | 'Discover' | 'Original Hunt' | 'Compare'>;
}) {
  const Icon = routes[route].icon;
  if (route === 'Statistics' || route === 'History')
    return (
      <>
        <div className="page-heading">
          <div>
            <div className="eyebrow">LOCAL LIBRARY</div>
            <h1>{route}</h1>
          </div>
        </div>
        {route === 'Statistics' ? (
          <Statistics />
        ) : (
          <section className="panel">
            <h2>
              <Clock3 size={17} /> Workspace activity
            </h2>
            <ActivityList all />
          </section>
        )}
      </>
    );
  const [part, area, sub, action, left, right] = shellInfo[route];
  const editor = ['Studio', 'GIF Studio', 'Automations'].includes(route);
  return (
    <>
      <div className="page-heading">
        <div>
          <div className="eyebrow">{routes[route].group.toUpperCase()}</div>
          <h1>{route}</h1>
          <p>{sub}</p>
        </div>
        <span className="local-chip">
          <LockKeyhole size={13} />
          Part {part} preview
        </span>
      </div>
      <div className="shell panel">
        <div className="shell-bar">
          <strong>
            <Icon size={18} />
            {area}
          </strong>
          <button disabled title={'Available in Part ' + part}>
            {action}
          </button>
        </div>
        <div className={'shell-body ' + (editor ? 'editor' : '')}>
          <aside>
            <h3>
              <PanelLeft size={14} />
              {left}
            </h3>
            {(editor ? ['Select', 'Transform', 'Adjust'] : ['All items', 'Sources', 'Formats']).map(
              (s) => (
                <div className="locked-tool" key={s}>
                  {s}
                  <LockKeyhole size={12} />
                </div>
              ),
            )}
          </aside>
          <div className="shell-center">
            <span className="shell-emblem">
              <Icon size={31} />
            </span>
            <h2>{area}</h2>
            <p>
              {route} tools arrive in Part {part}.
            </p>
            <button className="text-btn" onClick={() => go('Overview')}>
              Back to overview <ArrowUpRight size={14} />
            </button>
          </div>
          <aside>
            <h3>
              <Rows3 size={14} />
              {right}
            </h3>
            <small>Waiting for {editor ? 'a project' : 'an item'}</small>
          </aside>
        </div>
        {route === 'GIF Studio' && (
          <footer className="timeline">
            <Frame size={17} /> Frame timeline <span>0 frames</span>
          </footer>
        )}
      </div>
    </>
  );
}
