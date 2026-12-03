/**
 * Board persistence + cloud sync for Ink Studio.
 * Sanctioned deviation (approved by the user, Dec 2, 2026): Firebase board sync.
 *
 * - Local cache: localStorage (instant paint, offline-first).
 * - Cloud: Firestore doc keyed to a silent anonymous sign-in.
 * - On load, the newer of local vs cloud wins; offline edits are kept and
 *   written through on the next save.
 * - No UI is added by this module.
 */
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  doc,
  getDoc,
  setDoc,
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

let db: Firestore | null = null;
let uid: string | null = null;
let bootPromise: Promise<void> | null = null;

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
      const auth = getAuth(app);
      await new Promise<void>((resolve) => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          unsub();
          resolve();
        };
        const unsub = onAuthStateChanged(auth, (user) => {
          if (user) {
            uid = user.uid;
            done();
          }
        });
        signInAnonymously(auth).catch(() => done());
        window.setTimeout(done, 10000);
      });
    } catch {
      // Offline or blocked: local-only mode.
      db = null;
      uid = null;
    }
  })();
  return bootPromise;
}

function readLocal(): BoardSnapshot | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as BoardSnapshot) : null;
  } catch {
    return null;
  }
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

export const boardCloud = { load, save };
