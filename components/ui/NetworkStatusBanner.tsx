'use client';

import { useEffect, useState } from 'react';

export default function NetworkStatusBanner() {
  const [online, setOnline] = useState(true);
  const [reconnected, setReconnected] = useState(false);

  useEffect(() => {
    const onOffline = () => {
      setOnline(false);
      setReconnected(false);
    };
    const onOnline = () => {
      setOnline(true);
      setReconnected(true);
      setTimeout(() => setReconnected(false), 2500);
    };
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
    };
  }, []);

  if (online && !reconnected) return null;

  return (
    <div
      className={
        'rounded-xl border px-3.5 py-2 text-xs font-medium ' +
        (online
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-amber-500/30 bg-amber-500/10 text-amber-300')
      }
    >
      {online
        ? '✅ Internet aloqasi tiklandi.'
        : '📡 Oflayn rejimdasiz. Saqlangan qistirma va izohlar ishlayveradi.'}
    </div>
  );
}
