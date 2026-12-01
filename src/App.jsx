import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  AlertCircleIcon,
  WorkoutRunIcon,
  TrophyIcon,
} from '@hugeicons/core-free-icons'
import { ConfirmModal } from './components/ConfirmModal'
import { EditTimeModal } from './components/EditTimeModal'
import { PinModal } from './components/PinModal'
import { RaceStartCard, StickyRaceHeader } from './components/RaceClock'
import { RaceLobby } from './components/RaceLobby'
import { Results } from './components/Results'
import { RunnerForm } from './components/RunnerForm'
import { PAGE_SIZE, RunnerList } from './components/RunnerList'
import { useRaceSync } from './hooks/useRaceSync'
import { formatClockTime } from './utils/formatTime'

function loadBibRange(code) {
  if (!code) return { from: '', to: '' }
  try {
    const raw = localStorage.getItem(`dash:bibRange:${code}`)
    if (!raw) return { from: '', to: '' }
    const parsed = JSON.parse(raw)
    return {
      from: typeof parsed.from === 'string' ? parsed.from : '',
      to: typeof parsed.to === 'string' ? parsed.to : '',
    }
  } catch {
    return { from: '', to: '' }
  }
}

export default function App() {
  const {
    isFirebaseConfigured,
    session,
    raceDoc,
    loadingRace,
    raceError,
    notice,
    clearNotice,
    runners,
    startTime,
    stopTime,
    raceState,
    isStopped,
    isOrganizer,
    isOnline,
    isSyncing,
    pendingCount,
    clockOffset,
    results,
    finishedCount,
    racingCount,
    dnfCount,
    createRace,
    joinRace,
    unlockOrganizer,
    leaveRace,
    addRunner,
    removeRunner,
    editRunner,
    startRace,
    stopRace,
    finishRunner,
    undoFinish,
    resetRace,
    clearAll,
  } = useRaceSync()

  const [activeTab, setActiveTab] = useState('runners')
  const [confirmState, setConfirmState] = useState(null)
  const [editTarget, setEditTarget] = useState(null)
  const [pinModalOpen, setPinModalOpen] = useState(false)

  const [runnersPage, setRunnersPage] = useState(1)
  const [runnersQuery, setRunnersQuery] = useState('')
  const [resultsPage, setResultsPage] = useState(1)
  const [resultsQuery, setResultsQuery] = useState('')

  const [bibRangesByCode, setBibRangesByCode] = useState({})
  const activeCode = session?.code || ''
  const bibRange = activeCode
    ? (bibRangesByCode[activeCode] ?? loadBibRange(activeCode))
    : { from: '', to: '' }

  useEffect(() => {
    if (!activeCode || !bibRangesByCode[activeCode]) return
    try {
      localStorage.setItem(
        `dash:bibRange:${activeCode}`,
        JSON.stringify(bibRangesByCode[activeCode]),
      )
    } catch {
      // Ignore storage errors
    }
  }, [activeCode, bibRangesByCode])

  const runnersListRef = useRef(null)
  const resultsListRef = useRef(null)

  function scrollToList(ref) {
    requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  function handleRunnersPageChange(nextPage) {
    setRunnersPage(nextPage)
    scrollToList(runnersListRef)
  }

  function handleResultsPageChange(nextPage) {
    setResultsPage(nextPage)
    scrollToList(resultsListRef)
  }

  function handleRunnersSearch(q) {
    setRunnersQuery(q)
    setRunnersPage(1)
  }

  function handleResultsSearch(q) {
    setResultsQuery(q)
    setResultsPage(1)
  }

  function handleBibRangeChange(nextRange) {
    if (!activeCode) return
    setBibRangesByCode((prev) => ({ ...prev, [activeCode]: nextRange }))
    setRunnersPage(1)
  }

  function handleConfirm() {
    if (!confirmState) return
    if (confirmState.type === 'stop') {
      stopRace()
    } else if (confirmState.type === 'undo') {
      undoFinish(confirmState.runner.bib)
    } else if (confirmState.type === 'delete') {
      removeRunner(confirmState.runner.bib)
    } else if (confirmState.type === 'reset') {
      resetRace()
    } else if (confirmState.type === 'clear') {
      clearAll()
      setRunnersPage(1)
      setResultsPage(1)
      setRunnersQuery('')
      setResultsQuery('')
    } else if (confirmState.type === 'leave') {
      leaveRace()
      setRunnersPage(1)
      setResultsPage(1)
      setRunnersQuery('')
      setResultsQuery('')
      setActiveTab('runners')
    }
    setConfirmState(null)
  }

  if (!session) {
    return (
      <RaceLobby
        isFirebaseConfigured={isFirebaseConfigured}
        onCreateRace={createRace}
        onJoinRace={joinRace}
        initialError={raceError}
      />
    )
  }

  if (loadingRace && !raceDoc) {
    return (
      <div className="min-h-dvh bg-base-200 flex flex-col items-center justify-center gap-3 p-6">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm font-medium text-base-content/75">
          Connecting to race{' '}
          <span className="font-display tracking-widest text-primary">
            {session.code}
          </span>
          ...
        </p>
      </div>
    )
  }

  if (raceError && !raceDoc) {
    return (
      <div className="min-h-dvh bg-base-200 flex flex-col items-center justify-center gap-4 p-6">
        <div role="alert" className="alert alert-error max-w-md">
          <HugeiconsIcon icon={AlertCircleIcon} size={20} strokeWidth={1.8} />
          <span>{raceError}</span>
        </div>
        <button type="button" className="btn btn-primary" onClick={leaveRace}>
          Back to Lobby
        </button>
      </div>
    )
  }

  const hasPagination = runners.length > PAGE_SIZE

  return (
    <div className="min-h-dvh bg-base-200 text-base-content">
      <StickyRaceHeader
        raceCode={session.code}
        startTime={startTime}
        stopTime={stopTime}
        clockOffset={clockOffset}
        raceState={raceState}
        isOrganizer={isOrganizer}
        isOnline={isOnline}
        isSyncing={isSyncing}
        pendingCount={pendingCount}
        runnerCount={runners.length}
        finishedCount={finishedCount}
        racingCount={racingCount}
        dnfCount={dnfCount}
        onRequestStop={() => setConfirmState({ type: 'stop' })}
        onRequestLeave={() => setConfirmState({ type: 'leave' })}
      />

      <div
        className={`mx-auto max-w-xl px-3.5 sm:px-4 pt-3.5 flex flex-col gap-4 ${hasPagination ? 'pb-28 sm:pb-10' : 'pb-10'
          }`}
      >
        {notice && (
          <div
            role="status"
            className={`alert py-2.5 px-3.5 text-sm ${notice.variant === 'warning'
              ? 'alert-warning'
              : notice.variant === 'error'
                ? 'alert-error'
                : notice.variant === 'success'
                  ? 'alert-success'
                  : 'alert-info'
              }`}
          >
            <HugeiconsIcon
              icon={AlertCircleIcon}
              size={18}
              strokeWidth={1.8}
              className="shrink-0"
            />
            <span className="flex-1">{notice.message}</span>
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={clearNotice}
            >
              Dismiss
            </button>
          </div>
        )}

        <RaceStartCard
          raceName={raceDoc?.name}
          raceState={raceState}
          isOrganizer={isOrganizer}
          recorderName={session.recorderName}
          runnerCount={runners.length}
          onStartRace={startRace}
          onRequestReset={() => setConfirmState({ type: 'reset' })}
          onRequestClear={() => setConfirmState({ type: 'clear' })}
          onRequestUnlock={() => setPinModalOpen(true)}
        />

        <div
          role="tablist"
          className="tabs tabs-box bg-base-300/70 p-1 grid grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            className={`tab gap-2 font-semibold h-11 ${activeTab === 'runners'
              ? 'tab-active bg-base-100 text-primary'
              : ''
              }`}
            onClick={() => setActiveTab('runners')}
          >
            <HugeiconsIcon icon={WorkoutRunIcon} size={18} strokeWidth={1.8} />
            Walkers
            <span className="badge badge-sm badge-ghost">{runners.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            className={`tab gap-2 font-semibold h-11 ${activeTab === 'results'
              ? 'tab-active bg-base-100 text-primary'
              : ''
              }`}
            onClick={() => setActiveTab('results')}
          >
            <HugeiconsIcon icon={TrophyIcon} size={18} strokeWidth={1.8} />
            Results
            <span className="badge badge-sm badge-secondary">
              {finishedCount}
            </span>
          </button>
        </div>

        <main className="flex flex-col gap-4">
          {activeTab === 'runners' ? (
            <>
              {isOrganizer && (
                <RunnerForm isLocked={isStopped} onAddRunner={addRunner} />
              )}
              <RunnerList
                runners={runners}
                startTime={startTime}
                raceState={raceState}
                isOrganizer={isOrganizer}
                page={runnersPage}
                onPageChange={handleRunnersPageChange}
                searchQuery={runnersQuery}
                onSearchChange={handleRunnersSearch}
                bibRange={bibRange}
                onBibRangeChange={handleBibRangeChange}
                listTopRef={runnersListRef}
                onRequestDelete={(runner) =>
                  setConfirmState({ type: 'delete', runner })
                }
                onRequestEditTime={(runner) => setEditTarget(runner)}
                onFinishRunner={finishRunner}
                onRequestUndo={(runner) =>
                  setConfirmState({ type: 'undo', runner })
                }
              />
            </>
          ) : (
            <Results
              results={results}
              raceState={raceState}
              isOrganizer={isOrganizer}
              page={resultsPage}
              onPageChange={handleResultsPageChange}
              searchQuery={resultsQuery}
              onSearchChange={handleResultsSearch}
              listTopRef={resultsListRef}
              onRequestEditTime={(runner) => setEditTarget(runner)}
              onRequestDelete={(runner) =>
                setConfirmState({ type: 'delete', runner })
              }
            />
          )}
        </main>
      </div>

      <ConfirmModal
        open={confirmState !== null}
        title={
          confirmState?.type === 'stop'
            ? 'Stop race?'
            : confirmState?.type === 'undo'
              ? 'Undo finish?'
              : confirmState?.type === 'delete'
                ? 'Delete walker?'
                : confirmState?.type === 'reset'
                  ? 'Reset race?'
                  : confirmState?.type === 'leave'
                    ? 'Leave race?'
                    : 'Clear all data?'
        }
        message={
          confirmState?.type === 'stop'
            ? "This will stop the race for everyone and can't be undone."
            : confirmState?.type === 'undo'
              ? `Mark #${confirmState.runner.bib} ${confirmState.runner.name} as still racing and clear their finish time?${confirmState.runner.recordedBy
                ? ` (Recorded by ${confirmState.runner.recordedBy}${confirmState.runner.recordedAt
                  ? ` at ${formatClockTime(confirmState.runner.recordedAt)}`
                  : ''
                })`
                : ''
              }`
              : confirmState?.type === 'delete'
                ? `Remove #${confirmState.runner.bib} ${confirmState.runner.name} from this race? This cannot be undone.`
                : confirmState?.type === 'reset'
                  ? 'This will clear the race clock and all recorded finish times for everyone. Registered walkers will be kept.'
                  : confirmState?.type === 'leave'
                    ? `Leave race ${session.code}? You can rejoin anytime using the race code.`
                    : 'This will remove all registered walkers and clear the race clock for everyone. This cannot be undone.'
        }
        confirmLabel={
          confirmState?.type === 'stop'
            ? 'Stop Race'
            : confirmState?.type === 'undo'
              ? 'Undo Finish'
              : confirmState?.type === 'delete'
                ? 'Delete'
                : confirmState?.type === 'reset'
                  ? 'Reset Race'
                  : confirmState?.type === 'leave'
                    ? 'Leave Race'
                    : 'Clear All'
        }
        confirmVariant={
          confirmState?.type === 'stop' ||
          confirmState?.type === 'clear' ||
          confirmState?.type === 'delete'
            ? 'btn-error'
            : 'btn-primary'
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />

      <EditTimeModal
        key={editTarget ? `edit-${editTarget.bib}-${editTarget.name}-${editTarget.finishedAt ?? 'none'}` : 'edit-closed'}
        runner={editTarget}
        startTime={startTime}
        onSave={editRunner}
        onCancel={() => setEditTarget(null)}
      />

      <PinModal
        open={pinModalOpen}
        onUnlock={unlockOrganizer}
        onCancel={() => setPinModalOpen(false)}
      />
    </div>
  )
}
