import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Delete02Icon,
  Flag02Icon,
  RefreshIcon,
  TrophyIcon,
} from '@hugeicons/core-free-icons'
import { ConfirmModal } from './components/ConfirmModal'
import { RaceClock } from './components/RaceClock'
import { Results } from './components/Results'
import { RunnerForm } from './components/RunnerForm'
import { RunnerList } from './components/RunnerList'
import { useRace } from './hooks/useRace'

export default function App() {
  const {
    runners,
    startTime,
    isStarted,
    results,
    finishedCount,
    racingCount,
    addRunner,
    removeRunner,
    startRace,
    finishRunner,
    undoFinish,
    resetRace,
    clearAll,
  } = useRace()

  const [activeTab, setActiveTab] = useState('runners')
  const [confirmState, setConfirmState] = useState(null)

  function handleConfirm() {
    if (!confirmState) return
    if (confirmState.type === 'undo') {
      undoFinish(confirmState.runner.id)
    } else if (confirmState.type === 'reset') {
      resetRace()
    } else if (confirmState.type === 'clear') {
      clearAll()
    }
    setConfirmState(null)
  }

  return (
    <div className="min-h-dvh bg-base-200 text-base-content">
      <div className="mx-auto max-w-xl px-4 py-5 sm:py-8 flex flex-col gap-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-sm">
              <span className="font-display text-2xl text-accent leading-none">
                D
              </span>
            </div>
            <div>
              <h1 className="font-display text-3xl tracking-wider text-primary leading-none">
                Dash
              </h1>
              <p className="text-xs text-base-content/60 mt-0.5">
                Finish-Line Race Timer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="btn btn-ghost btn-sm gap-1.5"
              disabled={!isStarted}
              onClick={() => setConfirmState({ type: 'reset' })}
            >
              <HugeiconsIcon icon={RefreshIcon} size={16} strokeWidth={1.8} />
              Reset Race
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm gap-1.5 text-error hover:bg-error/10"
              disabled={runners.length === 0 && !isStarted}
              onClick={() => setConfirmState({ type: 'clear' })}
            >
              <HugeiconsIcon icon={Delete02Icon} size={16} strokeWidth={1.8} />
              Clear All
            </button>
          </div>
        </header>

        <RaceClock
          startTime={startTime}
          runnerCount={runners.length}
          finishedCount={finishedCount}
          racingCount={racingCount}
          onStartRace={startRace}
        />

        <div
          role="tablist"
          className="tabs tabs-box bg-base-300/70 p-1 grid grid-cols-2"
        >
          <button
            type="button"
            role="tab"
            className={`tab gap-2 font-semibold h-10 ${
              activeTab === 'runners' ? 'tab-active bg-base-100 text-primary' : ''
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
            className={`tab gap-2 font-semibold h-10 ${
              activeTab === 'results' ? 'tab-active bg-base-100 text-primary' : ''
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

        <main className="flex flex-col gap-4 pb-8">
          {activeTab === 'runners' ? (
            <>
              <RunnerForm isLocked={isStarted} onAddRunner={addRunner} />
              <RunnerList
                runners={runners}
                startTime={startTime}
                onRemoveRunner={removeRunner}
                onFinishRunner={finishRunner}
                onRequestUndo={(runner) =>
                  setConfirmState({ type: 'undo', runner })
                }
              />
            </>
          ) : (
            <Results results={results} isStarted={isStarted} />
          )}
        </main>
      </div>

      <ConfirmModal
        open={confirmState !== null}
        title={
          confirmState?.type === 'undo'
            ? 'Undo finish?'
            : confirmState?.type === 'reset'
              ? 'Reset race?'
              : 'Clear all data?'
        }
        message={
          confirmState?.type === 'undo'
            ? `Mark #${confirmState.runner.bib} ${confirmState.runner.name} as still racing and clear their finish time?`
            : confirmState?.type === 'reset'
              ? 'This will clear the race clock and all recorded finish times. Registered runners will be kept.'
              : 'This will remove all registered runners and clear the race clock. This cannot be undone.'
        }
        confirmLabel={
          confirmState?.type === 'undo'
            ? 'Undo Finish'
            : confirmState?.type === 'reset'
              ? 'Reset Race'
              : 'Clear All'
        }
        confirmVariant={
          confirmState?.type === 'clear' ? 'btn-error' : 'btn-primary'
        }
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  )
}
