import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  AlertCircleIcon,
  Key01Icon,
  PlayIcon,
  UserIcon,
  WorkoutRunIcon,
} from '@hugeicons/core-free-icons'

function getInitialCodeFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search)
    return (params.get('race') || '').trim().toUpperCase()
  } catch {
    return ''
  }
}

export function RaceLobby({
  isFirebaseConfigured,
  onCreateRace,
  onJoinRace,
  initialError = '',
}) {
  const urlCode = getInitialCodeFromUrl()
  const [mode, setMode] = useState('join')

  // Join form
  const [joinCode, setJoinCode] = useState(urlCode)
  const [joinName, setJoinName] = useState('')
  const [joinAsOrganizer, setJoinAsOrganizer] = useState(false)
  const [joinPin, setJoinPin] = useState('')

  // Create form
  const [raceName, setRaceName] = useState('')
  const [organizerName, setOrganizerName] = useState('')
  const [createPin, setCreatePin] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(initialError)

  async function handleJoinSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await onJoinRace({
      code: joinCode,
      recorderName: joinName,
      asOrganizer: joinAsOrganizer,
      pin: joinPin,
    })
    setSubmitting(false)
    if (!res.ok) setError(res.error)
  }

  async function handleCreateSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    const res = await onCreateRace({
      raceName,
      organizerName,
      pin: createPin,
    })
    setSubmitting(false)
    if (!res.ok) setError(res.error)
  }

  return (
    <div className="min-h-dvh bg-base-200 text-base-content flex flex-col justify-center px-4 py-8">
      <div className="mx-auto w-full max-w-md flex flex-col gap-5">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-14 h-14 rounded-2xl bg-primary text-accent flex items-center justify-center shadow-sm">
            <HugeiconsIcon
              icon={WorkoutRunIcon}
              size={34}
              strokeWidth={2}
              aria-hidden="true"
            />
          </div>
          <h1 className="font-display text-4xl tracking-wider text-primary leading-none mt-1">
            Dash
          </h1>
          <p className="text-sm text-base-content/70">
            Real-time finish-line timing across phones
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div role="alert" className="alert alert-error text-sm">
            <HugeiconsIcon icon={AlertCircleIcon} size={18} strokeWidth={1.8} />
            <span>
              Firebase is not configured yet. Add your Firebase keys to{' '}
              <code>.env</code> and restart the dev server.
            </span>
          </div>
        )}

        <div
          role="tablist"
          className="tabs tabs-box bg-base-300/70 p-1 grid grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            className={`tab font-semibold h-11 gap-1.5 ${
              mode === 'join' ? 'tab-active bg-base-100 text-primary' : ''
            }`}
            onClick={() => {
              setMode('join')
              setError('')
            }}
          >
            <HugeiconsIcon icon={UserIcon} size={17} strokeWidth={1.8} />
            Join Race
          </button>
          <button
            type="button"
            role="tab"
            className={`tab font-semibold h-11 gap-1.5 ${
              mode === 'create' ? 'tab-active bg-base-100 text-primary' : ''
            }`}
            onClick={() => {
              setMode('create')
              setError('')
            }}
          >
            <HugeiconsIcon icon={Add01Icon} size={17} strokeWidth={2} />
            Create Race
          </button>
        </div>

        {mode === 'join' ? (
          <form
            onSubmit={handleJoinSubmit}
            className="card bg-base-100 border border-base-300 shadow-sm"
            noValidate
          >
            <div className="card-body gap-3.5 p-4 sm:p-6">
              <label className="w-full flex flex-col gap-1">
                <span className="text-xs font-semibold text-base-content/75">
                  Race code
                </span>
                <input
                  type="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  placeholder="e.g. K7M4XP"
                  className="input input-bordered w-full h-12 text-base font-display tracking-widest uppercase"
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase())
                    if (error) setError('')
                  }}
                />
              </label>

              <label className="w-full flex flex-col gap-1">
                <span className="text-xs font-semibold text-base-content/75">
                  Your name
                </span>
                <input
                  type="text"
                  autoCapitalize="words"
                  autoComplete="name"
                  placeholder={joinAsOrganizer ? 'Organizer (optional)' : 'e.g. Marco'}
                  className="input input-bordered w-full h-12 text-base"
                  value={joinName}
                  onChange={(e) => {
                    setJoinName(e.target.value)
                    if (error) setError('')
                  }}
                />
              </label>

              <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="checkbox checkbox-primary checkbox-sm"
                  checked={joinAsOrganizer}
                  onChange={(e) => {
                    setJoinAsOrganizer(e.target.checked)
                    if (error) setError('')
                  }}
                />
                <span className="text-sm font-medium text-base-content/80">
                  Join as Organizer (requires PIN)
                </span>
              </label>

              {joinAsOrganizer && (
                <label className="w-full flex flex-col gap-1">
                  <span className="text-xs font-semibold text-base-content/75">
                    Organizer PIN
                  </span>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Enter organizer PIN"
                    className="input input-bordered w-full h-12 text-base"
                    value={joinPin}
                    onChange={(e) => {
                      setJoinPin(e.target.value)
                      if (error) setError('')
                    }}
                  />
                </label>
              )}

              <button
                type="submit"
                className="btn btn-primary w-full h-12 text-base gap-2 mt-1"
                disabled={submitting || !isFirebaseConfigured}
              >
                <HugeiconsIcon icon={PlayIcon} size={18} strokeWidth={2} />
                {submitting ? 'Joining...' : 'Join Race'}
              </button>
            </div>
          </form>
        ) : (
          <form
            onSubmit={handleCreateSubmit}
            className="card bg-base-100 border border-base-300 shadow-sm"
            noValidate
          >
            <div className="card-body gap-3.5 p-4 sm:p-6">
              <label className="w-full flex flex-col gap-1">
                <span className="text-xs font-semibold text-base-content/75">
                  Race name (optional)
                </span>
                <input
                  type="text"
                  autoCapitalize="words"
                  autoComplete="off"
                  placeholder="e.g. UP Oval 5K"
                  className="input input-bordered w-full h-12 text-base"
                  value={raceName}
                  onChange={(e) => {
                    setRaceName(e.target.value)
                    if (error) setError('')
                  }}
                />
              </label>

              <label className="w-full flex flex-col gap-1">
                <span className="text-xs font-semibold text-base-content/75">
                  Your name (optional)
                </span>
                <input
                  type="text"
                  autoCapitalize="words"
                  autoComplete="name"
                  placeholder="e.g. Organizer"
                  className="input input-bordered w-full h-12 text-base"
                  value={organizerName}
                  onChange={(e) => {
                    setOrganizerName(e.target.value)
                    if (error) setError('')
                  }}
                />
              </label>

              <label className="w-full flex flex-col gap-1">
                <span className="text-xs font-semibold text-base-content/75">
                  Organizer PIN (min 4 digits/chars)
                </span>
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 1234"
                  className="input input-bordered w-full h-12 text-base"
                  value={createPin}
                  onChange={(e) => {
                    setCreatePin(e.target.value)
                    if (error) setError('')
                  }}
                />
              </label>

              <button
                type="submit"
                className="btn btn-primary w-full h-12 text-base gap-2 mt-1"
                disabled={submitting || !isFirebaseConfigured}
              >
                <HugeiconsIcon icon={Key01Icon} size={18} strokeWidth={2} />
                {submitting ? 'Creating...' : 'Create Shared Race'}
              </button>
            </div>
          </form>
        )}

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
    </div>
  )
}
