import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, apiErr } from '../api/client';

type Module = 'NUMBER_FLOW' | 'LOGIC_LAB';
type Level = {
  id: string; module: Module; index: number; title: string;
  difficulty: string; xpReward: number; hintReward: number;
  cleared: boolean; locked: boolean; attempts: number;
};

const diffColor: Record<string, string> = {
  EASY: 'text-green border-green/30 bg-green/5',
  MEDIUM: 'text-yellow border-yellow/30 bg-yellow/5',
  HARD: 'text-red border-red/30 bg-red/5',
  EXPERT: 'text-purple border-purple/30 bg-purple/5',
};

const BLANK_NF = JSON.stringify({ startValue: 5, targetValue: 12, allowedOperations: ['ADD', 'MULTIPLY'], operands: [2, 3, 7], maxSteps: 2 }, null, 2);
const BLANK_LL = JSON.stringify({ question: '', nodes: [], options: [{ id: 'a', label: 'Option A' }, { id: 'b', label: 'Option B' }], correctOptionId: 'a', explanation: '' }, null, 2);

export default function Levels() {
  const qc = useQueryClient();
  const [mod, setMod] = useState<Module>('NUMBER_FLOW');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ title: '', difficulty: 'EASY', xpReward: 100, hintReward: 1, payload: BLANK_NF });
  const [payloadError, setPayloadError] = useState('');
  const [globalErr, setGlobalErr] = useState('');

  const levelsQ = useQuery({
    queryKey: ['admin-levels', mod],
    queryFn: () => api.get(`levels/${mod}`).json<{ items: Level[] }>(),
  });

  const addMutation = useMutation({
    mutationFn: async () => {
      let payload: unknown;
      try { payload = JSON.parse(form.payload); setPayloadError(''); }
      catch { setPayloadError('Invalid JSON'); return; }
      const items = levelsQ.data?.items ?? [];
      const nextIndex = (items[items.length - 1]?.index ?? 0) + 1;
      await api.post('levels', { json: { module: mod, index: nextIndex, title: form.title, difficulty: form.difficulty, xpReward: Number(form.xpReward), hintReward: Number(form.hintReward), payload } });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-levels', mod] }); setAdding(false); setGlobalErr(''); },
    onError: async (e) => setGlobalErr(await apiErr(e)),
  });

  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-2xl font-black flex-1 min-w-fit">Levels</h1>
        <div className="flex flex-wrap gap-2">
          {(['NUMBER_FLOW', 'LOGIC_LAB'] as Module[]).map((m) => (
            <button key={m} onClick={() => { setMod(m); setAdding(false); }}
              className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all ${mod === m ? 'border-cyan text-cyan bg-cyan/10' : 'border-border text-text-secondary hover:border-cyan/50'}`}>
              {m === 'NUMBER_FLOW' ? 'Number Flow' : 'Logic Lab'}
            </button>
          ))}
          <button onClick={() => { setAdding(!adding); setForm({ title: '', difficulty: 'EASY', xpReward: 100, hintReward: 1, payload: mod === 'NUMBER_FLOW' ? BLANK_NF : BLANK_LL }); }}
            className="px-4 py-2 rounded-xl bg-cyan text-bg text-sm font-bold hover:opacity-90 transition-all">
            + Add Level
          </button>
        </div>
      </div>

      {adding && (
        <div className="bg-surface border border-cyan/20 rounded-2xl p-6 mb-6">
          <h2 className="text-sm font-bold text-cyan uppercase tracking-widest mb-4">New Level — {mod}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="col-span-2">
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-1">Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan" />
            </div>
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-1">Difficulty</label>
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                className="w-full bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan">
                {['EASY', 'MEDIUM', 'HARD', 'EXPERT'].map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-1">XP Reward</label>
              <input type="number" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: Number(e.target.value) })}
                className="w-full bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-cyan" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs text-text-muted uppercase tracking-widest mb-1">
                Payload (JSON) {payloadError && <span className="text-red ml-2">{payloadError}</span>}
              </label>
              <textarea rows={8} value={form.payload} onChange={(e) => setForm({ ...form, payload: e.target.value })}
                className="w-full bg-bg border border-border rounded-xl px-3 py-2 text-xs text-text-primary font-mono focus:outline-none focus:border-cyan resize-none" />
            </div>
          </div>
          {globalErr && <p className="text-red text-sm mb-3">{globalErr}</p>}
          <div className="flex gap-3">
            <button onClick={() => addMutation.mutate()} disabled={!form.title || addMutation.isPending}
              className="px-5 py-2 rounded-xl bg-cyan text-bg text-sm font-bold disabled:opacity-50 hover:opacity-90">
              {addMutation.isPending ? 'Saving…' : 'Save Level'}
            </button>
            <button onClick={() => setAdding(false)} className="px-5 py-2 rounded-xl border border-border text-sm text-text-secondary hover:text-text-primary">Cancel</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {levelsQ.isLoading && <p className="text-text-muted text-sm">Loading…</p>}
        {levelsQ.data?.items.map((lvl) => (
          <div key={lvl.id} className="bg-surface border border-border rounded-2xl px-5 py-4 flex items-center gap-4">
            <span className="text-2xl font-black text-text-muted w-8">{lvl.index}</span>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-text-primary truncate">{lvl.title}</p>
              <p className="text-xs text-text-muted mt-0.5">{lvl.xpReward} XP · {lvl.attempts} attempts</p>
            </div>
            <span className={`px-3 py-1 rounded-full border text-xs font-bold ${diffColor[lvl.difficulty] ?? ''}`}>
              {lvl.difficulty}
            </span>
            {lvl.cleared && <span className="px-3 py-1 rounded-full text-xs font-bold text-green border border-green/30 bg-green/5">CLEARED</span>}
          </div>
        ))}
      </div>
    </div>
  );
}
