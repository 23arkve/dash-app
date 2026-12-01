import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Edit02Icon } from '@hugeicons/core-free-icons'
import { formatTime, parseTimeToMs } from '../utils/formatTime'

export function EditTimeModal({ runner, startTime, onSave, onCancel }) {
  const dialogRef = useRef(null)
  const open = Boolean(runner)
  const canEditTime = startTime !== null

  const initialElapsed =
    runner && startTime !== null && runner.finishedAt !== null
      ? Math.max(0, runner.finishedAt - startTime)
      : null
  const initialTimeText =
    initialElapsed !== null ? formatTime(initialElapsed, 2) : ''

  const [name, setName] = useState(() => runner?.name ?? '')
  const [timeValue, setTimeValue] = useState(() => initialTimeText)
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

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Walker name is required.')
      return
    }

    let elapsedMs
    const trimmedTime = timeValue.trim()
    const timeChanged = canEditTime && trimmedTime !== initialTimeText

    if (timeChanged) {
      if (!trimmedTime && initialElapsed !== null) {
        setError('Enter a valid time, or use Undo to clear a finish.')
        return
      }
      if (trimmedTime) {
        const parsed = parseTimeToMs(trimmedTime)
        if (parsed === null) {
          setError(
            'Use MM:SS.ss or HH:MM:SS.ss (e.g. 42:15.30 or 1:05:10.00).',
          )
          return
        }
        elapsedMs = parsed
      }
    }

    setSaving(true)
    const res = await onSave(runner.bib, { name: trimmedName, elapsedMs })
    setSaving(false)
    if (!res?.ok) {
      setError(res?.error || 'Could not save changes.')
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
            Edit Walker {runner ? `— #${runner.bib}` : ''}
          </h3>
        </div>

        <label className="w-full flex flex-col gap-1">
          <span className="text-xs font-semibold text-base-content/75">
            Name
          </span>
          <input
            type="text"
            autoCapitalize="words"
            autoComplete="off"
            placeholder="Walker name"
            className="input input-bordered w-full h-12 text-base"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
            }}
          />
        </label>

        {canEditTime && (
          <label className="w-full flex flex-col gap-1">
            <span className="text-xs font-semibold text-base-content/75">
              Elapsed time (MM:SS.ss or HH:MM:SS.ss)
            </span>
            <input
              type="text"
              inputMode="text"
              autoComplete="off"
              placeholder={
                initialElapsed === null
                  ? 'Leave blank if unfinished, or e.g. 45:12.34'
                  : 'e.g. 45:12.34 or 1:02:15.00'
              }
              className="input input-bordered w-full h-12 text-base tabular-nums"
              value={timeValue}
              onChange={(e) => {
                setTimeValue(e.target.value)
                if (error) setError('')
              }}
            />
          </label>
        )}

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
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
      <div className="modal-backdrop" onClick={onCancel} />
    </dialog>
  )
}
