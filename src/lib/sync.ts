// Google sign-in + Firestore sync for checklist progress.
// Signed out: progress lives in this browser only (as before).
// Signing in: this browser's ticks are merged with your saved ticks, then every change syncs both ways.
import { useSyncExternalStore } from 'react';
import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, getFirestore, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { firebaseConfig } from '../firebase-config';
import { getProgress, replaceProgress, subscribeLocal } from './progress';

export const syncEnabled = !!firebaseConfig.apiKey;

type Status = 'off' | 'signed-out' | 'syncing' | 'synced' | 'error';
interface SyncState {
  status: Status;
  user: { name: string; email: string; photo?: string } | null;
  error?: string;
}

let sync: SyncState = { status: syncEnabled ? 'signed-out' : 'off', user: null };
const listeners = new Set<() => void>();
const set = (patch: Partial<SyncState>) => {
  sync = { ...sync, ...patch };
  listeners.forEach((l) => l());
};

export function useSync() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sync,
  );
}

const app = syncEnabled ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

// Visitor statistics (Firebase Console → Analytics). Live site only; page changes are counted automatically.
if (app && firebaseConfig.measurementId && import.meta.env.PROD) {
  import('firebase/analytics').then(async ({ getAnalytics, isSupported }) => {
    if (await isSupported()) getAnalytics(app);
  });
}

export async function signIn() {
  if (!auth) return;
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    // Some phones (e.g. home-screen apps) block popups: fall back to a full-page redirect.
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider);
    } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
      set({ status: 'error', error: code || String(e) });
    }
  }
}

export async function signOut() {
  if (auth) await fbSignOut(auth);
}

let stopRemote: (() => void) | null = null;
let stopLocal: (() => void) | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let lastRemote = '';

const same = (a: object) => JSON.stringify(Object.keys(a).sort());

async function startSync(user: User) {
  if (!db) return;
  set({ status: 'syncing', user: { name: user.displayName ?? 'You', email: user.email ?? '', photo: user.photoURL ?? undefined } });
  const ref = doc(db, 'users', user.uid);
  try {
    // First sign-in on this device: keep ticks from both sides.
    const snap = await getDoc(ref);
    const remote = (snap.data()?.progress ?? {}) as Record<string, true>;
    const merged = { ...remote, ...getProgress() };
    lastRemote = same(merged);
    replaceProgress(merged);
    await setDoc(ref, { progress: merged, updatedAt: serverTimestamp() });
    set({ status: 'synced', error: undefined });
  } catch (e) {
    set({ status: 'error', error: (e as { code?: string }).code ?? String(e) });
    return;
  }

  // Changes from your other devices.
  stopRemote = onSnapshot(
    ref,
    (s) => {
      if (s.metadata.hasPendingWrites) return;
      const remote = (s.data()?.progress ?? {}) as Record<string, true>;
      lastRemote = same(remote);
      if (same(getProgress()) !== lastRemote) replaceProgress(remote);
      set({ status: 'synced' });
    },
    (e) => set({ status: 'error', error: e.code }),
  );

  // Changes made here: push shortly after you stop tapping.
  stopLocal = subscribeLocal(() => {
    if (same(getProgress()) === lastRemote) return;
    set({ status: 'syncing' });
    clearTimeout(pushTimer);
    pushTimer = setTimeout(async () => {
      try {
        const p = getProgress();
        lastRemote = same(p);
        await setDoc(ref, { progress: p, updatedAt: serverTimestamp() });
        set({ status: 'synced' });
      } catch (e) {
        set({ status: 'error', error: (e as { code?: string }).code ?? String(e) });
      }
    }, 600);
  });
}

function stopSync() {
  stopRemote?.();
  stopLocal?.();
  stopRemote = stopLocal = null;
  clearTimeout(pushTimer);
}

if (auth) {
  getRedirectResult(auth).catch((e) => set({ status: 'error', error: e.code }));
  onAuthStateChanged(auth, (user) => {
    stopSync();
    if (user) startSync(user);
    else set({ status: 'signed-out', user: null });
  });
}
