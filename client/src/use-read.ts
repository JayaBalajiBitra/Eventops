import { useEffect, useState } from 'react';
import { ApiError } from './api';

type Result<T> = { key: string; revision: number; value: T | null; error: ApiError | null };

export function useRead<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    let current = true;
    load(controller.signal).then(
      (value) => {
        if (current) setResult({ key, revision, value, error: null });
      },
      (error: unknown) => {
        if (current)
          setResult({
            key,
            revision,
            value: null,
            error: error instanceof ApiError ? error : new ApiError('Unexpected read failure.', 0),
          });
      },
    );
    return () => {
      current = false;
      controller.abort();
    };
  }, [key, revision, load]);
  const current = result?.key === key && result.revision === revision ? result : null;
  return {
    value: current?.value ?? null,
    error: current?.error ?? null,
    loading: !current,
    retry: () => setRevision((previous) => previous + 1),
  };
}
