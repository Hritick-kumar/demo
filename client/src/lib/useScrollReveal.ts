import { useCallback, useEffect, useState } from 'react';

export function useScrollReveal(threshold = 0.02) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  const ref = useCallback((el: HTMLDivElement | null) => {
    setNode(el);
  }, []);

  useEffect(() => {
    if (!node || visible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold, rootMargin: '100px 0px' }
    );
    obs.observe(node);

    // Safety fallback so content is never stuck invisible
    const fallback = setTimeout(() => setVisible(true), 1200);

    return () => {
      obs.disconnect();
      clearTimeout(fallback);
    };
  }, [node, visible, threshold]);

  return { ref, visible };
}
