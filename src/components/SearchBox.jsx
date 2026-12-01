import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'

export function SearchBox({
  value,
  onChange,
  placeholder = 'Search by bib or name...',
}) {
  return (
    <label className="input input-bordered w-full h-12 flex items-center gap-2.5 text-base pr-1.5">
      <HugeiconsIcon
        icon={Search01Icon}
        size={18}
        strokeWidth={1.8}
        className="text-base-content/50 shrink-0"
        aria-hidden="true"
      />
      <input
        type="search"
        inputMode="search"
        autoComplete="off"
        aria-label="Search walkers by bib or name"
        placeholder={placeholder}
        className="grow min-w-0 text-base"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-circle shrink-0"
          aria-label="Clear search"
          onClick={() => onChange('')}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
        </button>
      )}
    </label>
  )
}
