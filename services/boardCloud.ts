/**
 * Board persistence + cloud sync for Ink Studio.
 * Sanctioned deviation (approved by the user, Dec 2, 2026): Firebase board sync.
 * Sanctioned deviation (requested by the user, Dec 3, 2026): Google sign-in row
 * in the studio settings menu (TopBar), so boards follow the user across
 * browsers and devices.
 *
 * - Local cache: localStorage (instant paint, offline-first).
 * - Cloud: Firestore doc keyed to a silent anonymous sign-in.
 * - On load, the newer of local vs cloud wins; offline edits are kept and
 *   written through on the next save.
 * - Sign-in: one-tap Google from the settings menu. Signing in carries the
 *   current board over to the Google account's cloud doc (newer savedAt wins).
 * - No other UI is added by this module.
 */
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  type Auth,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDoc,
  setDoc,
  terminate,
  type Firestore,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyB_XKIDwvWyZA7UIEax6il87fiZSl481Cg',
  authDomain: 'ink-studio-boards-c7f2.firebaseapp.com',
  projectId: 'ink-studio-boards-c7f2',
  storageBucket: 'ink-studio-boards-c7f2.firebasestorage.app',
  messagingSenderId: '718328506329',
  appId: '1:718328506329:web:3b4893f5c1ffe8616f1bc8',
};

const LS_KEY = 'ink-studio-board-v1';
const BOARD_PATH = 'default';

export interface BoardSnapshot {
  nodes?: unknown;
  artboard?: unknown;
  tokens?: unknown;
  motion?: unknown;
  savedAt?: number;
}

export interface StudioUser {
  name: string;
  isGoogle: boolean;
}

let db: Firestore | null = null;
let auth: Auth | null = null;
let uid: string | null = null;
let me: StudioUser | null = null;
let userCb: ((u: StudioUser | null) => void) | null = null;
let migratedUid: string | null = null;
let bootPromise: Promise<void> | null = null;

// Self-heal for the Firestore SDK's wedged persistent cache: when the SDK
// starts throwing "INTERNAL ASSERTION FAILED" in a loop, its local IndexedDB
// state is stuck. Wipe that cache (board data lives in localStorage; the
// cloud copy re-syncs) and reload once. The sessionStorage flag keeps the
// heal one-shot per tab session so it can never loop.
let healArmed = false;
function armFirestoreHeal(): void {
  if (healArmed) return;
  healArmed = true;
  const isFsAssertion = (msg: string) =>
    /FIRESTORE/i.test(msg) && /INTERNAL ASSERTION FAILED/.test(msg);
  const heal = (): void => {
    if (typeof window === 'undefined') return;
    try {
      if (sessionStorage.getItem('ink-studio-fs-healed')) return;
      sessionStorage.setItem('ink-studio-fs-healed', '1');
    } catch {
      /* no storage: heal anyway */
    }
    const finish = (): void => {
      try { window.location.reload(); } catch { /* ignore */ }
    };
    const instance = db;
    if (!instance) { finish(); return; }
    // Safety net: never wait longer than 3s before reloading.
    window.setTimeout(finish, 3000);
    terminate(instance).catch(() => {});
    // Wipe the SDK's persistent cache database directly (its name is
    // firestore/<projectId>; the SDK's own clearPersistence() API is not
    // exposed in this build).
    try {
      const req = indexedDB.deleteDatabase('firestore/ink-studio-boards-c7f2');
      req.onsuccess = finish;
      req.onerror = finish;
      req.onblocked = finish;
    } catch { finish(); }
    window.setTimeout(finish, 1500);
  };
  window.addEventListener('unhandledrejection', (e) => {
    const msg = e.reason instanceof Error ? e.reason.message : String(e.reason ?? '');
    if (isFsAssertion(msg)) {
      e.preventDefault();
      heal();
    }
  });
  window.addEventListener('error', (e) => {
    if (isFsAssertion((e as { message?: string }).message ?? '')) heal();
  });
  // The SDK logs these through console.error when it swallows them itself.
  const origError = window.console.error.bind(window.console);
  window.console.error = (...args: unknown[]) => {
    try {
      const msg = args
        .map((a) => (a instanceof Error ? a.message : String(a)))
        .join(' ');
      if (isFsAssertion(msg)) return;
    } catch { /* ignore */ }
    origError(...args);
  };
}

function boot(): Promise<void> {
  if (bootPromise) return bootPromise;
  bootPromise = (async () => {
    try {
      const app = initializeApp(firebaseConfig);
      try {
        db = initializeFirestore(app, {
          localCache: persistentLocalCache({
            tabManager: persistentMultipleTabManager(),
          }),
        });
      } catch {
        // Storage blocked (private mode etc.): fall back to default cache.
        db = getFirestore(app);
      }
      auth = getAuth(app);
      armFirestoreHeal();
      onAuthStateChanged(auth, async (user) => {
        const isGoogle = !!user && user.providerData.some((p) => p?.providerId === 'google.com');
        if (user) {
          uid = user.uid;
          me = { name: user.displayName || 'You', isGoogle };
        } else {
          me = null;
        }
        if (userCb) userCb(me);
        if (user && isGoogle && migratedUid !== user.uid) {
          migratedUid = user.uid;
          await migrateLocal(user.uid);
        }
        if (!user) {
          // Back to the silent anonymous identity so sync keeps working.
          signInAnonymously(auth).catch(() => {});
        }
      });
      signInAnonymously(auth).catch(() => {});
      // Boot resolves as soon as we have an identity (or offline).
      await new Promise<void>((resolve) => {
        const off = onAuthStateChanged(auth, (user) => {
          if (user) {
            off();
            resolve();
          }
        });
        window.setTimeout(() => {
          off();
          resolve();
        }, 10000);
      });
    } catch {
      // Offline or blocked: local-only mode.
      db = null;
      auth = null;
      uid = null;
    }
  })();
  return bootPromise;
}

async function migrateLocal(newUid: string): Promise<void> {
  try {
    const local = readLocal();
    if (!local || !db) return;
    const ref = doc(db, 'users', newUid, 'boards', BOARD_PATH);
    const snap = await getDoc(ref);
    if (!snap.exists() || ((snap.data() as BoardSnapshot).savedAt ?? 0) < (local.savedAt ?? 0)) {
      await setDoc(ref, local);
    }
  } catch {
    /* keep local; the next save writes through */
  }
}

function readLocal(): BoardSnapshot | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as BoardSnapshot) : null;
  } catch {
    return null;
  }
}

export function localSnapshot(): BoardSnapshot | null {
  return readLocal();
}

function writeLocal(payload: BoardSnapshot): void {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export async function load(): Promise<BoardSnapshot | null> {
  const local = readLocal();
  try {
    await boot();
    if (db && uid) {
      const snap = await getDoc(doc(db, 'users', uid, 'boards', BOARD_PATH));
      if (snap.exists()) {
        const cloud = snap.data() as BoardSnapshot;
        if (!local || (cloud.savedAt ?? 0) > (local.savedAt ?? 0)) {
          writeLocal(cloud);
          return cloud;
        }
      }
    }
  } catch {
    /* offline: fall back to local */
  }
  return local;
}

let saveTimer: number | null = null;
let pending: BoardSnapshot | null = null;

export function save(board: BoardSnapshot): void {
  const payload: BoardSnapshot = { ...board, savedAt: Date.now() };
  writeLocal(payload);
  pending = payload;
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(flush, 1200);
}

async function flush(): Promise<void> {
  saveTimer = null;
  const payload = pending;
  if (!payload) return;
  try {
    await boot();
    if (db && uid) {
      await setDoc(doc(db, 'users', uid, 'boards', BOARD_PATH), payload);
      if (pending === payload) pending = null;
    }
  } catch {
    /* keep pending; the next save retries */
  }
}

export async function signIn(): Promise<boolean> {
  try {
    await boot();
    if (!auth) return false;
    await signInWithPopup(auth, new GoogleAuthProvider());
    return true;
  } catch {
    return false;
  }
}

export async function signOut(): Promise<void> {
  try {
    if (!auth) return;
    await fbSignOut(auth);
  } catch {
    /* ignore */
  }
}

export function onUser(cb: (u: StudioUser | null) => void): () => void {
  userCb = cb;
  if (me) cb(me);
  return () => {
    if (userCb === cb) userCb = null;
  };
}

export const boardCloud = { load, save, localSnapshot, signIn, signOut, onUser };
