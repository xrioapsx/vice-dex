import { useState } from 'react';
import { signIn, signOut, syncEnabled, useSync } from '../lib/sync';

const DOT: Record<string, string> = { synced: 'bg-emerald-400', syncing: 'bg-neon-yellow animate-pulse', error: 'bg-red-400' };
const LABEL: Record<string, string> = { synced: 'Progress synced', syncing: 'Syncing…', error: 'Sync problem' };

/** Header sign-in button / account menu. Hidden when Firebase isn't configured. */
export function Account() {
  const s = useSync();
  const [open, setOpen] = useState(false);
  if (!syncEnabled) return null;

  if (!s.user)
    return (
      <div className="flex items-center gap-2">
        {s.status === 'error' && <span className="text-xs text-red-300" title={s.error}>Sign-in failed</span>}
        <button onClick={signIn} className="rounded-lg border border-neon-pink/50 px-3 py-1.5 text-sm font-medium text-neon-pink hover:bg-neon-pink/10">
          Sign in to sync
        </button>
      </div>
    );

  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-white/5" aria-label="Account">
        {s.user.photo ? (
          <img src={s.user.photo} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" />
        ) : (
          <span className="grid h-7 w-7 place-items-center rounded-full bg-neon-pink/20 text-xs font-bold text-neon-pink">{s.user.name[0]}</span>
        )}
        <span className={`h-2 w-2 rounded-full ${DOT[s.status] ?? 'bg-zinc-500'}`} title={LABEL[s.status]} />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-64 rounded-xl border border-white/10 bg-night-900 p-3 text-sm shadow-xl">
          <div className="font-medium text-white">{s.user.name}</div>
          <div className="truncate text-xs text-zinc-400">{s.user.email}</div>
          <div className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
            <span className={`h-2 w-2 rounded-full ${DOT[s.status] ?? 'bg-zinc-500'}`} />
            {LABEL[s.status] ?? ''}
            {s.status === 'error' && <span className="text-red-300">({s.error})</span>}
          </div>
          <button
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="mt-3 w-full rounded-lg border border-white/10 px-3 py-1.5 text-zinc-300 hover:border-red-400/60 hover:text-red-300"
          >
            Sign out
          </button>
          <p className="mt-2 text-[11px] leading-snug text-zinc-500">Signing out keeps your ticks on this device. They sync again next time you sign in.</p>
        </div>
      )}
    </div>
  );
}
