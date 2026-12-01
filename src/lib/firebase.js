import { initializeApp } from 'firebase/app'
import {
  doc,
  getDocFromServer,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
)

let db = null

if (isFirebaseConfigured) {
  const app = initializeApp(firebaseConfig)
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  })
}

export { db }

const CLIENT_ID_KEY = 'dash:clientId'
const OFFSET_STORAGE_KEY = 'dash:clockOffset'

export function getClientId() {
  try {
    let id = localStorage.getItem(CLIENT_ID_KEY)
    if (!id) {
      id =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`
      localStorage.setItem(CLIENT_ID_KEY, id)
    }
    return id
  } catch {
    return `ephemeral-${Math.random().toString(36).slice(2)}`
  }
}

export function loadSavedClockOffset() {
  try {
    const raw = localStorage.getItem(OFFSET_STORAGE_KEY)
    if (!raw) return 0
    const parsed = Number(raw)
    return Number.isFinite(parsed) ? parsed : 0
  } catch {
    return 0
  }
}

function saveClockOffset(offsetMs) {
  try {
    localStorage.setItem(OFFSET_STORAGE_KEY, String(Math.round(offsetMs)))
  } catch {
    // Ignore storage errors
  }
}

/**
 * Estimates (serverEpochMs - localDateNowMs) by writing a Firestore
 * serverTimestamp() probe and reading it back directly from the server.
 * Uses the round-trip midpoint to minimize network latency skew.
 */
export async function calibrateServerTimeOffset() {
  if (!db || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return loadSavedClockOffset()
  }

  const probeRef = doc(db, '_clockSync', getClientId())

  async function sample() {
    const t0 = Date.now()
    await setDoc(probeRef, { ts: serverTimestamp() })
    const snap = await getDocFromServer(probeRef)
    const t1 = Date.now()
    const ts = snap.data()?.ts
    if (!ts || typeof ts.toMillis !== 'function') return null
    const serverMs = ts.toMillis()
    const rtt = t1 - t0
    const midpoint = t0 + rtt / 2
    return { offset: serverMs - midpoint, rtt }
  }

  try {
    // Take two samples and pick the one with lower RTT for tighter accuracy
    const s1 = await sample()
    const s2 = await sample()
    const best =
      s1 && s2 ? (s2.rtt <= s1.rtt ? s2 : s1) : (s2 ?? s1)

    if (best && Number.isFinite(best.offset)) {
      const rounded = Math.round(best.offset)
      saveClockOffset(rounded)
      return rounded
    }
  } catch {
    // Offline or network glitch — fall back to last known offset
  }

  return loadSavedClockOffset()
}
