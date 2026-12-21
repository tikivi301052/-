import { useImperativeHandle, useRef, forwardRef } from 'react';
import { ProjectedLabel } from '../three/ExhibitionEngine';

export interface LabelsOverlayHandle {
  updateLabels: (
    labels: ProjectedLabel[],
    showAll: boolean,
    activeId: string | null,
    hoveredId: string | null,
  ) => void;
}

interface ComponentLabelsOverlayProps {
  onClickLabel: (id: string) => void;
}

const ACCENT_STROKE: Record<string, string> = {
  cyan: '#00E5FF',
  blue: '#287BFF',
  violet: '#815CFF',
};

const LABEL_GAP = 46;

/**
 * High-performance 3D projected component label overlay with SVG leader lines
 * and anti-overlap vertical relaxation. Updated imperatively via ref (zero React re-renders/frame).
 */
export const ComponentLabelsOverlay = forwardRef<LabelsOverlayHandle, ComponentLabelsOverlayProps>(
  function ComponentLabelsOverlay({ onClickLabel }, ref) {
    const svgRef = useRef<SVGSVGElement | null>(null);
    const layerRef = useRef<HTMLDivElement | null>(null);
    const nodeCache = useRef<
      Map<
        string,
        {
          btn: HTMLButtonElement;
          line: SVGLineElement;
          dot: SVGCircleElement;
          title: HTMLSpanElement;
          sub: HTMLSpanElement;
        }
      >
    >(new Map());

    useImperativeHandle(ref, () => ({
      updateLabels: (labels, showAll, activeId, hoveredId) => {
        const layer = layerRef.current;
        const svg = svgRef.current;
        if (!layer || !svg) return;

        const cache = nodeCache.current;
        const activeIds = new Set<string>();

        // Filter which labels are currently visible
        const visibleList = labels
          .filter((l) => {
            if (!l.visible) return false;
            return showAll || l.id === activeId || l.id === hoveredId;
          })
          .map((l) => ({
            ...l,
            labelX: l.x,
            labelY: l.y - 36,
          }));

        // Anti-overlap layout: split left/right around viewport median & relax Y vertically
        if (visibleList.length > 1) {
          const vw = window.innerWidth;
          const midX = visibleList.reduce((acc, p) => acc + p.x, 0) / visibleList.length;
          const leftGroup = visibleList.filter((p) => p.x < midX).sort((a, b) => a.y - b.y);
          const rightGroup = visibleList.filter((p) => p.x >= midX).sort((a, b) => a.y - b.y);

          const relax = (group: typeof visibleList, targetSide: 'left' | 'right') => {
            for (let i = 0; i < group.length; i++) {
              const g = group[i];
              // Fan subtly outward so leader lines stay readable on projector screens
              g.labelX =
                targetSide === 'left'
                  ? Math.max(96, Math.min(vw - 140, g.x - 125))
                  : Math.max(96, Math.min(vw - 120, g.x + 125));
              g.labelY = Math.max(96, Math.min(window.innerHeight - 135, g.y - 18));
            }
            for (let pass = 0; pass < 3; pass++) {
              for (let i = 1; i < group.length; i++) {
                const prev = group[i - 1];
                const curr = group[i];
                const diff = curr.labelY - prev.labelY;
                if (diff < LABEL_GAP) {
                  const push = (LABEL_GAP - diff) * 0.55;
                  prev.labelY = Math.max(92, prev.labelY - push);
                  curr.labelY = Math.min(window.innerHeight - 130, curr.labelY + push);
                }
              }
            }
          };

          relax(leftGroup, 'left');
          relax(rightGroup, 'right');
        }

        for (let i = 0; i < visibleList.length; i++) {
          const item = visibleList[i];
          activeIds.add(item.id);
          let entry = cache.get(item.id);

          if (!entry) {
            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('stroke-width', '1.4');
            line.setAttribute('stroke-opacity', '0.78');
            svg.appendChild(line);

            const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            dot.setAttribute('r', '3.6');
            svg.appendChild(dot);

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className =
              'pointer-events-auto absolute flex flex-col rounded-lg border px-2.5 py-1 text-left transition-colors cursor-pointer';
            btn.style.backgroundColor = 'rgba(6, 13, 30, 0.92)';
            btn.style.transform = 'translate(-50%, -50%)';
            btn.onclick = () => onClickLabel(item.id);

            const title = document.createElement('span');
            title.className = 'font-display text-[12px] font-semibold leading-tight text-[#F4F8FF] whitespace-nowrap';
            const sub = document.createElement('span');
            sub.className = 'text-[10px] leading-tight text-[#CFE8FF]/70 whitespace-nowrap';

            btn.appendChild(title);
            btn.appendChild(sub);
            layer.appendChild(btn);

            entry = { btn, line, dot, title, sub };
            cache.set(item.id, entry);
          }

          const stroke = ACCENT_STROKE[item.accent] || '#00E5FF';
          const isActive = item.id === activeId || item.id === hoveredId;

          entry.title.textContent = item.label;
          entry.sub.textContent = item.sublabel || '';
          entry.sub.style.display = item.sublabel ? 'block' : 'none';

          entry.btn.style.display = 'flex';
          entry.btn.style.left = `${item.labelX.toFixed(1)}px`;
          entry.btn.style.top = `${item.labelY.toFixed(1)}px`;
          entry.btn.style.borderColor = isActive ? stroke : 'rgba(148, 197, 255, 0.32)';
          entry.btn.style.boxShadow = isActive
            ? `0 0 18px ${stroke}55`
            : '0 6px 20px rgba(0, 4, 16, 0.55)';

          entry.line.style.display = 'block';
          entry.line.setAttribute('x1', item.x.toFixed(1));
          entry.line.setAttribute('y1', item.y.toFixed(1));
          entry.line.setAttribute('x2', item.labelX.toFixed(1));
          entry.line.setAttribute('y2', item.labelY.toFixed(1));
          entry.line.setAttribute('stroke', stroke);

          entry.dot.style.display = 'block';
          entry.dot.setAttribute('cx', item.x.toFixed(1));
          entry.dot.setAttribute('cy', item.y.toFixed(1));
          entry.dot.setAttribute('fill', stroke);
        }

        // Hide unused pooled nodes
        cache.forEach((entry, id) => {
          if (!activeIds.has(id)) {
            entry.btn.style.display = 'none';
            entry.line.style.display = 'none';
            entry.dot.style.display = 'none';
          }
        });
      },
    }));

    return (
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden" aria-hidden="true">
        <svg ref={svgRef} className="absolute inset-0 h-full w-full" />
        <div ref={layerRef} className="absolute inset-0 h-full w-full" />
      </div>
    );
  },
);
