import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { PlayIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'

export function RaceClock({
  startTime,
  runnerCount,
  finishedCount,
  racingCount,
  onStartRace,
}) {
  const [now, setNow] = useState(() => Date.now())
  const isStarted = startTime !== null
  const allFinished = isStarted && runnerCount > 0 && racingCount === 0

  useEffect(() => {
    if (startTime === null) return
    const id = setInterval(() => {
      setNow(Date.now())
    }, 100)
    return () => clearInterval(id)
  }, [startTime])

  const elapsed = isStarted ? Math.max(0, now - startTime) : 0

  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-5 p-5 sm:p-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="flex items-center gap-2">
            {!isStarted && (
              <span className="badge badge-ghost font-medium">Ready to Start</span>
            )}
            {isStarted && !allFinished && (
              <span className="badge badge-primary gap-1.5 font-medium">
                <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" />
                Race Live
              </span>
            )}
            {allFinished && (
              <span className="badge badge-secondary gap-1.5 font-medium">
                <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} />
                All Runners Finished
              </span>
            )}
          </div>

          <div
            className="font-display tabular-nums text-5xl sm:text-6xl tracking-wider text-primary py-1 select-none"
            aria-live="off"
            aria-label="Race clock"
          >
            {formatTime(elapsed, 1)}
          </div>
        </div>

        {!isStarted && (
          <div className="flex flex-col items-center gap-2">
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
              <p className="text-sm text-base-content/60">
                Add at least one runner below to enable the start button.
              </p>
            )}
          </div>
        )}

        <div className="stats bg-base-200/80 border border-base-300/80 w-full">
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
            <div className="stat-title text-xs font-medium">Racing</div>
            <div className="stat-value text-xl font-bold text-primary">
              {isStarted ? racingCount : 0}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
