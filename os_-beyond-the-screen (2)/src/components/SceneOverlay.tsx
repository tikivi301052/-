import {
  ArrowRight,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Video,
  X,
} from 'lucide-react';
import {
  INTERACTIVE_NODES,
  SCENE2_COMPARISON,
  SCENE3_FLOW_STEPS,
  SCENE4_CONCEPTS,
  SCENES,
  SceneId,
  ViewMode,
} from '../data/exhibitionData';

interface SceneOverlayProps {
  currentScene: SceneId;
  viewMode: ViewMode;
  selectedNodeId: string | null;
  hoverTooltip: { label: string; x: number; y: number } | null;
  flowStepIndex: number | null;
  isFlowPlaying: boolean;
  isFlowPaused: boolean;
  explodeAmount: number;
  isShowcaseTourActive: boolean;
  showComparison: boolean;
  onEnterExperience: () => void;
  onCloseInfo: () => void;
  onSelectNode: (id: string) => void;
  onPlayFlow: () => void;
  onPauseToggleFlow: () => void;
  onResetFlow: () => void;
  onChangeExplode: (value: number) => void;
  onToggleExplode: () => void;
  onResetAssembly: () => void;
  onToggleShowcaseTour: () => void;
  onToggleComparison: () => void;
  onRestart: () => void;
  onJumpToScene: (id: SceneId) => void;
}

export function SceneOverlay({
  currentScene,
  viewMode,
  selectedNodeId,
  hoverTooltip,
  flowStepIndex,
  isFlowPlaying,
  isFlowPaused,
  explodeAmount,
  isShowcaseTourActive,
  showComparison,
  onEnterExperience,
  onCloseInfo,
  onSelectNode,
  onPlayFlow,
  onPauseToggleFlow,
  onResetFlow,
  onChangeExplode,
  onToggleExplode,
  onResetAssembly,
  onToggleShowcaseTour,
  onToggleComparison,
  onRestart,
  onJumpToScene,
}: SceneOverlayProps) {
  const sceneMeta = SCENES.find((s) => s.id === currentScene)!;
  const selectedNode = selectedNodeId ? INTERACTIVE_NODES[selectedNodeId] : null;
  const activeFlowStep = flowStepIndex !== null ? SCENE3_FLOW_STEPS[flowStepIndex] : null;
  const isPresentation = viewMode === 'presentation';
  const isExploded = explodeAmount > 0.05;

  const quickChips = Object.values(INTERACTIVE_NODES).filter((n) => {
    if (n.sceneId !== currentScene) return false;
    if (currentScene === 2) {
      const isInternal = n.id.startsWith('s2-part-');
      return isExploded ? isInternal : !isInternal;
    }
    return true;
  });

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 md:p-7">
      {/* Top Row: Minimal Brand Wordmark / Scene Header */}
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onJumpToScene(1)}
            className="pointer-events-auto text-left font-display text-sm font-semibold tracking-[0.14em] text-[#F4F8FF]/90 transition-colors hover:text-[#00E5FF] whitespace-nowrap shrink-0 cursor-pointer"
          >
            OS: BEYOND THE SCREEN
          </button>
          {currentScene !== 1 && (
            <div className="animate-hud-in max-w-md">
              <div className="flex items-center gap-2 text-xs text-[#00E5FF]">
                <span className="font-mono-tech font-medium">{sceneMeta.code}</span>
                <span className="text-white/30" aria-hidden="true">·</span>
                <span className="font-display tracking-wider uppercase text-[#F4F8FF]/70">
                  {sceneMeta.englishTitle}
                </span>
              </div>
              <h2 className="mt-0.5 text-xl font-semibold text-[#F4F8FF] text-balance md:text-2xl">
                {sceneMeta.thaiTitle}
              </h2>
              {!isPresentation && (
                <p className="mt-1 text-xs leading-relaxed text-[#F4F8FF]/72 md:text-[13px]">
                  {sceneMeta.tagline}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Context Action Bar (top-right, scoped strictly to active scene) */}
        <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
          {currentScene === 2 && (
            <>
              <button
                type="button"
                onClick={onToggleExplode}
                className={`museum-panel flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isExploded
                    ? 'border-[#00E5FF]/65 bg-[#00E5FF]/18 text-[#00E5FF]'
                    : 'text-[#F4F8FF]/85 hover:border-[#00E5FF]/45 hover:text-[#F4F8FF]'
                }`}
                title="ถอดแยกชิ้นส่วนคอมพิวเตอร์ (E)"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{isExploded ? 'Exploded View: ON' : 'Exploded View'}</span>
              </button>

              {isExploded && (
                <div className="museum-panel flex items-center gap-2 rounded-xl px-3 py-1.5">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={explodeAmount}
                    onChange={(e) => onChangeExplode(parseFloat(e.target.value))}
                    className="h-1.5 w-20 accent-[#00E5FF] cursor-pointer"
                    aria-label="ระยะแยกชิ้นส่วน"
                  />
                  <button
                    type="button"
                    onClick={onResetAssembly}
                    className="flex items-center gap-1 rounded-lg border border-white/12 px-2 py-1 text-[11px] font-medium text-[#F4F8FF]/85 transition-colors hover:border-[#00E5FF]/50 hover:text-[#00E5FF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Assembly</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onToggleComparison}
                className={`museum-panel rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showComparison
                    ? 'border-[#815CFF]/60 bg-[#815CFF]/18 text-[#E5DCFF]'
                    : 'text-[#F4F8FF]/85 hover:border-[#00E5FF]/45 hover:text-[#F4F8FF]'
                }`}
              >
                {showComparison ? 'ปิดตารางเปรียบเทียบ' : 'Single / Multi-user'}
              </button>
            </>
          )}

          {currentScene === 3 && (
            <div className="flex items-center gap-1.5">
              {!isFlowPlaying && flowStepIndex === null ? (
                <button
                  type="button"
                  onClick={onPlayFlow}
                  className="flex items-center gap-2 rounded-xl border border-[#00E5FF]/55 bg-[#00E5FF]/18 px-4 py-2 text-xs font-semibold text-[#00E5FF] transition-colors hover:bg-[#00E5FF]/28 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>PLAY FLOW</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onPauseToggleFlow}
                    className="flex items-center gap-1.5 rounded-xl border border-[#00E5FF]/55 bg-[#00E5FF]/18 px-3.5 py-2 text-xs font-semibold text-[#00E5FF] transition-colors hover:bg-[#00E5FF]/28 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isFlowPaused ? (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Pause</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onResetFlow}
                    className="museum-panel flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-[#F4F8FF]/85 transition-colors hover:border-[#00E5FF]/50 hover:text-[#F4F8FF] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </>
              )}
            </div>
          )}

          {currentScene === 4 && (
            <>
              <button
                type="button"
                onClick={onToggleShowcaseTour}
                className={`museum-panel flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isShowcaseTourActive
                    ? 'border-[#00E5FF]/65 bg-[#00E5FF]/18 text-[#00E5FF]'
                    : 'text-[#F4F8FF]/85 hover:border-[#00E5FF]/45 hover:text-[#F4F8FF]'
                }`}
              >
                <Video className="h-3.5 w-3.5" />
                <span>{isShowcaseTourActive ? 'หยุด Camera Tour' : 'Camera Tour'}</span>
              </button>
              <button
                type="button"
                onClick={onToggleComparison}
                className={`museum-panel rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showComparison
                    ? 'border-[#815CFF]/60 bg-[#815CFF]/18 text-[#E5DCFF]'
                    : 'text-[#F4F8FF]/85 hover:border-[#815CFF]/50 hover:text-[#F4F8FF]'
                }`}
              >
                {showComparison ? 'ปิดคำอธิบายศัพท์' : 'แยกแนวคิด User / Tasking'}
              </button>
            </>
          )}
        </div>
      </header>

      {/* SCENE 01 — HERO ENTRANCE OVERLAY */}
      {currentScene === 1 && (
        <div className="mt-auto mb-24 flex flex-col items-center justify-end text-center md:mb-20">
          <div className="animate-hud-in max-w-2xl">
            <h1 className="font-display text-4xl font-bold tracking-[0.06em] text-[#F4F8FF] drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)] text-balance sm:text-5xl md:text-6xl">
              OS: BEYOND THE SCREEN
            </h1>
            <p className="mt-3 text-base font-normal tracking-wide text-[#CFE8FF] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] md:text-lg">
              Discover the world behind every click.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={onEnterExperience}
                className="pointer-events-auto group flex items-center gap-2.5 rounded-full border border-[#00E5FF]/65 bg-[#00E5FF] px-7 py-3 text-sm font-semibold tracking-wider text-[#050B18] shadow-[0_0_32px_rgba(0,229,255,0.38)] transition-all hover:bg-[#5ceeff] hover:shadow-[0_0_42px_rgba(0,229,255,0.55)] cursor-pointer"
              >
                <span>ENTER EXPERIENCE</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCENE 07 — FINALE MESSAGE */}
      {currentScene === 7 && (
        <div className="mt-auto mb-24 flex flex-col items-center justify-end text-center md:mb-20">
          <div className="animate-hud-in museum-panel max-w-xl rounded-2xl px-7 py-5">
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#F4F8FF] text-balance md:text-3xl">
              “Every Click Has a Story Behind It.”
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#F4F8FF]/78">
              ระบบปฏิบัติการอาจเป็นสิ่งที่เราไม่เห็น แต่เป็นส่วนสำคัญที่ทำให้คอมพิวเตอร์สามารถทำงานได้อย่างมีประสิทธิภาพ
            </p>
            <p className="font-display mt-4 text-sm font-semibold tracking-[0.22em] text-[#00E5FF]">
              THANK YOU FOR WATCHING
            </p>
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={onRestart}
                className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-white/6 px-5 py-2 text-xs font-medium text-[#F4F8FF] transition-colors hover:border-[#00E5FF]/55 hover:bg-[#00E5FF]/15 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>เริ่มการนำเสนอใหม่</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Hover Tooltip */}
      {hoverTooltip && !selectedNode && (
        <div
          className="fixed z-40 rounded-lg border border-[#00E5FF]/45 bg-[#060D1E]/95 px-2.5 py-1 text-[11px] font-medium text-[#F4F8FF] shadow-lg"
          style={{
            left: hoverTooltip.x + 14,
            top: hoverTooltip.y - 12,
          }}
        >
          {hoverTooltip.label}
        </div>
      )}

      {/* SCENE 03 — Active Flow Step Banner */}
      {currentScene === 3 && activeFlowStep && (
        <div className="animate-hud-in pointer-events-auto mb-16 max-w-lg self-center museum-panel-accent rounded-2xl px-5 py-3 text-center">
          <div className="flex items-center justify-center gap-2 text-[11px] font-mono-tech">
            <span className="text-[#00E5FF]">
              STEP {activeFlowStep.stepNumber} / 5 · {activeFlowStep.label}
            </span>
            <span className="text-white/30" aria-hidden="true">|</span>
            <span className={activeFlowStep.direction === 'forward' ? 'text-[#60A5FA]' : 'text-[#A78BFA]'}>
              {activeFlowStep.direction === 'forward' ? 'REQUEST →' : '← RESPONSE'}
            </span>
            {isFlowPaused && <span className="text-[#F4F8FF]/65">· PAUSED</span>}
          </div>
          <h3 className="mt-0.5 text-sm font-semibold text-[#F4F8FF] md:text-base">
            {activeFlowStep.thaiLabel}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[#F4F8FF]/78">
            {activeFlowStep.summary}
          </p>
        </div>
      )}

      {/* SCENE 02 / 04 Comparison Drawer */}
      {showComparison && (currentScene === 2 || currentScene === 4) && (
        <div className="animate-hud-in museum-panel-accent pointer-events-auto fixed bottom-24 left-5 z-30 w-[min(420px,90vw)] max-h-[60vh] overflow-y-auto museum-scroll rounded-2xl p-5 md:left-7">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#F4F8FF]">
              {currentScene === 2
                ? 'เปรียบเทียบ Single-user vs Multi-user OS'
                : 'แยกความหมาย User และ Tasking'}
            </h3>
            <button
              type="button"
              onClick={onToggleComparison}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[#F4F8FF]/70 hover:bg-white/10 hover:text-[#F4F8FF] cursor-pointer"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {currentScene === 2 ? (
            <div className="mt-3.5 flex flex-col gap-3">
              {SCENE2_COMPARISON.map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/10 bg-[#0A1428]/70 p-3.5"
                >
                  <div className={`font-display text-xs font-semibold ${item.accent === 'cyan' ? 'text-[#00E5FF]' : 'text-[#A78BFA]'}`}>
                    {item.title}
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-[#F4F8FF]">
                    {item.thaiTitle}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#F4F8FF]/76">
                    {item.summary}
                  </p>
                  <p className="mt-2 border-t border-white/8 pt-2 text-[11px] leading-relaxed text-[#CFE8FF]/78">
                    {item.clarification}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-3.5 flex flex-col gap-2.5">
              {SCENE4_CONCEPTS.map((c) => (
                <div key={c.term} className="rounded-xl border border-white/10 bg-[#0A1428]/70 px-3.5 py-2.5">
                  <div className="font-mono-tech text-xs font-semibold text-[#00E5FF]">{c.term}</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#F4F8FF]/80">{c.desc}</p>
                </div>
              ))}
              <p className="mt-1 text-[11px] leading-relaxed text-[#CFE8FF]/75">
                Windows และ macOS รองรับหลายบัญชีผู้ใช้และการทำงานหลายโปรแกรมพร้อมกัน (Multitasking) ไม่ควรอธิบายว่ารองรับบัญชีผู้ใช้ได้เพียงคนเดียว
              </p>
            </div>
          )}
        </div>
      )}

      {/* Selected Interactive Object Info Drawer */}
      {selectedNode && (
        <aside className="animate-hud-in museum-panel-accent pointer-events-auto fixed bottom-24 right-5 z-30 w-[min(360px,90vw)] max-h-[60vh] overflow-y-auto museum-scroll rounded-2xl p-5 md:right-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div
                className={`text-[11px] font-medium tracking-wide ${
                  selectedNode.accent === 'violet'
                    ? 'text-[#A78BFA]'
                    : selectedNode.accent === 'blue'
                      ? 'text-[#60A5FA]'
                      : 'text-[#00E5FF]'
                }`}
              >
                {selectedNode.category}
              </div>
              <h3 className="mt-0.5 text-lg font-semibold text-[#F4F8FF]">
                {selectedNode.title}
              </h3>
              <div className="text-xs text-[#F4F8FF]/60">{selectedNode.subtitle}</div>
            </div>
            <button
              type="button"
              onClick={onCloseInfo}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#F4F8FF]/65 transition-colors hover:bg-white/10 hover:text-[#F4F8FF] cursor-pointer"
              aria-label="ปิดรายละเอียด"
              title="ปิด (ESC)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#F4F8FF]/84 md:text-[13px]">
            {selectedNode.summary}
          </p>

          <ul className="mt-3 space-y-1.5">
            {selectedNode.points.map((pt, i) => (
              <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-[#F4F8FF]/76">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00E5FF]" aria-hidden="true" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>

          {selectedNode.directionLabel && (
            <div className="font-mono-tech mt-3.5 rounded-lg border border-[#00E5FF]/25 bg-[#00E5FF]/8 px-3 py-1.5 text-[11px] text-[#7FEFFF]">
              {selectedNode.directionLabel}
            </div>
          )}

          {selectedNode.note && (
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] leading-relaxed text-[#CFE8FF]/78">
              {selectedNode.note}
            </p>
          )}
        </aside>
      )}

      {/* Subtle Presenter Cue Strip (Presentation Mode Only) */}
      {isPresentation && currentScene !== 1 && currentScene !== 7 && !selectedNode && !activeFlowStep && (
        <div className="animate-hud-in museum-panel mb-16 max-w-xl self-center rounded-xl px-4 py-2 text-center text-xs text-[#CFE8FF]/85">
          {sceneMeta.presenterCue}
        </div>
      )}

      {/* Quick Scene Chips for Explore Mode */}
      {!isPresentation &&
        !selectedNode &&
        currentScene !== 1 &&
        currentScene !== 7 &&
        !activeFlowStep && (
          <div className="pointer-events-auto mb-16 flex flex-wrap items-center justify-center gap-1.5">
            {quickChips.map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => onSelectNode(node.id)}
                className="museum-panel rounded-lg px-2.5 py-1 text-[11px] font-medium text-[#F4F8FF]/78 transition-colors hover:border-[#00E5FF]/50 hover:text-[#00E5FF] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {node.title}
              </button>
            ))}
          </div>
        )}
    </div>
  );
}
