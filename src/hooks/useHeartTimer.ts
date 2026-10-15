import { useEffect, useState } from 'react';
import { useHeartStore } from '@/stores/heartStore';

/** Hitung mundur pemulihan heart, diperbarui tiap detik. */
export function useHeartTimer() {
  const { hearts, refresh, msUntilRefill } = useHeartStore();
  const [remaining, setRemaining] = useState(msUntilRefill());
  useEffect(() => {
    const t = setInterval(() => {
      refresh();
      setRemaining(useHeartStore.getState().msUntilRefill());
    }, 1000);
    return () => clearInterval(t);
  }, [refresh]);
  return { hearts, remaining };
}
