import {
  BookOpenText,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Tag,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { QualityLevel, SCENES, SceneId, ViewMode } from '../data/exhibitionData';

interface ControlDockProps {
  currentScene: SceneId;
  viewMode: ViewMode;
  quality: QualityLevel;
  isPlaying: boolean;
  isMuted: boolean;
  isFullscreen: boolean;
  isCollapsed: boolean;
  showLabels: boolean;
  showDirector: boolean;
  onSelectScene: (id: SceneId) => void;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onToggleMode: () => void;
  onToggleLabels: () => void;
  onToggleDirector: () => void;
  onResetView: () => void;
  onRestart: () => void;
  onChangeQuality: (q: QualityLevel) => void;
  onToggleCollapse: () => void;
}

export function ControlDock({
  currentScene,
  viewMode,
  quality,
  isPlaying,
  isMuted,
  isFullscreen,
  isCollapsed,
  showLabels,
  showDirector,
  onSelectScene,
  onPrev,
  onNext,
  onTogglePlay,
  onToggleMute,
  onToggleFullscreen,
  onToggleMode,
  onToggleLabels,
  onToggleDirector,
  onResetView,
  onRestart,
  onChangeQuality,
  onToggleCollapse,
}: ControlDockProps) {
  const isPresentation = viewMode === 'presentation';
  const has3dLabels = currentScene === 2 || currentScene === 3;

  return (
    <div
      className="fixed bottom-4 left-1/2 z-30 flex flex-col items-center transition-transform duration-300 ease-out"
      style={{
        transform: isCollapsed
          ? 'translate3d(-50%, calc(100% - 30px), 0)'
          : 'translate3d(-50%, 0, 0)',
        maxWidth: 'min(1080px, 96vw)',
      }}
    >
      {/* Collapse / Expand Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="museum-panel mb-1.5 flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-medium tracking-wide text-[#F4F8FF]/80 transition-colors hover:border-[#00E5FF]/50 hover:text-[#F4F8FF] focus-visible:outline-2 focus-visible:outline-[#00E5FF] whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={isCollapsed ? 'แสดงแถบควบคุม' : 'ซ่อนแถบควบคุม'}
      >
        {isCollapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        <span>{isCollapsed ? 'แสดงแถบควบคุม' : 'ซ่อนแถบควบคุม'}</span>
      </button>

      {/* Main Unified Control Dock */}
      <div className="museum-panel-accent flex flex-wrap items-center justify-center gap-1.5 rounded-2xl px-3 py-2 md:flex-nowrap md:gap-2">
        {/* Previous / Play / Next */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onPrev}
            disabled={currentScene === 1}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#F4F8FF]/85 transition-colors hover:border-[#00E5FF]/50 hover:bg-white/5 disabled:opacity-35 cursor-pointer"
            title="ฉากก่อนหน้า (←)"
            aria-label="ฉากก่อนหน้า"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#00E5FF]/35 bg-[#00E5FF]/12 text-[#00E5FF] transition-colors hover:bg-[#00E5FF]/22 cursor-pointer"
            title={isPlaying ? 'หยุดชั่วคราว (Space)' : 'เล่นต่อ (Space)'}
            aria-label={isPlaying ? 'หยุดชั่วคราว' : 'เล่นต่อ'}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={currentScene === 7}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#F4F8FF]/85 transition-colors hover:border-[#00E5FF]/50 hover:bg-white/5 disabled:opacity-35 cursor-pointer"
            title="ฉากถัดไป (→)"
            aria-label="ฉากถัดไป"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="hidden h-5 w-px bg-white/12 md:block" aria-hidden="true" />

        {/* Scene Number Navigation */}
        <nav className="flex items-center gap-1" aria-label="เลือกฉากนิทรรศการ">
          {SCENES.map((s) => {
            const active = s.id === currentScene;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectScene(s.id)}
                title={`${s.code} · ${s.thaiTitle}`}
                className={`font-mono-tech flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#00E5FF] text-[#050B18] font-semibold'
                    : 'text-[#F4F8FF]/70 hover:bg-white/8 hover:text-[#F4F8FF]'
                }`}
              >
                <span>{s.code}</span>
                {active && !isPresentation && (
                  <span className="hidden font-sans text-[11px] font-semibold lg:inline">
                    {s.shortLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden h-5 w-px bg-white/12 md:block" aria-hidden="true" />

        {/* Mode Toggle: Explore / Presentation */}
        <button
          type="button"
          onClick={onToggleMode}
          className={`flex h-8 items-center rounded-lg border px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isPresentation
              ? 'border-[#815CFF]/60 bg-[#815CFF]/20 text-[#E9E2FF]'
              : 'border-white/12 text-[#F4F8FF]/80 hover:border-[#00E5FF]/40 hover:text-[#F4F8FF]'
          }`}
          title="สลับโหมดสำรวจ / โหมดนำเสนอ"
        >
          {isPresentation ? 'Presentation' : 'Explore'}
        </button>

        {/* Quality Switcher (Hidden in minimal Presentation mode) */}
        {!isPresentation && (
          <div className="hidden items-center gap-0.5 rounded-lg border border-white/10 bg-black/25 p-0.5 sm:flex">
            {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => onChangeQuality(q)}
                className={`rounded-md px-1.5 py-1 text-[10px] font-medium uppercase tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  quality === q
                    ? 'bg-[#287BFF]/80 text-[#F4F8FF]'
                    : 'text-[#F4F8FF]/55 hover:text-[#F4F8FF]'
                }`}
                title={`คุณภาพกราฟิก ${q}${q === 'medium' ? ' (แนะนำ)' : ''}`}
              >
                {q === 'low' ? 'L' : q === 'medium' ? 'M' : 'H'}
              </button>
            ))}
          </div>
        )}

        {/* Utility Icons: 3D Labels, Presenter Director, Reset View, Sound, Fullscreen */}
        <div className="flex items-center gap-1">
          {has3dLabels && (
            <button
              type="button"
              onClick={onToggleLabels}
              className={`flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showLabels
                  ? 'border-[#00E5FF]/55 bg-[#00E5FF]/16 text-[#00E5FF]'
                  : 'border-white/10 text-[#F4F8FF]/75 hover:border-[#00E5FF]/40 hover:text-[#F4F8FF]'
              }`}
              title="เปิด/ปิดป้ายชื่อชิ้นส่วน 3 มิติ (L)"
              aria-label="เปิดหรือปิดป้ายชื่อชิ้นส่วน"
            >
              <Tag className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Labels</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDirector}
            className={`flex h-8 items-center gap-1 rounded-lg border px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showDirector
                ? 'border-[#815CFF]/65 bg-[#815CFF]/22 text-[#E9E2FF]'
                : 'border-white/10 text-[#F4F8FF]/75 hover:border-[#815CFF]/45 hover:text-[#F4F8FF]'
            }`}
            title="เปิด/ปิดแผงคู่มือผู้นำเสนอ (P)"
            aria-label="เปิดหรือปิดแผงคู่มือผู้นำเสนอ"
          >
            <BookOpenText className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Director</span>
          </button>

          <button
            type="button"
            onClick={onResetView}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#F4F8FF]/80 transition-colors hover:border-[#00E5FF]/45 hover:text-[#F4F8FF] cursor-pointer"
            title="รีเซ็ตมุมกล้อง (R)"
            aria-label="รีเซ็ตมุมกล้อง"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isMuted
                ? 'border-white/10 text-[#F4F8FF]/60 hover:text-[#F4F8FF]'
                : 'border-[#00E5FF]/45 bg-[#00E5FF]/12 text-[#00E5FF]'
            }`}
            title={isMuted ? 'เปิดเสียงประกอบ (M)' : 'ปิดเสียงประกอบ (M)'}
            aria-label={isMuted ? 'เปิดเสียงประกอบ' : 'ปิดเสียงประกอบ'}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#F4F8FF]/80 transition-colors hover:border-[#00E5FF]/45 hover:text-[#F4F8FF] cursor-pointer"
            title="เต็มหน้าจอ (F)"
            aria-label="เต็มหน้าจอ"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>

          {currentScene === 7 && (
            <button
              type="button"
              onClick={onRestart}
              className="ml-0.5 flex h-8 items-center rounded-lg bg-[#00E5FF] px-3 text-[11px] font-semibold text-[#050B18] transition-colors hover:bg-[#5ceeff] whitespace-nowrap shrink-0 cursor-pointer"
            >
              เริ่มใหม่
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
