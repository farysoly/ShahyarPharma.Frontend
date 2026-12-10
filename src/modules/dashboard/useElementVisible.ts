import { useCallback, useEffect, useState } from 'react';

/** True after the bound node has entered the viewport at least once. */
export function useElementVisible() {
  const [element, setElement] = useState<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (element === null) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setVisible(true);
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [element]);
  const setNode = useCallback((node: HTMLElement | null) => {
    setElement(node);
  }, []);
  return { setNode, visible };
}
