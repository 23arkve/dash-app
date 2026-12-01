import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, AlertCircleIcon } from '@hugeicons/core-free-icons'

export function RunnerForm({ isLocked, onAddRunner }) {
  const [bib, setBib] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const bibInputRef = useRef(null)

  if (isLocked) {
    return (
      <div className="alert bg-base-100 border border-base-300 text-sm text-base-content/75 py-2.5">
        <HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={1.8} />
        <span>Registration is locked while the race is in progress.</span>
      </div>
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    const result = onAddRunner(bib, name)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setBib('')
    setName('')
    setError('')
    bibInputRef.current?.focus()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="card bg-base-100 border border-base-300 shadow-sm"
      noValidate
    >
      <div className="card-body gap-3 p-4 sm:p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-base-content/70">
          Register Runner
        </h2>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            ref={bibInputRef}
            type="text"
            inputMode="numeric"
            placeholder="Bib #"
            aria-label="Bib number"
            className="input input-bordered w-full sm:w-28 text-base font-medium"
            value={bib}
            onChange={(e) => {
              setBib(e.target.value)
              if (error) setError('')
            }}
          />
          <input
            type="text"
            placeholder="Runner name"
            aria-label="Runner name"
            className="input input-bordered flex-1 text-base"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
          />
          <button
            type="submit"
            className="btn btn-primary gap-1.5 sm:px-5 min-h-11"
          >
            <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={2} />
            Add
          </button>
        </div>

        {error && (
          <div role="alert" className="alert alert-error py-2.5 text-sm">
            <HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={1.8} />
            <span>{error}</span>
          </div>
        )}
      </div>
    </form>
  )
}
