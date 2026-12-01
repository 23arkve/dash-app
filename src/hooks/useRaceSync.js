import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import {
  calibrateServerTimeOffset,
  db,
  isFirebaseConfigured,
  loadSavedClockOffset,
} from '../lib/firebase'

const SESSION_KEY = 'dash:session'
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateRaceCode(length = 6) {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return code
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      !parsed ||
      typeof parsed.code !== 'string' ||
      !parsed.code.trim() ||
      (parsed.role !== 'organizer' && parsed.role !== 'recorder')
    ) {
      return null
    }
    return {
      code: parsed.code.trim().toUpperCase(),
      role: parsed.role,
      recorderName:
        typeof parsed.recorderName === 'string' && parsed.recorderName.trim()
          ? parsed.recorderName.trim()
          : parsed.role === 'organizer'
            ? 'Organizer'
            : 'Recorder',
    }
  } catch {
    return null
  }
}

function saveSession(session) {
  try {
    if (!session) {
      localStorage.removeItem(SESSION_KEY)
    } else {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    }
  } catch {
    // Ignore storage errors
  }
}

export function useRaceSync() {
  const [session, setSession] = useState(loadSession)
  const [raceDoc, setRaceDoc] = useState(null)
  const [runners, setRunners] = useState([])
  const [loadingRace, setLoadingRace] = useState(() => Boolean(loadSession()))
  const [raceError, setRaceError] = useState('')
  const [notice, setNotice] = useState(null)

  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )
  const [racePending, setRacePending] = useState(false)
  const [runnersPendingCount, setRunnersPendingCount] = useState(0)
  const [inFlightWrites, setInFlightWrites] = useState(0)
  const [clockOffset, setClockOffset] = useState(loadSavedClockOffset)
  const [clockSynced, setClockSynced] = useState(false)

  const clockOffsetRef = useRef(clockOffset)
  useEffect(() => {
    clockOffsetRef.current = clockOffset
  }, [clockOffset])

  const noticeTimerRef = useRef(null)
  const showNotice = useCallback((message, variant = 'info') => {
    setNotice({ message, variant })
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current)
    noticeTimerRef.current = setTimeout(() => setNotice(null), 4000)
  }, [])

  const getServerNow = useCallback(
    () => Date.now() + clockOffsetRef.current,
    [],
  )

  // Track browser online / offline status
  useEffect(() => {
    function handleOnline() {
      setIsOnline(true)
    }
    function handleOffline() {
      setIsOnline(false)
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Calibrate server clock offset whenever connected & online
  useEffect(() => {
    if (!db || !session || !isOnline) return
    let cancelled = false
    calibrateServerTimeOffset().then((offset) => {
      if (!cancelled) {
        setClockOffset(offset)
        setClockSynced(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [session, isOnline])

  // Persist session changes
  useEffect(() => {
    saveSession(session)
  }, [session])

  // Real-time Firestore listeners for the active race and its runners subcollection
  useEffect(() => {
    if (!db || !session?.code) return

    const code = session.code
    const raceRef = doc(db, 'races', code)
    const runnersCol = collection(db, 'races', code, 'runners')

    const unsubRace = onSnapshot(
      raceRef,
      { includeMetadataChanges: true },
      (snap) => {
        setLoadingRace(false)
        setRacePending(snap.metadata.hasPendingWrites)
        if (!snap.exists()) {
          if (!snap.metadata.fromCache) {
            setRaceDoc(null)
            setRaceError(`Race "${code}" was not found.`)
          }
          return
        }
        const data = snap.data()
        setRaceError('')
        setRaceDoc({
          code: data.code || code,
          name: data.name || 'Dash Race',
          organizerPin: data.organizerPin || '',
          startTime:
            typeof data.startTime === 'number' && Number.isFinite(data.startTime)
              ? data.startTime
              : null,
          stopTime:
            typeof data.stopTime === 'number' && Number.isFinite(data.stopTime)
              ? data.stopTime
              : null,
        })
      },
      (err) => {
        setLoadingRace(false)
        setRaceError(err?.message || 'Unable to sync race.')
      },
    )

    const unsubRunners = onSnapshot(
      runnersCol,
      { includeMetadataChanges: true },
      (snap) => {
        let pending = 0
        const list = []
        snap.forEach((docSnap) => {
          const d = docSnap.data()
          const bib = Number(d.bib ?? docSnap.id)
          if (!Number.isFinite(bib)) return
          const hasPending = docSnap.metadata.hasPendingWrites
          if (hasPending) pending++
          list.push({
            id: String(bib),
            bib,
            name: typeof d.name === 'string' ? d.name : '',
            finishedAt:
              typeof d.finishedAt === 'number' && Number.isFinite(d.finishedAt)
                ? d.finishedAt
                : null,
            recordedBy: typeof d.recordedBy === 'string' ? d.recordedBy : null,
            recordedAt:
              typeof d.recordedAt === 'number' && Number.isFinite(d.recordedAt)
                ? d.recordedAt
                : null,
            hasPendingWrites: hasPending,
          })
        })
        list.sort((a, b) => a.bib - b.bib)
        setRunners(list)
        setRunnersPendingCount(pending)
      },
    )

    return () => {
      unsubRace()
      unsubRunners()
    }
  }, [session?.code])

  const startTime = raceDoc?.startTime ?? null
  const stopTime = startTime !== null ? (raceDoc?.stopTime ?? null) : null
  const raceState =
    startTime === null ? 'idle' : stopTime === null ? 'running' : 'stopped'

  const isStarted = raceState !== 'idle'
  const isRunning = raceState === 'running'
  const isStopped = raceState === 'stopped'
  const isOrganizer = session?.role === 'organizer'

  const pendingCount = runnersPendingCount + (racePending ? 1 : 0)
  const isSyncing = pendingCount > 0 || inFlightWrites > 0

  const results = useMemo(() => {
    const finished = []
    const unfinished = []

    for (const runner of runners) {
      if (startTime !== null && runner.finishedAt !== null) {
        finished.push({
          ...runner,
          elapsed: Math.max(0, runner.finishedAt - startTime),
          status: 'finished',
        })
      } else {
        unfinished.push({
          ...runner,
          elapsed: null,
          status:
            raceState === 'stopped'
              ? 'dnf'
              : raceState === 'running'
                ? 'racing'
                : 'idle',
        })
      }
    }

    finished.sort((a, b) => a.elapsed - b.elapsed || a.bib - b.bib)

    const ranked = finished.map((runner, index) => ({
      ...runner,
      rank: index + 1,
    }))

    const unranked = unfinished.map((runner) => ({
      ...runner,
      rank: null,
    }))

    return {
      finished: ranked,
      unfinished: unranked,
      all: [...ranked, ...unranked],
    }
  }, [runners, startTime, raceState])

  // Lobby actions
  async function createRace({ raceName = '', organizerName = '', pin = '' }) {
    if (!db) {
      return { ok: false, error: 'Firebase is not configured in .env.' }
    }
    const trimmedPin = pin.trim()
    if (trimmedPin.length < 4) {
      return { ok: false, error: 'Organizer PIN must be at least 4 characters.' }
    }

    const displayName = organizerName.trim() || 'Organizer'

    try {
      let code = ''
      for (let attempt = 0; attempt < 5; attempt++) {
        const candidate = generateRaceCode(6)
        const existing = await getDoc(doc(db, 'races', candidate))
        if (!existing.exists()) {
          code = candidate
          break
        }
      }
      if (!code) {
        return { ok: false, error: 'Could not generate a unique code. Try again.' }
      }

      const initialDoc = {
        code,
        name: raceName.trim() || 'Dash Race',
        organizerPin: trimmedPin,
        startTime: null,
        stopTime: null,
        createdAt: serverTimestamp(),
      }

      await setDoc(doc(db, 'races', code), initialDoc)
      setLoadingRace(true)
      setRaceError('')
      setSession({ code, role: 'organizer', recorderName: displayName })
      return { ok: true, code }
    } catch (err) {
      return {
        ok: false,
        error: err?.message || 'Failed to create race. Check your connection.',
      }
    }
  }

  async function joinRace({
    code: rawCode = '',
    recorderName = '',
    asOrganizer = false,
    pin = '',
  }) {
    if (!db) {
      return { ok: false, error: 'Firebase is not configured in .env.' }
    }

    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (!code) {
      return { ok: false, error: 'Enter a race code.' }
    }

    const trimmedName = recorderName.trim()
    if (!asOrganizer && !trimmedName) {
      return { ok: false, error: 'Enter your name so finishes can be attributed.' }
    }
    if (asOrganizer && !pin.trim()) {
      return { ok: false, error: 'Enter the organizer PIN.' }
    }

    try {
      const snap = await getDoc(doc(db, 'races', code))
      if (!snap.exists()) {
        return {
          ok: false,
          error: `Race "${code}" not found. Double-check the code.`,
        }
      }
      const data = snap.data()
      if (asOrganizer && pin.trim() !== String(data.organizerPin || '')) {
        return { ok: false, error: 'Incorrect organizer PIN.' }
      }

      setLoadingRace(true)
      setRaceError('')
      setSession({
        code,
        role: asOrganizer ? 'organizer' : 'recorder',
        recorderName: trimmedName || 'Organizer',
      })
      return { ok: true, code }
    } catch (err) {
      return {
        ok: false,
        error: err?.message || 'Could not join race. Check your connection.',
      }
    }
  }

  function unlockOrganizer(pin) {
    if (!raceDoc) return { ok: false, error: 'Race not loaded.' }
    if (pin.trim() !== String(raceDoc.organizerPin || '')) {
      return { ok: false, error: 'Incorrect organizer PIN.' }
    }
    setSession((prev) => (prev ? { ...prev, role: 'organizer' } : prev))
    showNotice('Organizer controls unlocked.', 'success')
    return { ok: true }
  }

  function leaveRace() {
    setSession(null)
    setRaceDoc(null)
    setRunners([])
    setRaceError('')
    setLoadingRace(false)
    setNotice(null)
  }

  // Organizer-only actions
  function addRunner(rawBib, rawName) {
    if (!db || !session || !isOrganizer) {
      return { ok: false, error: 'Only the organizer can register walkers.' }
    }
    if (stopTime !== null) {
      return { ok: false, error: 'Registration is locked once the race is stopped.' }
    }

    const trimmedBib = String(rawBib).trim()
    const trimmedName = String(rawName).trim()

    if (!trimmedBib && !trimmedName) {
      return { ok: false, error: 'Bib number and walker name are required.' }
    }
    if (!trimmedBib) {
      return { ok: false, error: 'Bib number is required.' }
    }
    if (!/^\d+$/.test(trimmedBib) || Number(trimmedBib) <= 0) {
      return { ok: false, error: 'Bib number must be a positive whole number.' }
    }
    if (!trimmedName) {
      return { ok: false, error: 'Walker name is required.' }
    }

    const bib = Number(trimmedBib)
    if (runners.some((r) => r.bib === bib)) {
      return { ok: false, error: `Bib #${bib} is already registered.` }
    }

    const runnerRef = doc(db, 'races', session.code, 'runners', String(bib))
    const payload = {
      bib,
      name: trimmedName,
      finishedAt: null,
      recordedBy: null,
      recordedAt: null,
    }

    // Fire without blocking so offline registration also feels instant
    setDoc(runnerRef, payload).catch((err) => {
      showNotice(err?.message || `Failed to save bib #${bib}.`, 'error')
    })

    return { ok: true }
  }

  function removeRunner(bib) {
    if (!db || !session || !isOrganizer) return
    const runnerRef = doc(db, 'races', session.code, 'runners', String(bib))
    deleteDoc(runnerRef).catch((err) => {
      showNotice(err?.message || `Failed to remove bib #${bib}.`, 'error')
    })
  }

  async function editRunner(bib, { name, elapsedMs }) {
    if (!db || !session || !isOrganizer) {
      return { ok: false, error: 'Only the organizer can edit walkers.' }
    }

    const trimmedName = String(name ?? '').trim()
    if (!trimmedName) {
      return { ok: false, error: 'Walker name is required.' }
    }

    const hasTimeChange = elapsedMs !== undefined
    if (hasTimeChange) {
      if (startTime === null) {
        return { ok: false, error: 'Start the race before editing times.' }
      }
      if (
        typeof elapsedMs !== 'number' ||
        !Number.isFinite(elapsedMs) ||
        elapsedMs < 0
      ) {
        return { ok: false, error: 'Enter a valid non-negative time.' }
      }
    }

    const runnerRef = doc(db, 'races', session.code, 'runners', String(bib))
    const existing = runners.find((r) => r.bib === Number(bib))

    const payload = { name: trimmedName }
    let needsClearFirst = false

    if (hasTimeChange) {
      const newFinishedAt = startTime + Math.round(elapsedMs)
      payload.finishedAt = newFinishedAt
      payload.recordedBy = session.recorderName || 'Organizer'
      payload.recordedAt = getServerNow()
      needsClearFirst = Boolean(
        existing &&
          existing.finishedAt !== null &&
          existing.finishedAt !== newFinishedAt,
      )
    }

    if (!navigator.onLine) {
      if (needsClearFirst) {
        updateDoc(runnerRef, {
          finishedAt: null,
          recordedBy: null,
          recordedAt: null,
        }).catch(() => {})
      }
      updateDoc(runnerRef, payload).catch(() => {})
      return { ok: true }
    }

    setInFlightWrites((n) => n + 1)
    try {
      // Clear first when changing an existing finishedAt so strict first-write-wins rules also allow edits
      if (needsClearFirst) {
        await updateDoc(runnerRef, {
          finishedAt: null,
          recordedBy: null,
          recordedAt: null,
        })
      }
      await updateDoc(runnerRef, payload)
      return { ok: true }
    } catch (err) {
      return {
        ok: false,
        error: err?.message || `Failed to update bib #${bib}.`,
      }
    } finally {
      setInFlightWrites((n) => Math.max(0, n - 1))
    }
  }

  function startRace() {
    if (!db || !session || !isOrganizer) return
    if (startTime !== null || runners.length === 0) return
    const raceRef = doc(db, 'races', session.code)
    updateDoc(raceRef, {
      startTime: getServerNow(),
      stopTime: null,
    }).catch((err) => {
      showNotice(err?.message || 'Failed to start race.', 'error')
    })
  }

  function stopRace() {
    if (!db || !session || !isOrganizer) return
    if (startTime === null || stopTime !== null) return
    const raceRef = doc(db, 'races', session.code)
    updateDoc(raceRef, {
      stopTime: getServerNow(),
    }).catch((err) => {
      showNotice(err?.message || 'Failed to stop race.', 'error')
    })
  }

  async function resetRace() {
    if (!db || !session || !isOrganizer) return
    const code = session.code
    const raceRef = doc(db, 'races', code)

    setInFlightWrites((n) => n + 1)
    try {
      const CHUNK = 400
      if (runners.length === 0) {
        const batch = writeBatch(db)
        batch.update(raceRef, { startTime: null, stopTime: null })
        await batch.commit()
      } else {
        for (let i = 0; i < runners.length; i += CHUNK) {
          const batch = writeBatch(db)
          if (i === 0) {
            batch.update(raceRef, { startTime: null, stopTime: null })
          }
          for (const r of runners.slice(i, i + CHUNK)) {
            batch.update(doc(db, 'races', code, 'runners', String(r.bib)), {
              finishedAt: null,
              recordedBy: null,
              recordedAt: null,
            })
          }
          await batch.commit()
        }
      }
    } catch (err) {
      showNotice(err?.message || 'Failed to reset race.', 'error')
    } finally {
      setInFlightWrites((n) => Math.max(0, n - 1))
    }
  }

  async function clearAll() {
    if (!db || !session || !isOrganizer) return
    const code = session.code
    const raceRef = doc(db, 'races', code)

    setInFlightWrites((n) => n + 1)
    try {
      const CHUNK = 400
      if (runners.length === 0) {
        const batch = writeBatch(db)
        batch.update(raceRef, { startTime: null, stopTime: null })
        await batch.commit()
      } else {
        for (let i = 0; i < runners.length; i += CHUNK) {
          const batch = writeBatch(db)
          if (i === 0) {
            batch.update(raceRef, { startTime: null, stopTime: null })
          }
          for (const r of runners.slice(i, i + CHUNK)) {
            batch.delete(doc(db, 'races', code, 'runners', String(r.bib)))
          }
          await batch.commit()
        }
      }
    } catch (err) {
      showNotice(err?.message || 'Failed to clear walkers.', 'error')
    } finally {
      setInFlightWrites((n) => Math.max(0, n - 1))
    }
  }

  // Shared recording actions (Organizer + Recorders)
  async function finishRunner(bib) {
    if (!db || !session || !isRunning) return

    const existing = runners.find((r) => r.bib === Number(bib))
    if (existing && existing.finishedAt !== null) {
      showNotice(
        `Bib #${bib} was already recorded by ${existing.recordedBy || 'another recorder'}.`,
        'warning',
      )
      return
    }

    const now = getServerNow()
    const recorderName = session.recorderName || 'Recorder'
    const runnerRef = doc(db, 'races', session.code, 'runners', String(bib))
    const payload = {
      finishedAt: now,
      recordedBy: recorderName,
      recordedAt: now,
    }

    // When offline, queue directly via updateDoc so local cache updates immediately
    // and Firestore merges it cleanly once reconnected.
    if (!navigator.onLine) {
      updateDoc(runnerRef, payload).catch(() => {
        // If rejected by security rules on reconnect (first write already won), ignore silently
      })
      return
    }

    // When online, use a Firestore transaction so first write strictly wins on simultaneous taps.
    setInFlightWrites((n) => n + 1)
    try {
      const outcome = await runTransaction(db, async (tx) => {
        const snap = await tx.get(runnerRef)
        if (!snap.exists()) return { won: false, reason: 'missing' }
        const data = snap.data()
        if (typeof data.finishedAt === 'number') {
          return {
            won: false,
            reason: 'exists',
            recordedBy: data.recordedBy || 'another recorder',
          }
        }
        tx.update(runnerRef, payload)
        return { won: true }
      })

      if (!outcome.won && outcome.reason === 'exists') {
        showNotice(
          `Bib #${bib} was already recorded by ${outcome.recordedBy}.`,
          'warning',
        )
      }
    } catch (err) {
      const code = err?.code || ''
      if (
        !navigator.onLine ||
        code === 'unavailable' ||
        code === 'failed-precondition'
      ) {
        // Network dropped mid-request: queue write offline
        updateDoc(runnerRef, payload).catch(() => {})
      } else {
        showNotice(err?.message || `Failed to finish bib #${bib}.`, 'error')
      }
    } finally {
      setInFlightWrites((n) => Math.max(0, n - 1))
    }
  }

  function undoFinish(bib) {
    if (!db || !session || !isRunning) return
    const runnerRef = doc(db, 'races', session.code, 'runners', String(bib))
    updateDoc(runnerRef, {
      finishedAt: null,
      recordedBy: null,
      recordedAt: null,
    }).catch((err) => {
      showNotice(err?.message || `Failed to undo bib #${bib}.`, 'error')
    })
  }

  return {
    isFirebaseConfigured,
    session,
    raceDoc,
    loadingRace,
    raceError,
    notice,
    clearNotice: () => setNotice(null),
    runners,
    startTime,
    stopTime,
    raceState,
    isStarted,
    isRunning,
    isStopped,
    isOrganizer,
    isOnline,
    isSyncing,
    pendingCount,
    clockOffset,
    clockSynced,
    results,
    finishedCount: results.finished.length,
    racingCount: isRunning ? results.unfinished.length : 0,
    dnfCount: isStopped ? results.unfinished.length : 0,
    createRace,
    joinRace,
    unlockOrganizer,
    leaveRace,
    addRunner,
    removeRunner,
    editRunner,
    startRace,
    stopRace,
    finishRunner,
    undoFinish,
    resetRace,
    clearAll,
  }
}
