import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Delete02Icon,
  PlayIcon,
  RefreshIcon,
  StopIcon,
  Tick02Icon,
  WorkoutRunIcon,
} from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'

export function StickyRaceHeader({
  startTime,
  stopTime,
  raceState,
  runnerCount,
  finishedCount,
  racingCount,
  dnfCount,
  onRequestStop,
  onRequestReset,
  onRequestClear,
}) {
  const [now, setNow] = useState(() => Date.now())
  const isRunning = raceState === 'running'
  const isStopped = raceState === 'stopped'
  const allFinished = isRunning && runnerCount > 0 && racingCount === 0

  useEffect(() => {
    if (!isRunning) return
    const id = setInterval(() => {
      setNow(Date.now())
    }, 100)
    return () => clearInterval(id)
  }, [isRunning])

  const elapsed =
    startTime === null
      ? 0
      : stopTime !== null
        ? Math.max(0, stopTime - startTime)
        : Math.max(0, now - startTime)

  return (
    <header className="sticky top-0 z-30 bg-base-100/95 backdrop-blur border-b border-base-300 shadow-xs">
      <div className="mx-auto max-w-xl px-3.5 sm:px-4 py-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary text-accent flex items-center justify-center shrink-0 shadow-xs">
              <HugeiconsIcon
                icon={WorkoutRunIcon}
                size={22}
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl tracking-wider text-primary leading-none truncate">
              Dash
            </h1>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              className="btn btn-ghost btn-sm px-2 sm:px-3 gap-1"
              disabled={raceState === 'idle'}
              onClick={onRequestReset}
            >
              <HugeiconsIcon icon={RefreshIcon} size={16} strokeWidth={1.8} />
              <span className="text-xs sm:text-sm">Reset</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm px-2 sm:px-3 gap-1 text-error hover:bg-error/10"
              disabled={runnerCount === 0 && raceState === 'idle'}
              onClick={onRequestClear}
            >
              <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.8} />
              <span className="text-xs sm:text-sm">Clear</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-base-200">
          <div className="flex flex-col min-w-0">
            <div
              className="font-display tabular-nums text-3xl sm:text-4xl tracking-wider text-primary leading-none select-none"
              aria-live="off"
              aria-label="Race clock"
            >
              {formatTime(elapsed, 1)}
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              {raceState === 'idle' && (
                <span className="badge badge-ghost badge-sm font-medium">
                  Ready to Start
                </span>
              )}
              {isRunning && !allFinished && (
                <span className="badge badge-primary badge-sm gap-1.5 font-medium">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  Race Live
                </span>
              )}
              {allFinished && (
                <span className="badge badge-secondary badge-sm gap-1 font-medium">
                  <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.2} />
                  All Finished
                </span>
              )}
              {isStopped && (
                <span className="badge badge-error badge-sm font-medium">
                  Race stopped
                </span>
              )}
            </div>
          </div>

          {isRunning && (
            <button
              type="button"
              className="btn btn-error min-h-12 h-12 px-3.5 sm:px-4 gap-1.5 shrink-0 shadow-xs"
              onClick={onRequestStop}
            >
              <HugeiconsIcon icon={StopIcon} size={18} strokeWidth={2} />
              Stop Race
            </button>
          )}

          {isStopped && (
            <div className="text-right text-xs font-medium text-base-content/70 shrink-0">
              <div>
                <span className="font-bold text-secondary">{finishedCount}</span>{' '}
                finished
              </div>
              {dnfCount > 0 && (
                <div>
                  <span className="font-bold text-error">{dnfCount}</span> DNF
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export function RaceStartCard({
  raceState,
  runnerCount,
  finishedCount,
  racingCount,
  dnfCount,
  onStartRace,
}) {
  const isIdle = raceState === 'idle'
  const isStopped = raceState === 'stopped'

  return (
    <section className="flex flex-col gap-3">
      {isIdle && (
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            className="btn btn-primary btn-lg w-full h-14 text-lg gap-2.5 shadow-sm"
            disabled={runnerCount === 0}
            onClick={onStartRace}
          >
            <HugeiconsIcon icon={PlayIcon} size={22} strokeWidth={2} />
            Start Race
          </button>
          {runnerCount === 0 && (
            <p className="text-xs text-base-content/60">
              Register at least one runner below to start the race.
            </p>
          )}
        </div>
      )}

      <div className="stats bg-base-100 border border-base-300 shadow-xs w-full">
        <div className="stat py-2.5 px-3 text-center">
          <div className="stat-title text-xs font-medium">Runners</div>
          <div className="stat-value text-xl font-bold">{runnerCount}</div>
        </div>
        <div className="stat py-2.5 px-3 text-center">
          <div className="stat-title text-xs font-medium">Finished</div>
          <div className="stat-value text-xl font-bold text-secondary">
            {finishedCount}
          </div>
        </div>
        <div className="stat py-2.5 px-3 text-center">
          <div className="stat-title text-xs font-medium">
            {isStopped ? 'DNF' : 'Racing'}
          </div>
          <div
            className={`stat-value text-xl font-bold ${
              isStopped ? 'text-error' : 'text-primary'
            }`}
          >
            {isStopped ? dnfCount : racingCount}
          </div>
        </div>
      </div>
    </section>
  )
}
