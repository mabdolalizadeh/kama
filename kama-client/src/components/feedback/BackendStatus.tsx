import { useEffect, useState } from 'react';
import { fetchHealth, type HealthResponse } from '../../lib/api';

type Status = 'checking' | 'connected' | 'degraded' | 'offline';

const labels: Record<Status, string> = {
  checking: 'در حال بررسی ارتباط...',
  connected: 'ارتباط با سرور برقرار است',
  degraded: 'سرور متصل است؛ پایگاه داده در دسترس نیست',
  offline: 'ارتباط با سرور برقرار نیست',
};

export default function BackendStatus() {
  const [status, setStatus] = useState<Status>('checking');
  const [health, setHealth] = useState<HealthResponse['data'] | null>(null);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout>;

    const check = async () => {
      try {
        const result = await fetchHealth();
        if (!active) return;
        setHealth(result.data);
        setStatus(result.success && result.data.db === 'healthy' ? 'connected' : 'degraded');
      } catch {
        if (!active) return;
        setHealth(null);
        setStatus('offline');
      }
      if (active) timer = setTimeout(check, 15000);
    };

    void check();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const dotColor = {
    checking: 'bg-muted-foreground',
    connected: 'bg-success',
    degraded: 'bg-warning',
    offline: 'bg-error',
  }[status];

  return (
    <div
      role="status"
      aria-live="polite"
      title={health ? `API: ${health.status} · DB: ${health.db}` : labels[status]}
      className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs text-foreground"
    >
      <span className={`size-2 rounded-full ${dotColor}`} />
      <span>{labels[status]}</span>
    </div>
  );
}
