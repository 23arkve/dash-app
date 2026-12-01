import { HugeiconsIcon } from '@hugeicons/react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@hugeicons/core-free-icons'

function getDesktopPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  const pages = new Set([1, totalPages, currentPage])
  if (currentPage - 1 >= 1) pages.add(currentPage - 1)
  if (currentPage + 1 <= totalPages) pages.add(currentPage + 1)

  const sorted = [...pages].sort((a, b) => a - b)
  const items = []

  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      items.push(`ellipsis-${sorted[i - 1]}`)
    }
    items.push(sorted[i])
  }

  return items
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize = 25,
  onPageChange,
}) {
  const totalPages = Math.ceil(totalItems / pageSize)
  if (totalPages <= 1) return null

  const safePage = Math.max(1, Math.min(currentPage, totalPages))
  const desktopItems = getDesktopPageItems(safePage, totalPages)

  return (
    <>
      {/* Mobile sticky bottom bar */}
      <nav
        aria-label="Pagination"
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-base-100 border-t border-base-300 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="mx-auto max-w-xl px-3 py-2.5 flex items-center gap-2">
          <button
            type="button"
            className="btn btn-primary h-12 min-h-12 px-2.5 gap-1 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Previous page"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            <HugeiconsIcon icon={ChevronLeftIcon} size={18} strokeWidth={2.2} />
            <span>Prev</span>
          </button>

          <select
            aria-label="Select page"
            className="select select-bordered h-12 min-h-12 flex-1 min-w-0 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            value={safePage}
            onChange={(e) => onPageChange(Number(e.target.value))}
          >
            {Array.from({ length: totalPages }, (_, i) => {
              const p = i + 1
              const start = (p - 1) * pageSize + 1
              const end = Math.min(p * pageSize, totalItems)
              return (
                <option key={p} value={p}>
                  Page {p} of {totalPages} ({start}-{end})
                </option>
              )
            })}
          </select>

          <button
            type="button"
            className="btn btn-primary h-12 min-h-12 px-2.5 gap-1 shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Next page"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
          >
            <span>Next</span>
            <HugeiconsIcon
              icon={ChevronRightIcon}
              size={18}
              strokeWidth={2.2}
            />
          </button>
        </div>
      </nav>

      {/* Tablet & desktop join pagination */}
      <nav
        aria-label="Pagination"
        className="hidden sm:flex justify-center pt-1"
      >
        <div className="join">
          <button
            type="button"
            className="btn join-item gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Previous page"
            disabled={safePage <= 1}
            onClick={() => onPageChange(safePage - 1)}
          >
            <HugeiconsIcon icon={ChevronLeftIcon} size={16} strokeWidth={2} />
            Prev
          </button>

          {desktopItems.map((item) =>
            typeof item === 'string' ? (
              <button
                key={item}
                type="button"
                className="btn join-item btn-disabled"
                disabled
                aria-hidden="true"
              >
                ...
              </button>
            ) : (
              <button
                key={item}
                type="button"
                className={`btn join-item focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  item === safePage ? 'btn-primary' : ''
                }`}
                aria-current={item === safePage ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            className="btn join-item gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            aria-label="Next page"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(safePage + 1)}
          >
            Next
            <HugeiconsIcon icon={ChevronRightIcon} size={16} strokeWidth={2} />
          </button>
        </div>
      </nav>
    </>
  )
}
