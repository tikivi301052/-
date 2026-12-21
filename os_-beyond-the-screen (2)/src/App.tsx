/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { ComponentLabelsOverlay, LabelsOverlayHandle } from './components/ComponentLabelsOverlay';
import { ControlDock } from './components/ControlDock';
import { PresenterDirectorPanel } from './components/PresenterDirectorPanel';
import { SceneOverlay } from './components/SceneOverlay';
import {
  EXPLODED_VIEW_CAMERA,
  INTERACTIVE_NODES,
  QualityLevel,
  SCENE3_FLOW_STEPS,
  SCENE4_TOUR_ORDER,
  SCENES,
  SceneId,
  ViewMode,
} from './data/exhibitionData';
import { ExhibitionEngine } from './three/ExhibitionEngine';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ExhibitionEngine | null>(null);
  const labelsRef = useRef<LabelsOverlayHandle | null>(null);
  const flowTimerRef = useRef<number | null>(null);
  const tourTimerRef = useRef<number | null>(null);
  const flowIndexRef = useRef<number | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const showLabelsRef = useRef<boolean>(false);

  const [currentScene, setCurrentScene] = useState<SceneId>(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoverTooltip, setHoverTooltip] = useState<{ label: string; x: number; y: number } | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('explore');
  const [quality, setQuality] = useState<QualityLevel>('medium');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [showComparison, setShowComparison] = useState(false);
  const [showLabels, setShowLabels] = useState(false);
  const [showDirector, setShowDirector] = useState(false);
  const [explodeAmount, setExplodeAmount] = useState(0);
  const [flowStepIndex, setFlowStepIndex] = useState<number | null>(null);
  const [isFlowPlaying, setIsFlowPlaying] = useState(false);
  const [isFlowPaused, setIsFlowPaused] = useState(false);
  const [isShowcaseTourActive, setIsShowcaseTourActive] = useState(false);
  const [webglLost, setWebglLost] = useState(false);

  // Sync mutable refs for zero-overhead projection callback
  useEffect(() => {
    selectedIdRef.current = selectedNodeId;
  }, [selectedNodeId]);

  useEffect(() => {
    showLabelsRef.current = showLabels;
  }, [showLabels]);

  const stopFlowTimer = useCallback(() => {
    if (flowTimerRef.current !== null) {
      window.clearTimeout(flowTimerRef.current);
      flowTimerRef.current = null;
    }
  }, []);

  const resetFlow = useCallback(() => {
    stopFlowTimer();
    flowIndexRef.current = null;
    setIsFlowPlaying(false);
    setIsFlowPaused(false);
    setFlowStepIndex(null);
    setSelectedNodeId(null);
    engineRef.current?.setSelectedNode(null);
    if (currentScene === 3) {
      engineRef.current?.resetCamera();
    }
  }, [currentScene, stopFlowTimer]);

  const stopShowcaseTour = useCallback(() => {
    if (tourTimerRef.current !== null) {
      window.clearTimeout(tourTimerRef.current);
      tourTimerRef.current = null;
    }
    setIsShowcaseTourActive(false);
  }, []);

  const handleSelectNode = useCallback(
    (nodeId: string | null) => {
      if (!nodeId) {
        setSelectedNodeId(null);
        engineRef.current?.setSelectedNode(null);
        return;
      }
      const info = INTERACTIVE_NODES[nodeId];
      if (!info) return;
      stopFlowTimer();
      stopShowcaseTour();
      setIsFlowPlaying(false);
      setIsFlowPaused(false);
      setFlowStepIndex(null);
      flowIndexRef.current = null;

      soundEngine.playSelect();
      setSelectedNodeId(nodeId);
      setShowComparison(false);
      engineRef.current?.setSelectedNode(nodeId);
      engineRef.current?.flyTo(info.cameraFocus);
    },
    [stopFlowTimer, stopShowcaseTour],
  );

  // Mount Three.js ExhibitionEngine once inside isolated ref container
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new ExhibitionEngine(
      container,
      {
        onSelectNode: (nodeId) => handleSelectNode(nodeId),
        onHoverNode: (nodeId, label, x, y) => {
          hoveredIdRef.current = nodeId;
          if (!label) {
            setHoverTooltip(null);
          } else {
            setHoverTooltip({ label, x, y });
          }
        },
        onContextLost: (lost) => setWebglLost(lost),
        onUserInterruptCamera: () => {
          // Respect manual camera control immediately
          if (tourTimerRef.current !== null) {
            window.clearTimeout(tourTimerRef.current);
            tourTimerRef.current = null;
            setIsShowcaseTourActive(false);
          }
        },
        onProjectedLabels: (labels) => {
          labelsRef.current?.updateLabels(
            labels,
            showLabelsRef.current,
            selectedIdRef.current,
            hoveredIdRef.current,
          );
        },
      },
      1,
    );
    engineRef.current = engine;

    return () => {
      stopFlowTimer();
      stopShowcaseTour();
      engine.dispose();
      engineRef.current = null;
      soundEngine.dispose();
    };
    // Intentionally mounted once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goToScene = useCallback(
    (id: SceneId) => {
      stopFlowTimer();
      stopShowcaseTour();
      flowIndexRef.current = null;
      setIsFlowPlaying(false);
      setIsFlowPaused(false);
      setFlowStepIndex(null);
      setSelectedNodeId(null);
      setShowComparison(false);
      setHoverTooltip(null);
      hoveredIdRef.current = null;
      // Reset exploded state gently when leaving Scene 02
      if (id !== 2) {
        setExplodeAmount(0);
        setShowLabels(false);
        engineRef.current?.setExplodeAmount(0);
      }
      setCurrentScene(id);
      engineRef.current?.setSelectedNode(null);
      engineRef.current?.setScene(id);
      soundEngine.playTransition();
    },
    [stopFlowTimer, stopShowcaseTour],
  );

  const handlePrev = useCallback(() => {
    if (currentScene > 1) {
      goToScene((currentScene - 1) as SceneId);
    }
  }, [currentScene, goToScene]);

  const handleNext = useCallback(() => {
    if (currentScene < 7) {
      goToScene((currentScene + 1) as SceneId);
    }
  }, [currentScene, goToScene]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      engineRef.current?.setPlaying(next);
      soundEngine.playClick();
      return next;
    });
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    soundEngine.playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleChangeQuality = useCallback((q: QualityLevel) => {
    soundEngine.playClick();
    setQuality(q);
    engineRef.current?.setQuality(q);
  }, []);

  const handleResetView = useCallback(() => {
    soundEngine.playClick();
    stopShowcaseTour();
    setSelectedNodeId(null);
    engineRef.current?.setSelectedNode(null);
    engineRef.current?.resetCamera();
  }, [stopShowcaseTour]);

  // Phase 1: Exploded View handlers
  const handleChangeExplode = useCallback((val: number) => {
    setExplodeAmount(val);
    engineRef.current?.setExplodeAmount(val);
  }, []);

  const handleToggleExplode = useCallback(() => {
    soundEngine.playSelect();
    setExplodeAmount((prev) => {
      const next = prev > 0.05 ? 0 : 1;
      engineRef.current?.setExplodeAmount(next);
      if (next === 1) {
        setShowLabels(true);
        setSelectedNodeId(null);
        setShowComparison(false);
        engineRef.current?.flyTo(EXPLODED_VIEW_CAMERA, 1.05);
      } else {
        setShowLabels(false);
        setSelectedNodeId(null);
        engineRef.current?.resetCamera();
      }
      return next;
    });
  }, []);

  const handleResetAssembly = useCallback(() => {
    soundEngine.playClick();
    setExplodeAmount(0);
    setShowLabels(false);
    setSelectedNodeId(null);
    engineRef.current?.setExplodeAmount(0);
    engineRef.current?.setSelectedNode(null);
    engineRef.current?.resetCamera();
  }, []);

  // Phase 2: Enhanced Live Data Flow (Play / Pause / Resume / Reset)
  const runFlowStep = useCallback(
    (index: number) => {
      if (index >= SCENE3_FLOW_STEPS.length) {
        stopFlowTimer();
        flowIndexRef.current = null;
        setIsFlowPlaying(false);
        setIsFlowPaused(false);
        setFlowStepIndex(null);
        engineRef.current?.setSelectedNode(null);
        engineRef.current?.flyTo(SCENES[2].defaultCamera, 1.0);
        return;
      }

      const step = SCENE3_FLOW_STEPS[index];
      flowIndexRef.current = index;
      setFlowStepIndex(index);
      soundEngine.playSelect();

      if (step.nodeId === 'flow-result') {
        engineRef.current?.setSelectedNode('flow-result');
        engineRef.current?.flyTo(SCENES[2].defaultCamera, 1.0);
      } else {
        const info = INTERACTIVE_NODES[step.nodeId];
        if (info) {
          engineRef.current?.setSelectedNode(step.nodeId);
          engineRef.current?.flyTo(info.cameraFocus, 0.95);
        }
      }

      flowTimerRef.current = window.setTimeout(() => runFlowStep(index + 1), 3200);
    },
    [stopFlowTimer],
  );

  const handlePlayFlow = useCallback(() => {
    if (currentScene !== 3) return;
    stopFlowTimer();
    setSelectedNodeId(null);
    setShowComparison(false);
    setIsFlowPlaying(true);
    setIsFlowPaused(false);
    runFlowStep(0);
  }, [currentScene, runFlowStep, stopFlowTimer]);

  const handlePauseToggleFlow = useCallback(() => {
    soundEngine.playClick();
    if (!isFlowPlaying && flowIndexRef.current === null) return;
    if (!isFlowPaused) {
      stopFlowTimer();
      setIsFlowPaused(true);
    } else {
      setIsFlowPaused(false);
      const nextIdx = (flowIndexRef.current ?? -1) + 1;
      runFlowStep(nextIdx);
    }
  }, [isFlowPaused, isFlowPlaying, runFlowStep, stopFlowTimer]);

  // Phase 4: Scene 04 Cinematic Camera Tour
  const handleToggleShowcaseTour = useCallback(() => {
    soundEngine.playClick();
    if (isShowcaseTourActive) {
      stopShowcaseTour();
      return;
    }
    if (currentScene !== 4) return;
    setShowComparison(false);
    setIsShowcaseTourActive(true);

    const visit = (idx: number) => {
      if (idx >= SCENE4_TOUR_ORDER.length) {
        setIsShowcaseTourActive(false);
        setSelectedNodeId(null);
        engineRef.current?.setSelectedNode(null);
        engineRef.current?.resetCamera();
        return;
      }
      const nodeId = SCENE4_TOUR_ORDER[idx];
      const info = INTERACTIVE_NODES[nodeId];
      if (info) {
        setSelectedNodeId(nodeId);
        engineRef.current?.setSelectedNode(nodeId);
        engineRef.current?.flyTo(info.cameraFocus, 1.15);
      }
      tourTimerRef.current = window.setTimeout(() => visit(idx + 1), 4000);
    };

    visit(0);
  }, [currentScene, isShowcaseTourActive, stopShowcaseTour]);

  // Fullscreen sync
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrev();
          break;
        case ' ':
          e.preventDefault();
          if (currentScene === 3 && !isFlowPlaying && !selectedNodeId) {
            handlePlayFlow();
          } else if (currentScene === 3 && isFlowPlaying) {
            handlePauseToggleFlow();
          } else {
            handleTogglePlay();
          }
          break;
        case 'e':
        case 'E':
          if (currentScene === 2) {
            e.preventDefault();
            handleToggleExplode();
          }
          break;
        case 'l':
        case 'L':
          if (currentScene === 2 || currentScene === 3) {
            e.preventDefault();
            setShowLabels((prev) => !prev);
            soundEngine.playClick();
          }
          break;
        case 'p':
        case 'P':
          e.preventDefault();
          setShowDirector((prev) => !prev);
          soundEngine.playClick();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          handleToggleFullscreen();
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          handleToggleMute();
          break;
        case 'h':
        case 'H':
          e.preventDefault();
          setIsDockCollapsed((prev) => !prev);
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          handleResetView();
          break;
        case 'Escape':
          setSelectedNodeId(null);
          setShowComparison(false);
          resetFlow();
          stopShowcaseTour();
          engineRef.current?.setSelectedNode(null);
          engineRef.current?.resetCamera();
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentScene,
    handleNext,
    handlePauseToggleFlow,
    handlePlayFlow,
    handlePrev,
    handleResetView,
    handleToggleExplode,
    handleToggleFullscreen,
    handleToggleMute,
    handleTogglePlay,
    isFlowPlaying,
    resetFlow,
    selectedNodeId,
    stopShowcaseTour,
  ]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050B18] select-none">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="fixed inset-0 z-0 h-full w-full"
        aria-label="Interactive 3D Operating System Scene"
      />

      {/* Interactive 3D Projected Component Labels (Leader lines + Anti-overlap) */}
      <ComponentLabelsOverlay
        ref={labelsRef}
        onClickLabel={(id) => handleSelectNode(id)}
      />

      {/* Graceful WebGL Context Loss Fallback */}
      {webglLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#050B18]/95 p-6 text-center">
          <div className="museum-panel max-w-md rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-[#F4F8FF]">
              การเชื่อมต่อกราฟิก 3 มิติถูกพักชั่วคราว
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#F4F8FF]/75">
              ระบบกำลังพยายามกู้คืนบริบท WebGL หรือกรุณารีเฟรชหน้าเว็บเพื่อเข้าชมอีกครั้ง
            </p>
          </div>
        </div>
      )}

      {/* Optional Presenter-Only Director Panel (hidden from normal audience view) */}
      {showDirector && (
        <PresenterDirectorPanel
          currentScene={currentScene}
          onClose={() => setShowDirector(false)}
          onGoNext={handleNext}
        />
      )}

      {/* Semantic HUD Overlay */}
      <SceneOverlay
        currentScene={currentScene}
        viewMode={viewMode}
        selectedNodeId={selectedNodeId}
        hoverTooltip={hoverTooltip}
        flowStepIndex={flowStepIndex}
        isFlowPlaying={isFlowPlaying}
        isFlowPaused={isFlowPaused}
        explodeAmount={explodeAmount}
        isShowcaseTourActive={isShowcaseTourActive}
        showComparison={showComparison}
        onEnterExperience={() => goToScene(2)}
        onCloseInfo={() => {
          setSelectedNodeId(null);
          engineRef.current?.setSelectedNode(null);
          engineRef.current?.resetCamera();
          soundEngine.playClick();
        }}
        onSelectNode={(id) => handleSelectNode(id)}
        onPlayFlow={handlePlayFlow}
        onPauseToggleFlow={handlePauseToggleFlow}
        onResetFlow={resetFlow}
        onChangeExplode={handleChangeExplode}
        onToggleExplode={handleToggleExplode}
        onResetAssembly={handleResetAssembly}
        onToggleShowcaseTour={handleToggleShowcaseTour}
        onToggleComparison={() => {
          soundEngine.playClick();
          setShowComparison((prev) => !prev);
          setSelectedNodeId(null);
        }}
        onRestart={() => goToScene(1)}
        onJumpToScene={goToScene}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <ControlDock
        currentScene={currentScene}
        viewMode={viewMode}
        quality={quality}
        isPlaying={isPlaying}
        isMuted={isMuted}
        isFullscreen={isFullscreen}
        isCollapsed={isDockCollapsed}
        showLabels={showLabels}
        showDirector={showDirector}
        onSelectScene={goToScene}
        onPrev={handlePrev}
        onNext={handleNext}
        onTogglePlay={handleTogglePlay}
        onToggleMute={handleToggleMute}
        onToggleFullscreen={handleToggleFullscreen}
        onToggleMode={() => {
          soundEngine.playClick();
          setViewMode((prev) => (prev === 'explore' ? 'presentation' : 'explore'));
        }}
        onToggleLabels={() => {
          soundEngine.playClick();
          setShowLabels((prev) => !prev);
        }}
        onToggleDirector={() => {
          soundEngine.playClick();
          setShowDirector((prev) => !prev);
        }}
        onResetView={handleResetView}
        onRestart={() => goToScene(1)}
        onChangeQuality={handleChangeQuality}
        onToggleCollapse={() => {
          soundEngine.playClick();
          setIsDockCollapsed((prev) => !prev);
        }}
      />
    </main>
  );
}
