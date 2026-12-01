import { HugeiconsIcon } from '@hugeicons/react'
import {
  Delete02Icon,
  Flag02Icon,
  Tick02Icon,
  Undo02Icon,
} from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'

export function RunnerList({
  runners,
  startTime,
  onRemoveRunner,
  onFinishRunner,
  onRequestUndo,
}) {
  const isStarted = startTime !== null

  if (runners.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body items-center text-center py-10 text-base-content/60">
          <HugeiconsIcon icon={Flag02Icon} size={28} strokeWidth={1.6} />
          <p className="font-medium text-base-content/80">
            No runners registered yet
          </p>
          <p className="text-sm">
            Enter a bib number and name above to build your start list.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-base-300 bg-base-200/50 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/70">
          Start List (Sorted by Bib)
        </h2>
        <span className="text-xs font-medium text-base-content/60">
          {runners.length} {runners.length === 1 ? 'runner' : 'runners'}
        </span>
      </div>

      <ul className="divide-y divide-base-200">
        {runners.map((runner) => {
          const isFinished = isStarted && runner.finishedAt !== null
          const elapsed = isFinished
            ? Math.max(0, runner.finishedAt - startTime)
            : null

          return (
            <li
              key={runner.id}
              className={`flex items-center gap-3 px-4 py-3.5 transition-colors ${
                isFinished ? 'bg-secondary/5' : 'bg-base-100'
              }`}
            >
              {isStarted && (
                <label className="flex items-center justify-center p-1 -ml-1 cursor-pointer">
                  <input
                    type="checkbox"
                    className="checkbox checkbox-secondary checkbox-lg"
                    checked={isFinished}
                    aria-label={
                      isFinished
                        ? `Undo finish for bib ${runner.bib} ${runner.name}`
                        : `Mark bib ${runner.bib} ${runner.name} as finished`
                    }
                    onChange={() => {
                      if (isFinished) {
                        onRequestUndo(runner)
                      } else {
                        onFinishRunner(runner.id)
                      }
                    }}
                  />
                </label>
              )}

              <div className="min-w-14 px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-display text-lg text-center tracking-wide">
                #{runner.bib}
              </div>

              <div className="min-w-0 flex-1">
                <div className="font-bold text-base truncate">{runner.name}</div>
                <div className="flex items-center gap-2 mt-0.5">
                  {!isStarted && (
                    <span className="badge badge-ghost badge-sm">Registered</span>
                  )}
                  {isStarted && !isFinished && (
                    <span className="badge badge-warning badge-sm font-medium">
                      Racing
                    </span>
                  )}
                  {isFinished && (
                    <>
                      <span className="badge badge-secondary badge-sm gap-1 font-medium">
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={12}
                          strokeWidth={2.2}
                        />
                        Finished
                      </span>
                      <span className="text-xs font-semibold tabular-nums text-secondary">
                        {formatTime(elapsed, 2)}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {!isStarted && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm btn-square text-base-content/60 hover:text-error"
                  aria-label={`Remove ${runner.name}`}
                  title="Remove runner"
                  onClick={() => onRemoveRunner(runner.id)}
                >
                  <HugeiconsIcon icon={Delete02Icon} size={18} strokeWidth={1.8} />
                </button>
              )}

              {isStarted && !isFinished && (
                <button
                  type="button"
                  className="btn btn-secondary min-h-11 px-4 gap-1.5"
                  onClick={() => onFinishRunner(runner.id)}
                >
                  <HugeiconsIcon icon={Flag02Icon} size={18} strokeWidth={2} />
                  Finish
                </button>
              )}

              {isFinished && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm gap-1 text-base-content/70 hover:text-primary"
                  onClick={() => onRequestUndo(runner)}
                >
                  <HugeiconsIcon icon={Undo02Icon} size={16} strokeWidth={1.8} />
                  Undo
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
