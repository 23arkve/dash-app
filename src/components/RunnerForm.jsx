import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, AlertCircleIcon } from '@hugeicons/core-free-icons'

export function RunnerForm({ isLocked, onAddRunner }) {
  const [bib, setBib] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const bibInputRef = useRef(null)
  const nameInputRef = useRef(null)

  if (isLocked) {
    return (
      <div className="flex items-center gap-2 rounded-box bg-base-100 border border-base-300 px-3.5 py-2.5 text-sm text-base-content/75">
        <HugeiconsIcon
          icon={AlertCircleIcon}
          size={16}
          strokeWidth={1.8}
          className="shrink-0"
        />
        <span>Registration locked</span>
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

  function handleBibChange(e) {
    const raw = e.target.value
    if (/\D/.test(raw)) {
      setError('Bib number must contain digits only.')
    } else if (error) {
      setError('')
    }
    setBib(raw.replace(/\D/g, ''))
  }

  function handleBibKeyDown(e) {
    if (e.key === 'Enter' && bib.trim() !== '') {
      e.preventDefault()
      nameInputRef.current?.focus()
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <form
        onSubmit={handleSubmit}
        className="card bg-base-100 border border-base-300 shadow-xs"
        noValidate
      >
        <div className="card-body gap-3 p-3.5 sm:p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-base-content/70">
            Register Walker
          </h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-2.5">
            <label className="w-full sm:w-28 flex flex-col gap-1">
              <span className="text-xs font-semibold text-base-content/75">
                Bib No.
              </span>
              <input
                ref={bibInputRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                enterKeyHint="next"
                autoComplete="off"
                placeholder="e.g. 42"
                className="input input-bordered w-full h-12 text-base"
                value={bib}
                onChange={handleBibChange}
                onKeyDown={handleBibKeyDown}
              />
            </label>

            <label className="w-full sm:flex-1 flex flex-col gap-1">
              <span className="text-xs font-semibold text-base-content/75">
                Name
              </span>
              <input
                ref={nameInputRef}
                type="text"
                autoCapitalize="words"
                autoComplete="off"
                enterKeyHint="done"
                placeholder="e.g. Jennifer Inovero"
                className="input input-bordered w-full h-12 text-base"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  if (error) setError('')
                }}
              />
            </label>

            <button
              type="submit"
              className="btn btn-primary w-full sm:w-auto sm:px-5 h-12 gap-1.5"
            >
              <HugeiconsIcon icon={Add01Icon} size={18} strokeWidth={2} />
              Add
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div role="alert" className="alert alert-error py-2.5 px-3.5 text-sm">
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            strokeWidth={1.8}
            className="shrink-0"
          />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}
