import { useQuery } from '@tanstack/react-query';
import { api } from '../api/client';

type Me = { id: string; email: string; displayName: string; rank: string; xp: number; trophies: number; hintBalance: number; currentStreak: number; longestStreak: number; createdAt: string };

export default function Users() {
  const me = useQuery({ queryKey: ['admin-me'], queryFn: () => api.get('auth/me').json<Me>() });

  return (
    <div className="p-4 md:p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black">Users</h1>
        <p className="text-text-muted text-sm mt-1">Showing your own profile. Full user list requires a super-admin role (Phase 2).</p>
      </div>

      {me.data && (
        <div className="bg-surface border border-cyan/20 rounded-2xl p-6 max-w-xl">
          <div className="flex items-center gap-4 mb-5">
            <div className="w-14 h-14 rounded-full bg-cyan/10 border border-cyan/20 flex items-center justify-center text-2xl">
              {me.data.displayName[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-lg text-text-primary">{me.data.displayName}</p>
              <p className="text-text-muted text-sm">{me.data.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'XP', value: me.data.xp, color: 'text-green' },
              { label: 'Trophies', value: me.data.trophies, color: 'text-purple' },
              { label: 'Hints', value: me.data.hintBalance, color: 'text-cyan' },
              { label: 'Streak', value: `${me.data.currentStreak}d`, color: 'text-yellow' },
              { label: 'Longest', value: `${me.data.longestStreak}d`, color: 'text-yellow' },
              { label: 'Rank', value: me.data.rank, color: 'text-text-primary' },
            ].map((s) => (
              <div key={s.label} className="bg-bg border border-border rounded-xl p-3">
                <p className="text-xs text-text-muted uppercase tracking-widest">{s.label}</p>
                <p className={`text-lg font-black mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-text-muted mt-4">
            Joined {new Date(me.data.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      )}

      <div className="mt-6 bg-surface border border-border rounded-2xl p-5 max-w-xl">
        <p className="text-sm font-bold text-text-secondary mb-2">Coming in Phase 2</p>
        <ul className="text-sm text-text-muted space-y-1.5 list-disc list-inside">
          <li>Full user list with search &amp; filter</li>
          <li>Per-user progress drill-down</li>
          <li>Manual hint grant / XP adjust</li>
          <li>Ban / suspend accounts</li>
        </ul>
      </div>
    </div>
  );
}
