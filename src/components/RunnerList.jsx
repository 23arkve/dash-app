import { useMemo } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CloudLoadingIcon,
  Delete02Icon,
  Edit02Icon,
  WorkoutRunIcon,
  Tick02Icon,
  Undo02Icon,
} from '@hugeicons/core-free-icons'
import { formatClockTime, formatTime } from '../utils/formatTime'
import { BibRangeFilter } from './BibRangeFilter'
import { Pagination } from './Pagination'
import { SearchBox } from './SearchBox'

export const PAGE_SIZE = 25

export function RunnerList({
  runners,
  startTime,
  raceState,
  isOrganizer,
  page,
  onPageChange,
  searchQuery,
  onSearchChange,
  bibRange,
  onBibRangeChange,
  listTopRef,
  onRequestDelete,
  onRequestEditTime,
  onFinishRunner,
  onRequestUndo,
}) {
  const isIdle = raceState === 'idle'
  const isRunning = raceState === 'running'
  const isStopped = raceState === 'stopped'

  const trimmedQuery = searchQuery.trim().toLowerCase()
  const hasRange = bibRange.from !== '' || bibRange.to !== ''

  const filtered = useMemo(() => {
    // Search always searches ALL bibs, even if "My bib range" is set
    if (trimmedQuery) {
      return runners.filter(
        (r) =>
          String(r.bib).includes(trimmedQuery) ||
          r.name.toLowerCase().includes(trimmedQuery),
      )
    }

    if (!hasRange) return runners

    const minBib = bibRange.from !== '' ? Number(bibRange.from) : -Infinity
    const maxBib = bibRange.to !== '' ? Number(bibRange.to) : Infinity
    const lo = Math.min(minBib, maxBib)
    const hi = Math.max(minBib, maxBib)

    return runners.filter((r) => r.bib >= lo && r.bib <= hi)
  }, [runners, trimmedQuery, hasRange, bibRange.from, bibRange.to])

  if (runners.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-xs">
        <div className="card-body items-center text-center py-10 text-base-content/60">
          <HugeiconsIcon icon={WorkoutRunIcon} size={28} strokeWidth={1.6} />
          <p className="font-medium text-base-content/80">
            No walkers registered yet
          </p>
          <p className="text-sm">
            {isOrganizer
              ? 'Enter a bib number and name above to build your start list.'
              : 'Walkers will appear here as the organizer registers them.'}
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
      <BibRangeFilter
        bibRange={bibRange}
        onChange={onBibRangeChange}
        isSearchActive={Boolean(trimmedQuery)}
      />

      <SearchBox
        value={searchQuery}
        onChange={onSearchChange}
        placeholder={
          hasRange
            ? 'Search any bib or name...'
            : 'Search by bib or name...'
        }
      />

      {filtered.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-xs">
          <div className="card-body items-center text-center py-8 text-base-content/65">
            <p className="font-medium">No walkers found</p>
            <p className="text-sm">
              {trimmedQuery
                ? 'Try a different bib number or name.'
                : 'No walkers match your selected bib range.'}
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between px-1 text-xs font-medium text-base-content/65">
            <span>
              Showing {startIdx + 1}-{endIdx} of {filtered.length}
              {!trimmedQuery && hasRange ? ` (range)` : ''}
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
                const when = isFinished ? formatClockTime(runner.recordedAt) : ''

                return (
                  <li
                    key={runner.id}
                    data-bib={runner.bib}
                    className={`min-h-[60px] flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 transition-colors ${isFinished
                      ? 'bg-secondary/5'
                      : isDnf
                        ? 'bg-error/5'
                        : 'bg-base-100'
                      }`}
                  >
                    {!isIdle && (
                      <label
                        className={`w-12 h-12 -ml-1.5 flex items-center justify-center shrink-0 rounded-lg ${isStopped
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer'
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
                              onFinishRunner(runner.bib)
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
                        {runner.hasPendingWrites && (
                          <span className="badge badge-info badge-outline badge-xs gap-1">
                            <HugeiconsIcon
                              icon={CloudLoadingIcon}
                              size={11}
                              strokeWidth={2}
                            />
                            Queued
                          </span>
                        )}
                      </div>
                      {isFinished && runner.recordedBy && (
                        <div className="text-[11px] text-base-content/60 mt-0.5 truncate">
                          by {runner.recordedBy}
                          {when ? ` · ${when}` : ''}
                        </div>
                      )}
                      {isOrganizer && (
                        <div className="flex items-center gap-1 mt-1 -ml-1.5">
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs gap-1 text-base-content/65 hover:text-primary px-1.5"
                            aria-label={`Edit bib ${runner.bib} ${runner.name}`}
                            onClick={() => onRequestEditTime(runner)}
                          >
                            <HugeiconsIcon
                              icon={Edit02Icon}
                              size={13}
                              strokeWidth={1.8}
                            />
                            Edit
                          </button>
                          {!isIdle && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-xs gap-1 text-base-content/60 hover:text-error px-1.5"
                              aria-label={`Delete bib ${runner.bib} ${runner.name}`}
                              onClick={() => onRequestDelete(runner)}
                            >
                              <HugeiconsIcon
                                icon={Delete02Icon}
                                size={13}
                                strokeWidth={1.8}
                              />
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {isIdle && isOrganizer && (
                      <button
                        type="button"
                        className="btn btn-ghost min-w-12 min-h-12 h-12 w-12 p-0 text-base-content/60 hover:text-error shrink-0"
                        aria-label={`Delete ${runner.name}`}
                        title="Delete walker"
                        onClick={() => onRequestDelete(runner)}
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
                        onClick={() => onFinishRunner(runner.bib)}
                      >
                        <HugeiconsIcon
                          icon={WorkoutRunIcon}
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
