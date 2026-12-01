import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Copy01Icon,
  Download01Icon,
  Tick02Icon,
  TrophyIcon,
} from '@hugeicons/core-free-icons'
import { formatTime } from '../utils/formatTime'

function escapeCsv(value) {
  const str = String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`
  }
  return str
}

export function Results({ results, isStarted }) {
  const [copied, setCopied] = useState(false)
  const { all } = results

  function buildTextSummary() {
    const lines = ['Rank\tBib\tName\tTime']
    for (const r of all) {
      const rank = r.rank !== null ? String(r.rank) : '-'
      const time =
        r.elapsed !== null
          ? formatTime(r.elapsed, 2)
          : isStarted
            ? 'Racing'
            : 'Not started'
      lines.push(`${rank}\t#${r.bib}\t${r.name}\t${time}`)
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
    const header = ['Rank', 'Bib', 'Name', 'Status', 'Time']
    const rows = all.map((r) => [
      r.rank !== null ? r.rank : '',
      r.bib,
      r.name,
      r.elapsed !== null ? 'Finished' : isStarted ? 'Racing' : 'Registered',
      r.elapsed !== null ? formatTime(r.elapsed, 2) : '',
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
      <div className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body items-center text-center py-10 text-base-content/60">
          <HugeiconsIcon icon={TrophyIcon} size={28} strokeWidth={1.6} />
          <p className="font-medium text-base-content/80">No results yet</p>
          <p className="text-sm">
            Register runners and start the race to see live rankings here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-base-300 bg-base-200/50 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HugeiconsIcon
            icon={TrophyIcon}
            size={18}
            strokeWidth={1.8}
            className="text-primary"
          />
          <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/70">
            Live Standings
          </h2>
        </div>

        <div className="flex items-center gap-2">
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
            <HugeiconsIcon icon={Download01Icon} size={15} strokeWidth={1.8} />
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
              <th>Runner</th>
              <th className="text-right">Time</th>
            </tr>
          </thead>
          <tbody>
            {all.map((runner) => {
              const isFinished = runner.rank !== null
              const isFirst = runner.rank === 1

              return (
                <tr
                  key={runner.id}
                  className={isFirst ? 'bg-accent/15' : undefined}
                >
                  <td>
                    {isFinished ? (
                      <span
                        className={`font-display text-lg inline-flex items-center justify-center min-w-8 h-8 px-1.5 rounded-md ${
                          isFirst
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
                      <span className="text-base-content/40 font-medium">—</span>
                    )}
                  </td>
                  <td>
                    <span className="font-display text-base text-primary">
                      #{runner.bib}
                    </span>
                  </td>
                  <td className="font-semibold">{runner.name}</td>
                  <td className="text-right">
                    {isFinished ? (
                      <span className="font-bold tabular-nums text-secondary">
                        {formatTime(runner.elapsed, 2)}
                      </span>
                    ) : (
                      <span className="badge badge-warning badge-sm font-medium">
                        {isStarted ? 'Racing' : 'Waiting'}
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
