import { useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'dash:state'

const EMPTY_STATE = {
  runners: [],
  startTime: null,
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_STATE
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.runners)) return EMPTY_STATE

    const runners = parsed.runners
      .filter(
        (r) =>
          r &&
          typeof r.id === 'string' &&
          typeof r.bib === 'number' &&
          Number.isFinite(r.bib) &&
          typeof r.name === 'string',
      )
      .map((r) => ({
        id: r.id,
        bib: r.bib,
        name: r.name,
        finishedAt:
          typeof r.finishedAt === 'number' && Number.isFinite(r.finishedAt)
            ? r.finishedAt
            : null,
      }))

    const startTime =
      typeof parsed.startTime === 'number' && Number.isFinite(parsed.startTime)
        ? parsed.startTime
        : null

    return { runners, startTime }
  } catch {
    return EMPTY_STATE
  }
}

export function useRace() {
  const [state, setState] = useState(loadState)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [state])

  const isStarted = state.startTime !== null

  const sortedRunners = useMemo(
    () => [...state.runners].sort((a, b) => a.bib - b.bib),
    [state.runners],
  )

  const results = useMemo(() => {
    const finished = []
    const racing = []

    for (const runner of sortedRunners) {
      if (state.startTime !== null && runner.finishedAt !== null) {
        finished.push({
          ...runner,
          elapsed: Math.max(0, runner.finishedAt - state.startTime),
        })
      } else {
        racing.push({
          ...runner,
          elapsed: null,
        })
      }
    }

    finished.sort((a, b) => a.elapsed - b.elapsed || a.bib - b.bib)

    const ranked = finished.map((runner, index) => ({
      ...runner,
      rank: index + 1,
    }))

    const unranked = racing.map((runner) => ({
      ...runner,
      rank: null,
    }))

    return {
      finished: ranked,
      racing: unranked,
      all: [...ranked, ...unranked],
    }
  }, [sortedRunners, state.startTime])

  function addRunner(rawBib, rawName) {
    if (state.startTime !== null) {
      return { ok: false, error: 'Registration is locked once the race starts.' }
    }

    const trimmedBib = String(rawBib).trim()
    const trimmedName = String(rawName).trim()

    if (!trimmedBib && !trimmedName) {
      return { ok: false, error: 'Bib number and runner name are required.' }
    }
    if (!trimmedBib) {
      return { ok: false, error: 'Bib number is required.' }
    }
    if (!/^\d+$/.test(trimmedBib) || Number(trimmedBib) <= 0) {
      return { ok: false, error: 'Bib number must be a positive whole number.' }
    }
    if (!trimmedName) {
      return { ok: false, error: 'Runner name is required.' }
    }

    const bib = Number(trimmedBib)
    if (state.runners.some((r) => r.bib === bib)) {
      return { ok: false, error: `Bib #${bib} is already registered.` }
    }

    const newRunner = {
      id:
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      bib,
      name: trimmedName,
      finishedAt: null,
    }

    setState((prev) => ({
      ...prev,
      runners: [...prev.runners, newRunner],
    }))

    return { ok: true }
  }

  function removeRunner(id) {
    setState((prev) => {
      if (prev.startTime !== null) return prev
      return {
        ...prev,
        runners: prev.runners.filter((r) => r.id !== id),
      }
    })
  }

  function startRace() {
    setState((prev) => {
      if (prev.startTime !== null || prev.runners.length === 0) return prev
      return {
        ...prev,
        startTime: Date.now(),
      }
    })
  }

  function finishRunner(id) {
    const now = Date.now()
    setState((prev) => {
      if (prev.startTime === null) return prev
      return {
        ...prev,
        runners: prev.runners.map((r) =>
          r.id === id && r.finishedAt === null ? { ...r, finishedAt: now } : r,
        ),
      }
    })
  }

  function undoFinish(id) {
    setState((prev) => ({
      ...prev,
      runners: prev.runners.map((r) =>
        r.id === id ? { ...r, finishedAt: null } : r,
      ),
    }))
  }

  function resetRace() {
    setState((prev) => ({
      startTime: null,
      runners: prev.runners.map((r) => ({ ...r, finishedAt: null })),
    }))
  }

  function clearAll() {
    setState(EMPTY_STATE)
  }

  return {
    runners: sortedRunners,
    startTime: state.startTime,
    isStarted,
    results,
    finishedCount: results.finished.length,
    racingCount: results.racing.length,
    addRunner,
    removeRunner,
    startRace,
    finishRunner,
    undoFinish,
    resetRace,
    clearAll,
  }
}
