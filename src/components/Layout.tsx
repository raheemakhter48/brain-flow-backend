import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../store/auth';

const nav = [
  { to: '/', label: 'Dashboard', icon: '▣' },
  { to: '/levels', label: 'Levels', icon: '⊞' },
  { to: '/users', label: 'Users', icon: '◎' },
  { to: '/notifications', label: 'Push', icon: '◈' },
];

export default function Layout() {
  const logout = useAuth((s) => s.logout);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <aside className="w-56 flex-shrink-0 bg-surface border-r border-border flex flex-col h-full">
      <div className="px-5 py-5 border-b border-border flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.jpeg" alt="Brain Flow" className="w-9 h-9 rounded-xl object-cover" />
          <div>
            <div className="flex items-center gap-1">
              <span className="text-cyan text-base font-black tracking-widest">BRAIN</span>
              <span className="text-text-secondary text-base font-black tracking-widest">FLOW</span>
            </div>
            <p className="text-text-muted text-xs tracking-wider">ADMIN PANEL</p>
          </div>
        </div>
        <button onClick={() => setOpen(false)} className="md:hidden text-text-muted hover:text-text-primary mt-1">✕</button>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            onClick={() => setOpen(false)}
            className={({ isActive }: { isActive: boolean }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-cyan/10 text-cyan border border-cyan/20'
                  : 'text-text-secondary hover:bg-elevated hover:text-text-primary'
              }`
            }
          >
            <span className="text-base">{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-border">
        <p className="text-xs text-text-muted truncate mb-2">{user?.email}</p>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full text-xs text-red-400 hover:text-red-300 py-1.5 border border-border rounded-lg hover:border-red-400/40 transition-all"
        >
          Log out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-col md:w-56 md:flex-shrink-0">
        {sidebar}
      </div>

      {/* Mobile sidebar overlay */}
      {open && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative z-50 flex flex-col w-56">
            {sidebar}
          </div>
        </div>
      )}

      <main className="flex-1 overflow-y-auto bg-bg flex flex-col">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-surface sticky top-0 z-30">
          <button onClick={() => setOpen(true)} className="text-text-secondary hover:text-cyan text-xl leading-none">☰</button>
          <img src="/logo.jpeg" alt="Brain Flow" className="w-7 h-7 rounded-lg object-cover" />
          <span className="text-cyan font-black tracking-widest text-sm">BRAIN</span>
          <span className="text-text-secondary font-black tracking-widest text-sm">FLOW</span>
        </div>
        <div className="flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
