import { useCallback, useEffect, useState } from 'react';

export function useSavedNotice() {
  const [notice, setNotice] = useState(0);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(0), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const clearNotice = useCallback(() => setNotice(0), []);
  const showNotice = () => setNotice((current) => current + 1);

  return { notice, clearNotice, showNotice };
}
