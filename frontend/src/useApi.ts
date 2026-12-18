import { useCallback, useEffect, useState } from 'react';

interface LoadState<T> {
  data: T | null;
  error: Error | null;
  loading: boolean;
  reload: () => void;
}

// Incarca date din API cand se monteaza pagina (sau cand se schimba deps); anuleaza cererea la parasirea paginii.
export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, deps: unknown[]): LoadState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, deps);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    run(controller.signal)
      .then((result) => { setData(result); setLoading(false); })
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        setError(err);
        setLoading(false);
      });
    return () => controller.abort();
  }, [run, attempt]);

  return { data, error, loading, reload: () => setAttempt((n) => n + 1) };
}
