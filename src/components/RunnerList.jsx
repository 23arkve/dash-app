import { useMemo } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Delete02Icon,
  Flag02Icon,
  Tick02Icon,
  Undo02Icon,
} from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'
import { Pagination } from './Pagination'
import { SearchBox } from './SearchBox'

export const PAGE_SIZE = 25

export function RunnerList({
  runners,
  startTime,
  raceState,
  page,
  onPageChange,
  searchQuery,
  onSearchChange,
  listTopRef,
  onRemoveRunner,
  onFinishRunner,
  onRequestUndo,
}) {
  const isIdle = raceState === 'idle'
  const isRunning = raceState === 'running'
  const isStopped = raceState === 'stopped'

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return runners
    return runners.filter(
      (r) =>
        String(r.bib).includes(q) || r.name.toLowerCase().includes(q),
    )
  }, [runners, searchQuery])

  if (runners.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-xs">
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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.max(1, Math.min(page, totalPages))
  const startIdx = (safePage - 1) * PAGE_SIZE
  const endIdx = Math.min(startIdx + PAGE_SIZE, filtered.length)
  const pageRunners = filtered.slice(startIdx, endIdx)

  return (
    <div ref={listTopRef} className="flex flex-col gap-3 scroll-mt-36">
      <SearchBox
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Search by bib or name..."
      />

      {filtered.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-xs">
          <div className="card-body items-center text-center py-8 text-base-content/65">
            <p className="font-medium">No runners found</p>
            <p className="text-sm">Try a different bib number or name.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between px-1 text-xs font-medium text-base-content/65">
            <span>
              Showing {startIdx + 1}-{endIdx} of {filtered.length}
            </span>
            <span>Sorted by bib</span>
          </div>

          <div className="card bg-base-100 border border-base-300 shadow-xs overflow-hidden">
            <ul className="divide-y divide-base-200">
              {pageRunners.map((runner) => {
                const isFinished = !isIdle && runner.finishedAt !== null
                const isDnf = isStopped && !isFinished
                const elapsed = isFinished
                  ? Math.max(0, runner.finishedAt - startTime)
                  : null

                return (
                  <li
                    key={runner.id}
                    className={`min-h-[60px] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 transition-colors ${
                      isFinished
                        ? 'bg-secondary/5'
                        : isDnf
                          ? 'bg-error/5'
                          : 'bg-base-100'
                    }`}
                  >
                    {!isIdle && (
                      <label
                        className={`w-12 h-12 -ml-1.5 flex items-center justify-center shrink-0 rounded-lg ${
                          isStopped ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="checkbox checkbox-secondary checkbox-lg"
                          checked={isFinished}
                          disabled={isStopped}
                          aria-label={
                            isFinished
                              ? `Undo finish for bib ${runner.bib} ${runner.name}`
                              : `Mark bib ${runner.bib} ${runner.name} as finished`
                          }
                          onChange={() => {
                            if (isStopped) return
                            if (isFinished) {
                              onRequestUndo(runner)
                            } else {
                              onFinishRunner(runner.id)
                            }
                          }}
                        />
                      </label>
                    )}

                    <div className="min-w-13 px-2 py-1 rounded-lg bg-primary/10 text-primary font-display text-base sm:text-lg text-center tracking-wide shrink-0">
                      #{runner.bib}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-base leading-snug truncate">
                        {runner.name}
                      </div>
                      <div className="flex items-center flex-wrap gap-1.5 mt-0.5">
                        {isIdle && (
                          <span className="badge badge-ghost badge-sm">
                            Registered
                          </span>
                        )}
                        {isRunning && !isFinished && (
                          <span className="badge badge-warning badge-sm font-medium">
                            Racing
                          </span>
                        )}
                        {isDnf && (
                          <span className="badge badge-error badge-sm font-medium">
                            DNF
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

                    {isIdle && (
                      <button
                        type="button"
                        className="btn btn-ghost min-w-12 min-h-12 h-12 w-12 p-0 text-base-content/60 hover:text-error shrink-0"
                        aria-label={`Remove ${runner.name}`}
                        title="Remove runner"
                        onClick={() => onRemoveRunner(runner.id)}
                      >
                        <HugeiconsIcon
                          icon={Delete02Icon}
                          size={18}
                          strokeWidth={1.8}
                        />
                      </button>
                    )}

                    {isRunning && !isFinished && (
                      <button
                        type="button"
                        className="btn btn-secondary min-h-12 h-12 min-w-12 px-3.5 gap-1.5 shrink-0"
                        onClick={() => onFinishRunner(runner.id)}
                      >
                        <HugeiconsIcon
                          icon={Flag02Icon}
                          size={18}
                          strokeWidth={2}
                        />
                        Finish
                      </button>
                    )}

                    {isRunning && isFinished && (
                      <button
                        type="button"
                        className="btn btn-ghost min-h-11 h-11 px-2.5 gap-1 text-base-content/70 hover:text-primary shrink-0"
                        onClick={() => onRequestUndo(runner)}
                      >
                        <HugeiconsIcon
                          icon={Undo02Icon}
                          size={16}
                          strokeWidth={1.8}
                        />
                        Undo
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={onPageChange}
          />
        </>
      )}
    </div>
  )
}
