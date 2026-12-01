import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, Key01Icon } from '@hugeicons/core-free-icons'

export function PinModal({ open, onUnlock, onCancel }) {
  const dialogRef = useRef(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  function handleClose() {
    setPin('')
    setError('')
    onCancel()
  }

  function handleSubmit(e) {
    e.preventDefault()
    const res = onUnlock(pin)
    if (!res.ok) {
      setError(res.error)
      return
    }
    setPin('')
    setError('')
    onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      className="modal modal-bottom sm:modal-middle"
      onCancel={(e) => {
        e.preventDefault()
        handleClose()
      }}
    >
      <form onSubmit={handleSubmit} className="modal-box flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <HugeiconsIcon
            icon={Key01Icon}
            size={20}
            strokeWidth={2}
            className="text-primary"
          />
          <h3 className="text-lg font-bold">Unlock Organizer Controls</h3>
        </div>

        <p className="text-sm text-base-content/75">
          Enter the organizer PIN to register walkers, start, stop, or reset this
          race.
        </p>

        <input
          type="password"
          inputMode="numeric"
          autoComplete="off"
          aria-label="Organizer PIN"
          placeholder="Organizer PIN"
          className="input input-bordered w-full h-12 text-base"
          value={pin}
          onChange={(e) => {
            setPin(e.target.value)
            if (error) setError('')
          }}
        />

        {error && (
          <div role="alert" className="alert alert-error py-2 text-sm">
            <HugeiconsIcon icon={AlertCircleIcon} size={16} strokeWidth={1.8} />
            <span>{error}</span>
          </div>
        )}

        <div className="modal-action mt-1">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleClose}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Unlock
          </button>
        </div>
      </form>
      <div className="modal-backdrop" onClick={handleClose} />
    </dialog>
  )
}
