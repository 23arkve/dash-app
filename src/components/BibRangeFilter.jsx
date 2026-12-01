import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, FilterIcon } from '@hugeicons/core-free-icons'

export function BibRangeFilter({ bibRange, onChange, isSearchActive }) {
  const hasRange = bibRange.from !== '' || bibRange.to !== ''

  return (
    <div className="rounded-box bg-base-100 border border-base-300 px-3 py-2.5 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-base-content/70">
          <HugeiconsIcon icon={FilterIcon} size={14} strokeWidth={2} />
          <span>My bib range</span>
        </div>

        <div className="flex items-center gap-2">
          {hasRange && isSearchActive && (
            <span className="badge badge-info badge-xs font-medium">
              Searching all bibs
            </span>
          )}
          {hasRange && (
            <button
              type="button"
              className="btn btn-ghost btn-xs gap-1 text-base-content/70"
              onClick={() => onChange({ from: '', to: '' })}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={12} strokeWidth={2} />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="Bib range start"
          placeholder="From (e.g. 1)"
          className="input input-bordered h-10 flex-1 min-w-0 text-base"
          value={bibRange.from}
          onChange={(e) =>
            onChange({ ...bibRange, from: e.target.value.replace(/\D/g, '') })
          }
        />
        <span className="text-sm font-medium text-base-content/50 shrink-0">
          to
        </span>
        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          autoComplete="off"
          aria-label="Bib range end"
          placeholder="To (e.g. 30)"
          className="input input-bordered h-10 flex-1 min-w-0 text-base"
          value={bibRange.to}
          onChange={(e) =>
            onChange({ ...bibRange, to: e.target.value.replace(/\D/g, '') })
          }
        />
      </div>
    </div>
  )
}
