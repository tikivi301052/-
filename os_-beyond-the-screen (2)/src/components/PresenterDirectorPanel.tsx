import { ChevronRight, X } from 'lucide-react';
import { SCENES, SceneId } from '../data/exhibitionData';

interface PresenterDirectorPanelProps {
  currentScene: SceneId;
  onClose: () => void;
  onGoNext: () => void;
}

/**
 * Optional Presenter-Only Guidance Panel (hidden from normal audience view).
 * Toggle via Director button or keyboard shortcut "P".
 */
export function PresenterDirectorPanel({
  currentScene,
  onClose,
  onGoNext,
}: PresenterDirectorPanelProps) {
  const scene = SCENES.find((s) => s.id === currentScene)!;
  const nextScene = currentScene < 7 ? SCENES.find((s) => s.id === currentScene + 1) : null;

  return (
    <aside
      className="animate-hud-in museum-panel-accent pointer-events-auto fixed top-20 left-5 z-40 w-[min(320px,88vw)] rounded-2xl p-4 md:left-7"
      aria-label="Presenter Director Notes"
    >
      <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-2.5">
        <div>
          <div className="font-mono-tech text-[10px] tracking-wider text-[#A78BFA]">
            PRESENTER DIRECTOR · PRIVATE
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#F4F8FF]">
            {scene.code} · {scene.thaiTitle}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[#F4F8FF]/60 hover:bg-white/10 hover:text-[#F4F8FF] cursor-pointer"
          aria-label="ซ่อนแผงผู้นำเสนอ"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 space-y-2.5 text-xs">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[#00E5FF]">
            Speaking Cue
          </div>
          <p className="mt-0.5 text-[#F4F8FF]/85">{scene.presenterNotes.cue}</p>
        </div>

        <div>
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[#60A5FA]">
            คำอธิบายแนะนำ
          </div>
          <p className="mt-0.5 leading-relaxed text-[#F4F8FF]/82">
            {scene.presenterNotes.script}
          </p>
        </div>

        <div className="rounded-lg border border-white/8 bg-black/25 px-2.5 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-[#CFE8FF]/70">
            คำแนะนำการสาธิต
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#CFE8FF]/82">
            {scene.presenterNotes.demoTip}
          </p>
        </div>
      </div>

      {nextScene && (
        <button
          type="button"
          onClick={onGoNext}
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-[#00E5FF]/25 bg-[#00E5FF]/8 px-3 py-2 text-left text-[11px] text-[#E0F7FF] transition-colors hover:border-[#00E5FF]/55 hover:bg-[#00E5FF]/16 cursor-pointer"
        >
          <span className="truncate">
            ถัดไป: <strong className="font-semibold">{nextScene.code} · {nextScene.thaiTitle}</strong>
          </span>
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#00E5FF]" />
        </button>
      )}
    </aside>
  );
}
