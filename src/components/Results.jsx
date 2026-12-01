import { useMemo, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Copy01Icon,
  Delete02Icon,
  Download01Icon,
  Edit02Icon,
  Tick02Icon,
  TrophyIcon,
} from '@hugeicons/core-free-icons'
import { formatClockTime, formatTime } from '../utils/formatTime'
import { Pagination } from './Pagination'
import { PAGE_SIZE } from './RunnerList'
import { SearchBox } from './SearchBox'

function escapeCsv(value) {
  const str = String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`
  }
  return str
}

export function Results({
  results,
  raceState,
  isOrganizer,
  page,
  onPageChange,
  searchQuery,
  onSearchChange,
  listTopRef,
  onRequestEditTime,
  onRequestDelete,
}) {
  const [copied, setCopied] = useState(false)
  const { all } = results

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return all
    return all.filter(
      (r) =>
        String(r.bib).includes(q) || r.name.toLowerCase().includes(q),
    )
  }, [all, searchQuery])

  function buildTextSummary() {
    const lines = ['Rank\tBib\tName\tTime\tRecorded By']
    for (const r of all) {
      const rank = r.rank !== null ? String(r.rank) : '-'
      const time =
        r.elapsed !== null
          ? formatTime(r.elapsed, 2)
          : r.status === 'dnf'
            ? 'DNF'
            : raceState === 'running'
              ? 'Racing'
              : 'Not started'
      const by = r.recordedBy || ''
      lines.push(`${rank}\t#${r.bib}\t${r.name}\t${time}\t${by}`)
    }
    return lines.join('\n')
  }

  async function handleCopy() {
    if (all.length === 0) return
    try {
      await navigator.clipboard.writeText(buildTextSummary())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback if clipboard API is unavailable
    }
  }

  function handleExportCsv() {
    if (all.length === 0) return
    const header = ['Rank', 'Bib', 'Name', 'Status', 'Time', 'Recorded By']
    const rows = all.map((r) => [
      r.rank !== null ? r.rank : '',
      r.bib,
      r.name,
      r.status === 'finished'
        ? 'Finished'
        : r.status === 'dnf'
          ? 'DNF'
          : r.status === 'racing'
            ? 'Racing'
            : 'Registered',
      r.elapsed !== null
        ? formatTime(r.elapsed, 2)
        : r.status === 'dnf'
          ? 'DNF'
          : '',
      r.recordedBy || '',
    ])

    const csv = [header, ...rows]
      .map((row) => row.map(escapeCsv).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'dash-results.csv'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  if (all.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-xs">
        <div className="card-body items-center text-center py-10 text-base-content/60">
          <HugeiconsIcon icon={TrophyIcon} size={28} strokeWidth={1.6} />
          <p className="font-medium text-base-content/80">No results yet</p>
          <p className="text-sm">
            Register walkers and start the race to see rankings here.
          </p>
        </div>
      </div>
    )
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.max(1, Math.min(page, totalPages))
  const startIdx = (safePage - 1) * PAGE_SIZE
  const endIdx = Math.min(startIdx + PAGE_SIZE, filtered.length)
  const pageResults = filtered.slice(startIdx, endIdx)

  return (
    <div ref={listTopRef} className="flex flex-col gap-3 scroll-mt-36">
      <SearchBox
        value={searchQuery}
        onChange={onSearchChange}
        placeholder="Search results by bib or name..."
      />

      {filtered.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-xs">
          <div className="card-body items-center text-center py-8 text-base-content/65">
            <p className="font-medium">No walkers found</p>
            <p className="text-sm">Try a different bib number or name.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between px-1 text-xs font-medium text-base-content/65">
            <span>
              Showing {startIdx + 1}-{endIdx} of {filtered.length}
            </span>
            <span>Ranked fastest first</span>
          </div>

          <div className="card bg-base-100 border border-base-300 shadow-xs overflow-hidden">
            <div className="px-3.5 sm:px-4 py-2.5 border-b border-base-300 bg-base-200/50 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <HugeiconsIcon
                  icon={TrophyIcon}
                  size={18}
                  strokeWidth={1.8}
                  className="text-primary"
                />
                <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/70">
                  {raceState === 'stopped' ? 'Final Standings' : 'Live Standings'}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  className="btn btn-outline btn-xs sm:btn-sm gap-1.5"
                  onClick={handleCopy}
                >
                  <HugeiconsIcon
                    icon={copied ? Tick02Icon : Copy01Icon}
                    size={15}
                    strokeWidth={1.8}
                  />
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-xs sm:btn-sm gap-1.5"
                  onClick={handleExportCsv}
                >
                  <HugeiconsIcon
                    icon={Download01Icon}
                    size={15}
                    strokeWidth={1.8}
                  />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr className="text-xs uppercase text-base-content/60">
                    <th className="w-16">Rank</th>
                    <th className="w-20">Bib</th>
                    <th>Walker</th>
                    <th className="text-right">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {pageResults.map((runner) => {
                    const isFinished = runner.rank !== null
                    const isFirst = runner.rank === 1
                    const isDnf = runner.status === 'dnf'
                    const when = isFinished
                      ? formatClockTime(runner.recordedAt)
                      : ''

                    return (
                      <tr
                        key={runner.id}
                        className={`h-14 ${isFirst
                            ? 'bg-accent/15'
                            : isDnf
                              ? 'bg-error/5'
                              : ''
                          }`}
                      >
                        <td>
                          {isFinished ? (
                            <span
                              className={`font-display text-lg inline-flex items-center justify-center min-w-8 h-8 px-1.5 rounded-md ${isFirst
                                  ? 'bg-accent text-accent-content'
                                  : runner.rank === 2
                                    ? 'bg-base-300 text-base-content'
                                    : runner.rank === 3
                                      ? 'bg-primary/15 text-primary'
                                      : 'text-base-content/80'
                                }`}
                            >
                              {runner.rank}
                            </span>
                          ) : (
                            <span className="text-base-content/40 font-medium">
                              —
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="font-display text-base text-primary">
                            #{runner.bib}
                          </span>
                        </td>
                        <td>
                          <div className="font-semibold leading-snug">
                            {runner.name}
                          </div>
                          {isFinished && runner.recordedBy && (
                            <div className="text-[11px] text-base-content/55">
                              by {runner.recordedBy}
                              {when ? ` · ${when}` : ''}
                            </div>
                          )}
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            {isFinished ? (
                              <span className="font-bold tabular-nums text-secondary">
                                {formatTime(runner.elapsed, 2)}
                              </span>
                            ) : isDnf ? (
                              <span className="badge badge-error badge-sm font-medium">
                                DNF
                              </span>
                            ) : (
                              <span className="badge badge-warning badge-sm font-medium">
                                {raceState === 'running' ? 'Racing' : 'Waiting'}
                              </span>
                            )}

                            {isOrganizer && raceState !== 'idle' && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-xs btn-square text-base-content/60 hover:text-primary"
                                aria-label={`Edit time for bib ${runner.bib} ${runner.name}`}
                                title="Edit time"
                                onClick={() => onRequestEditTime(runner)}
                              >
                                <HugeiconsIcon
                                  icon={Edit02Icon}
                                  size={14}
                                  strokeWidth={1.8}
                                />
                              </button>
                            )}

                            {isOrganizer && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-xs btn-square text-base-content/55 hover:text-error"
                                aria-label={`Delete bib ${runner.bib} ${runner.name}`}
                                title="Delete walker"
                                onClick={() => onRequestDelete(runner)}
                              >
                                <HugeiconsIcon
                                  icon={Delete02Icon}
                                  size={14}
                                  strokeWidth={1.8}
                                />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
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
