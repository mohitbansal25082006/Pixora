import { useEffect, useState } from 'react';
import { liveQuery } from 'dexie';
import { report } from '../core/events';
export function useLive<T>(query: () => Promise<T>, initial: T) {
  const [value, setValue] = useState(initial);
  useEffect(() => {
    const subscription = liveQuery(query).subscribe({ next: setValue, error: report });
    return () => subscription.unsubscribe();
  }, [query]);
  return value;
}
