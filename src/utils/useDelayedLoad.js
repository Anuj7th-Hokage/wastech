import { useCallback, useState } from 'react';

export function useDelayedLoad(delay = 400) {
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    (fn) => {
      setLoading(true);
      return new Promise((resolve) => {
        setTimeout(() => {
          const result = typeof fn === 'function' ? fn() : fn;
          setLoading(false);
          resolve(result);
        }, delay);
      });
    },
    [delay]
  );

  return { loading, run, setLoading };
}
