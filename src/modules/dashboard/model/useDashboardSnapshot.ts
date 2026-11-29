import { useCallback, useEffect, useState } from 'react';
import type { DashboardDataSource, DashboardSnapshot } from './snapshot';

export type SnapshotState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly snapshot: DashboardSnapshot }
  | { readonly status: 'error'; readonly message: string };

/** Loads a dashboard snapshot from any data source (synthetic today, live later). */
export function useDashboardSnapshot(source: DashboardDataSource): { state: SnapshotState; retry: () => void } {
  const [state, setState] = useState<SnapshotState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    source
      .load(controller.signal)
      .then((snapshot) => {
        if (!controller.signal.aborted) setState({ status: 'ready', snapshot });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setState({ status: 'error', message: error instanceof Error ? error.message : 'Unknown error' });
      });
    return () => {
      controller.abort();
    };
  }, [source, attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((value) => value + 1);
  }, []);

  return { state, retry };
}
