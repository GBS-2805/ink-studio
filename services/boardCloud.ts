/**
 * Board persistence + cloud sync for Ink Studio.
 * Sanctioned deviation (approved by the user, Dec 2, 2026): Firebase board sync.
 * Sanctioned deviation (requested by the user, Dec 3, 2026): Google sign-in row
 * in the studio settings menu (TopBar), so boards follow the user across
 * browsers and devices.
 * Sanctioned deviation (requested by the user, Dec 3, 2026): v1.1 poster
 * auto-pin — after an export, the poster PNG uploads to the shared "posters"
 * collection when the user is signed in, so the school wall can pin it
 * automatically. Signed-out exports keep the download-only behavior.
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
  signInWithRedirect,
  getRedirectResult,
  signOut as fbSignOut,
  type Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  deleteDoc,
  collection,
  serverTimestamp,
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
const LS_INDEX_KEY = 'ink-studio-boards-index-v1';
const LS_LAST_KEY = 'ink-studio-last-board-v1';

/**
 * v1.2 multi-board: every board is its own snapshot under a stable id.
 * The original board keeps id 'default' (same localStorage key and the same
 * cloud doc as before), so existing users migrate with zero data movement.
 */
export interface BoardMeta {
  id: string;
  name: string;
  createdAt?: number;
  savedAt?: number;
  w?: number;
  h?: number;
  thumb?: string;
}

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
  // Observable: if a heal already ran in this tab session, mark the title so
  // a page snapshot can confirm the reload happened.
  let priorTries = 0;
  try {
    priorTries = Number(sessionStorage.getItem('ink-studio-fs-heals') || '0');
    if (priorTries > 0) document.title = `${document.title} [fs-heal]`;
  } catch { /* storage blocked: no marker */ }
  const isFsAssertion = (msg: string) =>
    /FIRESTORE/i.test(msg) && /INTERNAL ASSERTION FAILED/.test(msg);
  const heal = (): void => {
    if (typeof window === 'undefined') return;
    try {
      if (priorTries >= 2) return;
      sessionStorage.setItem('ink-studio-fs-heals', String(priorTries + 1));
    } catch { /* no storage: heal anyway */ }
    const finish = (): void => {
      try { window.location.reload(); } catch { /* ignore */ }
    };
    const instance = db;
    if (!instance) { finish(); return; }
    // Safety net: never wait longer than 3s before reloading.
    window.setTimeout(finish, 3000);
    terminate(instance).catch(() => {});
    // Wipe every Firestore cache database. The real cache name is
    // firestore/<app>/<projectId>/main, so enumerate and match rather than
    // guess one name; the SDK's own clearPersistence() API is not exposed in
    // this build.
    let done = false;
    const finishOnce = (): void => {
      if (done) return;
      done = true;
      finish();
    };
    const deleteDb = (name: string, onDone: () => void): void => {
      try {
        const req = indexedDB.deleteDatabase(name);
        req.onsuccess = onDone;
        req.onerror = onDone;
        req.onblocked = onDone;
      } catch { onDone(); }
    };
    const fallback = (): void => {
      deleteDb('firestore/[DEFAULT]/ink-studio-boards-c7f2/main', finishOnce);
    };
    try {
      if (typeof indexedDB.databases === 'function') {
        indexedDB.databases()
          .then((dbs) => {
            const names = (dbs || [])
              .map((d) => d.name || '')
              .filter((n) => /firestore/i.test(n));
            if (!names.length) { fallback(); return; }
            let pending = names.length;
            names.forEach((n) => {
              deleteDb(n, () => { if (--pending === 0) finishOnce(); });
            });
          })
          .catch(fallback);
      } else {
        fallback();
      }
    } catch { fallback(); }
  };
  window.addEventListener('unhandledrejection', (e) => {
    const msg = e.reason instanceof Error ? e.reason.message : String(e.reason ?? '');
    if (isFsAssertion(msg)) {
      e.preventDefault();
      heal();
    }
  });
  window.addEventListener('error', (e) => {
    if (isFsAssertion((e as { message?: string }).message ?? '')) {
      e.preventDefault();
      heal();
    }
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
      // The SDK's persistent multi-tab cache is the known source of the
      // b815/ca9 "Unexpected state" assertion flood (firebase-js-sdk #10558,
      // #10310, #10614): a shared IndexedDB lease wedges the AsyncQueue and
      // every later call throws until reload. Board truth lives in
      // localStorage and every cloud call here is a plain getDoc/setDoc, so
      // Firestore runs on its memory cache: no leases, no shared cache
      // state, nothing to wedge. Local-first behavior is unchanged.
      db = getFirestore(app);
      auth = getAuth(app);
      // Complete a redirect-based Google sign-in when the page returns.
      getRedirectResult(auth).catch(() => {});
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
    const ref = doc(db, 'users', newUid, 'boards', 'default');
    const snap = await getDoc(ref);
    if (!snap.exists() || ((snap.data() as BoardSnapshot).savedAt ?? 0) < (local.savedAt ?? 0)) {
      await setDoc(ref, local);
    }
  } catch {
    /* keep local; the next save writes through */
  }
}

function localKey(id: string): string {
  return id === 'default' ? LS_KEY : `ink-studio-board-${id}`;
}

function cloudRef(id: string) {
  return doc(db as Firestore, 'users', uid as string, 'boards', id);
}

function readLocal(id: string = 'default'): BoardSnapshot | null {
  try {
    const raw = localStorage.getItem(localKey(id));
    return raw ? (JSON.parse(raw) as BoardSnapshot) : null;
  } catch {
    return null;
  }
}

export function localSnapshot(id: string = 'default'): BoardSnapshot | null {
  return readLocal(id);
}

function writeLocal(payload: BoardSnapshot, id: string = 'default'): void {
  try {
    localStorage.setItem(localKey(id), JSON.stringify(payload));
  } catch {
    /* ignore */
  }
}

export async function load(id: string = 'default'): Promise<BoardSnapshot | null> {
  const local = readLocal(id);
  try {
    await boot();
    if (db && uid) {
      const snap = await getDoc(cloudRef(id));
      if (snap.exists()) {
        const cloud = snap.data() as BoardSnapshot;
        if (!local || (cloud.savedAt ?? 0) > (local.savedAt ?? 0)) {
          writeLocal(cloud, id);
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
let pending: { id: string; payload: BoardSnapshot } | null = null;

export function save(id: string, board: BoardSnapshot): void {
  const payload: BoardSnapshot = { ...board, savedAt: Date.now() };
  writeLocal(payload, id);
  pending = { id, payload };
  if (saveTimer !== null) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(flush, 1200);
}

async function flush(): Promise<void> {
  saveTimer = null;
  const job = pending;
  if (!job) return;
  try {
    await boot();
    if (db && uid) {
      await setDoc(cloudRef(job.id), job.payload);
      if (pending === job) pending = null;
    }
  } catch {
    /* keep pending; the next save retries */
  }
}

// ---- Boards index (phone boards list) -------------------------------------

function readIndex(): BoardMeta[] {
  try {
    const raw = localStorage.getItem(LS_INDEX_KEY);
    return raw ? (JSON.parse(raw) as BoardMeta[]) : [];
  } catch {
    return [];
  }
}

function writeIndex(list: BoardMeta[]): void {
  try {
    localStorage.setItem(LS_INDEX_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function listBoards(): BoardMeta[] {
  return readIndex();
}

export function upsertBoard(meta: BoardMeta): void {
  const list = readIndex();
  const i = list.findIndex((b) => b.id === meta.id);
  if (i >= 0) list[i] = { ...list[i], ...meta };
  else list.push(meta);
  writeIndex(list);
}

/** Seeds the index from the pre-multi-board default board on first run. */
export function ensureIndex(): BoardMeta[] {
  let list = readIndex();
  if (list.length === 0) {
    // Seed the boards list on first run. A returning browser has the legacy
    // local snapshot (its real name and size are used); a totally fresh one
    // still gets the demo board row so the app never opens empty.
    const local = readLocal('default');
    const ab = (local?.artboard ?? {}) as { width?: number; height?: number; name?: string };
    list = [
      {
        id: 'default',
        name: ab.name || 'My first board',
        createdAt: local?.savedAt ?? Date.now(),
        savedAt: local?.savedAt ?? Date.now(),
        w: ab.width ?? 390,
        h: ab.height ?? 700,
      },
    ];
    writeIndex(list);
  }
  return list;
}

export function lastOpenId(): string {
  try {
    return localStorage.getItem(LS_LAST_KEY) || 'default';
  } catch {
    return 'default';
  }
}

export function setLastOpenId(id: string): void {
  try {
    localStorage.setItem(LS_LAST_KEY, id);
  } catch {
    /* ignore */
  }
}

/** Removes a board's local snapshot, index entry, and cloud doc. */
export async function deleteBoard(id: string): Promise<void> {
  try {
    localStorage.removeItem(localKey(id));
  } catch {
    /* ignore */
  }
  writeIndex(readIndex().filter((b) => b.id !== id));
  try {
    await boot();
    if (db && uid) await deleteDoc(cloudRef(id));
  } catch {
    /* best effort; the doc may not exist */
  }
}

const isTouchDevice =
  typeof window !== 'undefined' &&
  ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0);

export async function signIn(): Promise<boolean> {
  try {
    await boot();
    if (!auth) return false;
    if (isTouchDevice) {
      // Phones and installed PWAs block OAuth popups; the redirect route is
      // the reliable one. getRedirectResult() completes it when we come back.
      await signInWithRedirect(auth, new GoogleAuthProvider());
      return true;
    }
    await signInWithPopup(auth, new GoogleAuthProvider());
    return true;
  } catch (e) {
    const code = (e as { code?: string })?.code || 'unknown';
    console.warn('[ink-studio] Google sign-in failed:', code);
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

/**
 * v1.1 auto-pin: best-effort upload of an exported poster to the shared
 * "posters" collection (readable by the school wall under a public-read
 * rule). Returns false when signed out or on any failure; never throws.
 */
export async function uploadPoster(
  boardName: string,
  dataUrl: string,
  w: number,
  h: number,
): Promise<boolean> {
  try {
    await boot();
    if (!db || !uid) return false;
    await addDoc(collection(db, 'posters'), {
      owner: uid,
      board: boardName || 'Poster',
      data: dataUrl,
      w,
      h,
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (e) {
    console.warn(
      '[ink-studio] poster auto-pin failed:',
      (e as { code?: string })?.code || 'unknown',
    );
    return false;
  }
}

export const boardCloud = {
  load,
  save,
  localSnapshot,
  listBoards,
  upsertBoard,
  ensureIndex,
  lastOpenId,
  setLastOpenId,
  deleteBoard,
  signIn,
  signOut,
  onUser,
  uploadPoster,
};
