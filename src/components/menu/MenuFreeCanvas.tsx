"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";

import type { MenuPosition } from "@/lib/businessMenuDesign";

type Gesture = {
  id: string; pointer: number; left: number; top: number;
  initial: MenuPosition; corner?: string; elementHeight: number;
};

const clamp = (value: number, min = 0, max = 100) => Math.round(Math.max(min, Math.min(max, value)));

export function MenuFreeCanvas({ children, positions, onPreview, onCommit, onSelect, disabled }: {
  children: ReactNode;
  onSelect: (id: string | null) => void;
  positions: Record<string, MenuPosition>;
  onPreview: (change: { id: string; position: MenuPosition } | null) => void;
  onCommit: (id: string, position: MenuPosition) => void;
  disabled: boolean;
}) {
  const drag = useRef<Gesture | null>(null);
  const [guides, setGuides] = useState({ x: false, y: false });

  function finish() {
    drag.current = null;
    onPreview(null);
    setGuides({ x: false, y: false });
  }

  function calculate(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || start.pointer !== event.pointerId) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - start.left;
    const dy = event.clientY - start.top;
    if (!rect.width || !rect.height || Math.hypot(dx, dy) < 3) return null;
    const original = start.initial;

    if (start.corner) {
      const left = start.corner.endsWith("w");
      const top = start.corner.startsWith("n");
      const oldLeft = original.x * (100 - original.width) / 100;
      const anchorX = left ? oldLeft + original.width : oldLeft;
      const available = left ? anchorX : 100 - anchorX;
      const width = clamp(original.width + dx * 100 / rect.width * (left ? -1 : 1), 10, available);
      const nextLeft = left ? anchorX - width : anchorX;
      const halfHeightChange = (start.elementHeight * (width / original.width - 1) / 2) * 100 / rect.height;
      return { id: start.id, position: {
        ...original, width,
        x: width === 100 ? 50 : clamp(nextLeft * 100 / (100 - width)),
        y: clamp(original.y + halfHeightChange * (top ? -1 : 1)),
        size: clamp(original.size * width / original.width, 12, 120),
      }, guides: { x: false, y: false } };
    }

    const travel = rect.width * (1 - original.width / 100);
    const rawX = travel > 0 ? original.x + dx * 100 / travel : 50;
    const rawY = original.y + dy * 100 / rect.height;
    const x = travel > 0 && Math.abs((rawX - 50) * travel / 100) <= 7;
    const y = Math.abs((rawY - 50) * rect.height / 100) <= 7;
    return { id: start.id, position: { ...original, x: x ? 50 : clamp(rawX), y: y ? 50 : clamp(rawY) }, guides: { x, y } };
  }

  return (
    <div className="relative select-none overflow-hidden [&_[data-free-block]]:cursor-move [&_[data-free-block]]:touch-none"
      onPointerDown={(event) => {
        if (disabled || event.button !== 0 || drag.current || !(event.target instanceof Element)) return;
        const element = event.target.closest<HTMLElement>("[data-free-block]");
        const id = element?.dataset.freeBlock;
        onSelect(id ?? null);
        if (!element || !id || !positions[id]) return;
        drag.current = {
          id, pointer: event.pointerId, left: event.clientX, top: event.clientY, initial: positions[id],
          corner: event.target.closest<HTMLElement>("[data-menu-corner]")?.dataset.menuCorner,
          elementHeight: element.getBoundingClientRect().height,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const change = calculate(event);
        if (!change) return;
        setGuides(change.guides);
        onPreview({ id: change.id, position: change.position });
      }}
      onPointerUp={(event) => {
        if (drag.current?.pointer !== event.pointerId) return;
        const change = calculate(event);
        if (change) onCommit(change.id, change.position);
        finish();
      }}
      onLostPointerCapture={finish}
      onPointerCancel={finish}
    >
      {children}
      {guides.x && <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px bg-fuchsia-500" />}
      {guides.y && <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px bg-fuchsia-500" />}
    </div>
  );
}
