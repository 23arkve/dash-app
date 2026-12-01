import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CloudLoadingIcon,
  Copy01Icon,
  Delete02Icon,
  Key01Icon,
  Logout01Icon,
  PlayIcon,
  RefreshIcon,
  StopIcon,
  Tick02Icon,
  UserIcon,
  WifiConnected01Icon,
  WifiOff01Icon,
  WorkoutRunIcon,
} from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'

export function StickyRaceHeader({
  raceCode,
  startTime,
  stopTime,
  clockOffset,
  raceState,
  isOrganizer,
  isOnline,
  isSyncing,
  pendingCount,
  runnerCount,
  finishedCount,
  racingCount,
  dnfCount,
  onRequestStop,
  onRequestLeave,
}) {
  const [now, setNow] = useState(() => Date.now())
  const [copiedCode, setCopiedCode] = useState(false)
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

  const serverNow = now + clockOffset
  const elapsed =
    startTime === null
      ? 0
      : stopTime !== null
        ? Math.max(0, stopTime - startTime)
        : Math.max(0, serverNow - startTime)

  async function handleCopyCode() {
    try {
      const shareUrl = `${window.location.origin}${window.location.pathname}?race=${raceCode}`
      await navigator.clipboard.writeText(`${raceCode} — ${shareUrl}`)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 1800)
    } catch {
      // Clipboard may be unavailable in insecure contexts
    }
  }

  return (
    <header className="sticky top-0 z-30 bg-base-100/95 backdrop-blur border-b border-base-300 shadow-xs">
      <div className="mx-auto max-w-xl px-3.5 sm:px-4 py-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-primary text-accent flex items-center justify-center shrink-0 shadow-xs">
              <HugeiconsIcon
                icon={WorkoutRunIcon}
                size={20}
                strokeWidth={2}
                aria-hidden="true"
              />
            </div>
            <h1 className="font-display text-2xl tracking-wider text-primary leading-none shrink-0">
              Dash
            </h1>
            {raceCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                title="Copy race code & join link"
                className="badge badge-outline border-primary/30 bg-primary/5 text-primary gap-1 py-2.5 px-2 font-display text-xs tracking-widest cursor-pointer hover:bg-primary/10 shrink-0"
              >
                <span>{copiedCode ? 'COPIED' : raceCode}</span>
                <HugeiconsIcon
                  icon={copiedCode ? Tick02Icon : Copy01Icon}
                  size={12}
                  strokeWidth={2}
                />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isOnline ? (
              <span
                className="badge badge-warning badge-sm gap-1 font-medium"
                data-sync-status="offline"
              >
                <HugeiconsIcon icon={WifiOff01Icon} size={13} strokeWidth={2} />
                {pendingCount > 0 ? `Offline (${pendingCount})` : 'Offline'}
              </span>
            ) : isSyncing ? (
              <span
                className="badge badge-info badge-sm gap-1 font-medium"
                data-sync-status="syncing"
              >
                <HugeiconsIcon
                  icon={CloudLoadingIcon}
                  size={13}
                  strokeWidth={2}
                  className="animate-pulse"
                />
                Syncing
              </span>
            ) : (
              <span
                className="badge badge-secondary badge-outline badge-sm gap-1 font-medium"
                data-sync-status="online"
              >
                <HugeiconsIcon
                  icon={WifiConnected01Icon}
                  size={13}
                  strokeWidth={2}
                />
                Online
              </span>
            )}

            <button
              type="button"
              className="btn btn-ghost btn-xs btn-square text-base-content/70"
              aria-label="Leave race"
              title="Leave race"
              onClick={onRequestLeave}
            >
              <HugeiconsIcon icon={Logout01Icon} size={16} strokeWidth={1.8} />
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

          {isRunning && isOrganizer && (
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
  raceName,
  raceState,
  isOrganizer,
  recorderName,
  runnerCount,
  finishedCount,
  racingCount,
  dnfCount,
  onStartRace,
  onRequestReset,
  onRequestClear,
  onRequestUnlock,
}) {
  const isIdle = raceState === 'idle'
  const isStopped = raceState === 'stopped'

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold text-sm truncate">
            {raceName || 'Dash Race'}
          </span>
          <span
            className={`badge badge-sm gap-1 font-medium shrink-0 ${
              isOrganizer ? 'badge-primary badge-outline' : 'badge-ghost'
            }`}
          >
            <HugeiconsIcon icon={UserIcon} size={12} strokeWidth={2} />
            {isOrganizer ? `Organizer (${recorderName})` : recorderName}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {isOrganizer ? (
            <>
              <button
                type="button"
                className="btn btn-ghost btn-xs sm:btn-sm gap-1"
                disabled={isIdle}
                onClick={onRequestReset}
              >
                <HugeiconsIcon icon={RefreshIcon} size={15} strokeWidth={1.8} />
                Reset
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs sm:btn-sm gap-1 text-error hover:bg-error/10"
                disabled={runnerCount === 0 && isIdle}
                onClick={onRequestClear}
              >
                <HugeiconsIcon icon={Delete02Icon} size={15} strokeWidth={1.8} />
                Clear
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn-ghost btn-xs gap-1 text-base-content/70"
              onClick={onRequestUnlock}
            >
              <HugeiconsIcon icon={Key01Icon} size={13} strokeWidth={1.8} />
              Organizer PIN
            </button>
          )}
        </div>
      </div>

      {isIdle && isOrganizer && (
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

      {isIdle && !isOrganizer && (
        <div className="rounded-box bg-base-100 border border-base-300 px-3.5 py-2.5 text-sm text-base-content/75 text-center">
          Waiting for the organizer to start the race...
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
