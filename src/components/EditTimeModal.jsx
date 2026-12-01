import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Edit02Icon } from '@hugeicons/core-free-icons'
import { formatTime, parseTimeToMs } from '../utils/formatTime'

export function EditTimeModal({ runner, startTime, onSave, onCancel }) {
  const dialogRef = useRef(null)
  const open = Boolean(runner)

  const initialElapsed =
    runner && startTime !== null && runner.finishedAt !== null
      ? Math.max(0, runner.finishedAt - startTime)
      : null

  const [value, setValue] = useState(() =>
    initialElapsed !== null ? formatTime(initialElapsed, 2) : '',
  )
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!runner) return
    const ms = parseTimeToMs(value)
    if (ms === null) {
      setError('Use MM:SS.ss or HH:MM:SS.ss (e.g. 42:15.30 or 1:05:10.00).')
      return
    }
    setSaving(true)
    const res = await onSave(runner.bib, ms)
    setSaving(false)
    if (!res?.ok) {
      setError(res?.error || 'Could not save time.')
      return
    }
    onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal modal-bottom sm:modal-middle"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
    >
      <form onSubmit={handleSubmit} className="modal-box flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <HugeiconsIcon
            icon={Edit02Icon}
            size={20}
            strokeWidth={2}
            className="text-primary"
          />
          <h3 className="text-lg font-bold">
            Edit Time {runner ? `— #${runner.bib}` : ''}
          </h3>
        </div>

        {runner && (
          <p className="text-sm text-base-content/75">
            Set elapsed finish time for{' '}
            <span className="font-semibold text-base-content">
              {runner.name}
            </span>
            .
          </p>
        )}

        <label className="w-full flex flex-col gap-1">
          <span className="text-xs font-semibold text-base-content/75">
            Elapsed time (MM:SS.ss or HH:MM:SS.ss)
          </span>
          <input
            type="text"
            inputMode="text"
            autoComplete="off"
            placeholder="e.g. 45:12.34 or 1:02:15.00"
            className="input input-bordered w-full h-12 text-base tabular-nums"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError('')
            }}
          />
        </label>

        {error && (
          <div role="alert" className="alert alert-error py-2 text-sm">
            <HugeiconsIcon
              icon={AlertCircleIcon}
              size={16}
              strokeWidth={1.8}
              className="shrink-0"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="modal-action mt-1">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Time'}
          </button>
        </div>
      </form>
      <div className="modal-backdrop" onClick={onCancel} />
    </dialog>
  )
}
