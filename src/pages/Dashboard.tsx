import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

type Me = { displayName: string; email: string; rank: string; xp: number; hintBalance: number; currentStreak: number };

const Stat = ({ label, value, color = 'text-cyan' }: { label: string; value: string | number; color?: string }) => (
  <div className="bg-surface border border-border rounded-2xl p-5">
    <p className="text-xs text-text-muted uppercase tracking-widest mb-2">{label}</p>
    <p className={`text-3xl font-black ${color}`}>{value}</p>
  </div>
);

export default function Dashboard() {
  const me = useQuery({ queryKey: ['admin-me'], queryFn: () => api.get('auth/me').json<Me>() });
  const summary = useQuery({
    queryKey: ['admin-summary'],
    queryFn: () => api.get('progress/summary').json<{ modules: { module: string; highestIndexCleared: number; totalLevels: number; accuracy: number }[] }>(),
  });

  const nf = summary.data?.modules.find((m) => m.module === 'NUMBER_FLOW');
  const ll = summary.data?.modules.find((m) => m.module === 'LOGIC_LAB');

  return (
    <div className="p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-text-primary">Dashboard</h1>
        <p className="text-text-muted text-sm mt-1">
          Logged in as <span className="text-cyan">{me.data?.email ?? '…'}</span>
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Stat label="Your XP" value={me.data?.xp ?? '—'} color="text-green" />
        <Stat label="Hint Balance" value={me.data?.hintBalance ?? '—'} color="text-cyan" />
        <Stat label="Streak" value={me.data?.currentStreak ?? '—'} color="text-yellow" />
        <Stat label="Rank" value={me.data?.rank ?? '—'} color="text-purple" />
      </div>

      <h2 className="text-lg font-bold text-text-primary mb-4">Module Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[
          { label: 'Number Flow', data: nf, color: 'text-green', border: 'border-green/20', glow: 'shadow-green/10' },
          { label: 'Logic Lab', data: ll, color: 'text-purple', border: 'border-purple/20', glow: 'shadow-purple/10' },
        ].map(({ label, data, color, border, glow }) => (
          <div key={label} className={`bg-surface border ${border} rounded-2xl p-5 shadow-lg ${glow}`}>
            <p className={`text-xs uppercase tracking-widest font-bold ${color} mb-3`}>{label}</p>
            <div className="flex justify-between text-sm">
              <div>
                <p className="text-text-muted text-xs">Cleared</p>
                <p className={`text-2xl font-black ${color}`}>{data?.highestIndexCleared ?? 0}</p>
              </div>
              <div>
                <p className="text-text-muted text-xs">Total Levels</p>
                <p className="text-2xl font-black text-text-primary">{data?.totalLevels ?? 0}</p>
              </div>
              <div>
                <p className="text-text-muted text-xs">Accuracy</p>
                <p className="text-2xl font-black text-text-primary">
                  {data ? `${Math.round(data.accuracy * 100)}%` : '—'}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-surface border border-border rounded-2xl p-5">
        <h2 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3">Quick Links</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/levels', label: 'Manage Levels' },
            { href: '/notifications', label: 'Send Push' },
            { href: '/users', label: 'View Users' },
          ].map((l) => (
            <a key={l.href} href={l.href}
              className="px-4 py-2 rounded-xl border border-border text-sm text-text-secondary hover:border-cyan hover:text-cyan transition-all"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
