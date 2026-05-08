import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { api, apiErr } from '../api/client';

type TickResult = { sent: number; skipped: number };
type DailyResult = { created: boolean; id: string | null };

const SEQ = [
  [1, 'Welcome to Brain Flow'],
  [2, 'Day 2: Keep the streak'],
  [3, 'Quick brain warm-up?'],
  [4, 'Logic Lab calls'],
  [5, '+50 XP daily challenge'],
  [6, "Don't break the chain"],
  [7, 'One week — pro tier unlocked'],
  [8, 'Sharper than yesterday'],
  [9, 'Hint stash full?'],
  [10, '10-day milestone'],
  [11, 'Logic Lab Module 5'],
  [12, 'Speed run today?'],
  [13, 'Almost a Neural Architect'],
  [14, 'Two-week brain'],
];

export default function Notifications() {
  const [cronSecret, setCronSecret] = useState(localStorage.getItem('bf_cron_secret') ?? '');
  const [result, setResult] = useState<string | null>(null);

  const save = (val: string) => {
    setCronSecret(val);
    localStorage.setItem('bf_cron_secret', val);
  };

  const sequenceTick = useMutation({
    mutationFn: () =>
      api.post('cron/notifications/sequence', { headers: { 'x-cron-secret': cronSecret } }).json<TickResult>(),
    onSuccess: (r) => setResult(`✓ Sequence tick — sent: ${r.sent}, skipped: ${r.skipped}`),
    onError: async (e) => setResult(`✗ ${await apiErr(e)}`),
  });

  const ensureDaily = useMutation({
    mutationFn: () =>
      api.post('cron/daily/ensure', { headers: { 'x-cron-secret': cronSecret } }).json<DailyResult>(),
    onSuccess: (r) =>
      setResult(r.created ? `✓ Daily challenge created — id: ${r.id}` : "✓ Today's challenge already exists"),
    onError: async (e) => setResult(`✗ ${await apiErr(e)}`),
  });

  const secretOk = cronSecret.length >= 16;

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-black">Push Notifications</h1>

      {/* Secret input */}
      <div className="bg-surface border border-border rounded-2xl p-6 space-y-3">
        <h2 className="text-sm font-bold text-text-secondary uppercase tracking-widest">Cron Secret</h2>
        <p className="text-text-muted text-xs">
          Paste your <code className="text-cyan px-1 bg-cyan/10 rounded">JWT_REFRESH_SECRET</code> from{' '}
          <code className="text-cyan px-1 bg-cyan/10 rounded">backend/.env</code> — stored locally in browser only.
        </p>
        <div className="flex gap-3 items-center">
          <input
            type="password"
            value={cronSecret}
            onChange={(e) => save(e.target.value)}
            placeholder="Paste JWT_REFRESH_SECRET here…"
            className="flex-1 bg-bg border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary font-mono focus:outline-none focus:border-cyan transition-colors"
          />
          <span className={`text-xs font-bold px-3 py-2 rounded-xl border ${secretOk ? 'text-green border-green/30 bg-green/5' : 'text-text-muted border-border'}`}>
            {secretOk ? '✓ Set' : 'Not set'}
          </span>
        </div>
      </div>

      {/* Trigger buttons */}
      <div className="bg-surface border border-border rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-text-secondary uppercase tracking-widest">Cron Triggers</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => sequenceTick.mutate()}
            disabled={!secretOk || sequenceTick.isPending}
            className="px-5 py-2.5 rounded-xl bg-cyan text-bg font-bold text-sm hover:opacity-90 disabled:opacity-40 transition-all shadow-[0_0_16px_rgba(34,211,238,0.2)]"
          >
            {sequenceTick.isPending ? 'Sending…' : '▶ Tick 14-day Sequence'}
          </button>
          <button
            onClick={() => ensureDaily.mutate()}
            disabled={!secretOk || ensureDaily.isPending}
            className="px-5 py-2.5 rounded-xl bg-green text-bg font-bold text-sm hover:opacity-90 disabled:opacity-40 transition-all shadow-[0_0_16px_rgba(74,222,128,0.2)]"
          >
            {ensureDaily.isPending ? 'Running…' : '▶ Ensure Daily Challenge'}
          </button>
        </div>
        {result && (
          <p className={`text-sm font-mono px-4 py-3 rounded-xl border ${result.startsWith('✓') ? 'text-green border-green/20 bg-green/5' : 'text-red border-red/20 bg-red/5'}`}>
            {result}
          </p>
        )}
      </div>

      {/* 14-day sequence reference */}
      <div className="bg-surface border border-border rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-text-secondary uppercase tracking-widest">14-day Sequence</h2>
        <div className="space-y-2">
          {SEQ.map(([day, msg]) => (
            <div key={day} className="flex items-center gap-3 px-3 py-2 rounded-xl bg-bg border border-border">
              <span className="text-xs font-bold text-cyan w-12 shrink-0">Day {day}</span>
              <span className="text-text-secondary text-sm">{msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
