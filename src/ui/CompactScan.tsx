import { useState } from 'react';
import { ScanControls, SessionStatus } from './ScanControls';
import { ResultGallery } from './Discovery';
import { recentSessions } from '../discovery/store';
import { useLive } from './hooks';
import { Empty } from './primitives';
export default function CompactScan({
  panel,
  deep,
  open,
}: {
  panel: boolean;
  deep: boolean;
  open: () => void;
}) {
  const [id, setId] = useState(''),
    history = useLive(recentSessions, []);
  const session = history.find((s) => s.id === id) ?? history[0];
  return (
    <>
      <ScanControls compact initial={deep ? 'Deep Scan' : 'Quick Scan'} onStart={setId} />
      {(panel || session) && (
        <section className="panel session-results">
          <h2>Session gallery</h2>
          {session ? (
            panel ? (
              <ResultGallery key={session.id} compact session={session} />
            ) : (
              <SessionStatus session={session} />
            )
          ) : (
            <Empty title="No scan session">Start a scan on the active webpage.</Empty>
          )}
          <button onClick={open}>Open Discover</button>
        </section>
      )}
    </>
  );
}
