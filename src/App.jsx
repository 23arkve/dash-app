import { useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Flag02Icon, TrophyIcon } from '@hugeicons/core-free-icons'
import { ConfirmModal } from './components/ConfirmModal'
import { RaceStartCard, StickyRaceHeader } from './components/RaceClock'
import { Results } from './components/Results'
import { RunnerForm } from './components/RunnerForm'
import { PAGE_SIZE, RunnerList } from './components/RunnerList'
import { useRace } from './hooks/useRace'

export default function App() {
  const {
    runners,
    startTime,
    stopTime,
    raceState,
    isStarted,
    results,
    finishedCount,
    racingCount,
    dnfCount,
    addRunner,
    removeRunner,
    startRace,
    stopRace,
    finishRunner,
    undoFinish,
    resetRace,
    clearAll,
  } = useRace()

  const [activeTab, setActiveTab] = useState('runners')
  const [confirmState, setConfirmState] = useState(null)

  const [runnersPage, setRunnersPage] = useState(1)
  const [runnersQuery, setRunnersQuery] = useState('')
  const [resultsPage, setResultsPage] = useState(1)
  const [resultsQuery, setResultsQuery] = useState('')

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

  function handleConfirm() {
    if (!confirmState) return
    if (confirmState.type === 'stop') {
      stopRace()
    } else if (confirmState.type === 'undo') {
      undoFinish(confirmState.runner.id)
    } else if (confirmState.type === 'reset') {
      resetRace()
    } else if (confirmState.type === 'clear') {
      clearAll()
      setRunnersPage(1)
      setResultsPage(1)
      setRunnersQuery('')
      setResultsQuery('')
    }
    setConfirmState(null)
  }

  const hasPagination = runners.length > PAGE_SIZE

  return (
    <div className="min-h-dvh bg-base-200 text-base-content">
      <StickyRaceHeader
        startTime={startTime}
        stopTime={stopTime}
        raceState={raceState}
        runnerCount={runners.length}
        finishedCount={finishedCount}
        racingCount={racingCount}
        dnfCount={dnfCount}
        onRequestStop={() => setConfirmState({ type: 'stop' })}
        onRequestReset={() => setConfirmState({ type: 'reset' })}
        onRequestClear={() => setConfirmState({ type: 'clear' })}
      />

      <div
        className={`mx-auto max-w-xl px-3.5 sm:px-4 pt-4 flex flex-col gap-4 ${
          hasPagination ? 'pb-28 sm:pb-10' : 'pb-10'
        }`}
      >
        <RaceStartCard
          raceState={raceState}
          runnerCount={runners.length}
          finishedCount={finishedCount}
          racingCount={racingCount}
          dnfCount={dnfCount}
          onStartRace={startRace}
        />

        <div
          role="tablist"
          className="tabs tabs-box bg-base-300/70 p-1 grid grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            className={`tab gap-2 font-semibold h-11 ${
              activeTab === 'runners'
                ? 'tab-active bg-base-100 text-primary'
                : ''
            }`}
            onClick={() => setActiveTab('runners')}
          >
            <HugeiconsIcon icon={Flag02Icon} size={18} strokeWidth={1.8} />
            Runners
            <span className="badge badge-sm badge-ghost">{runners.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            className={`tab gap-2 font-semibold h-11 ${
              activeTab === 'results'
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
              <RunnerForm isLocked={isStarted} onAddRunner={addRunner} />
              <RunnerList
                runners={runners}
                startTime={startTime}
                raceState={raceState}
                page={runnersPage}
                onPageChange={handleRunnersPageChange}
                searchQuery={runnersQuery}
                onSearchChange={handleRunnersSearch}
                listTopRef={runnersListRef}
                onRemoveRunner={removeRunner}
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
              page={resultsPage}
              onPageChange={handleResultsPageChange}
              searchQuery={resultsQuery}
              onSearchChange={handleResultsSearch}
              listTopRef={resultsListRef}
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
              : confirmState?.type === 'reset'
                ? 'Reset race?'
                : 'Clear all data?'
        }
        message={
          confirmState?.type === 'stop'
            ? "Stop the race? Runners who haven't finished will be marked DNF."
            : confirmState?.type === 'undo'
              ? `Mark #${confirmState.runner.bib} ${confirmState.runner.name} as still racing and clear their finish time?`
              : confirmState?.type === 'reset'
                ? 'This will clear the race clock and all recorded finish times. Registered runners will be kept.'
                : 'This will remove all registered runners and clear the race clock. This cannot be undone.'
        }
        confirmLabel={
          confirmState?.type === 'stop'
            ? 'Stop Race'
            : confirmState?.type === 'undo'
              ? 'Undo Finish'
              : confirmState?.type === 'reset'
                ? 'Reset Race'
                : 'Clear All'
        }
        confirmVariant={
          confirmState?.type === 'stop' || confirmState?.type === 'clear'
            ? 'btn-error'
            : 'btn-primary'
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  )
}
