import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon } from '@hugeicons/core-free-icons'

export function SearchBox({ value, onChange, placeholder = 'Search by bib or name...' }) {
  return (
    <div className="relative w-full">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-base-content/50">
        <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={1.8} />
      </span>
      <input
        type="search"
        inputMode="search"
        autoComplete="off"
        aria-label="Search runners by bib or name"
        placeholder={placeholder}
        className="input input-bordered w-full h-12 text-base pl-10 pr-11"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-circle absolute right-1.5 top-1/2 -translate-y-1/2"
          aria-label="Clear search"
          onClick={() => onChange('')}
        >
          <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={2} />
        </button>
      )}
    </div>
  )
}
