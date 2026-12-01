"use client";

import { useRef, useState } from "react";

import type { ReactNode } from "react";

type Position = { x: number; y: number; width: number };
const clamp = (value: number) => Math.round(Math.max(0, Math.min(100, value)));

export function MenuFreeCanvas({ children, positions, onMove, disabled }: {
  children: ReactNode;
  positions: Record<string, Position>;
  onMove: (id: string, x: number, y: number) => void;
  disabled: boolean;
}) {
  const drag = useRef<{ id: string; pointer: number; left: number; top: number; x: number; y: number; width: number } | null>(null);
  const [guides, setGuides] = useState({ x: false, y: false });

  function finish() {
    drag.current = null;
    setGuides({ x: false, y: false });
  }

  return (
    <div className="relative select-none overflow-hidden [&_[data-free-block]]:cursor-move [&_[data-free-block]]:touch-none" 
      onPointerDown={(event) => {
        if (disabled || event.button !== 0 || drag.current || !(event.target instanceof Element)) return;
        const id = event.target.closest<HTMLElement>("[data-free-block]")?.dataset.freeBlock;
        if (!id || !positions[id]) return;
        drag.current = { id, pointer: event.pointerId, left: event.clientX, top: event.clientY, ...positions[id] };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const start = drag.current;
        if (!start || start.pointer !== event.pointerId) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const travel = rect.width * (1 - start.width / 100);
        const dx = event.clientX - start.left;
        const dy = event.clientY - start.top;
        const rawX = travel > 0 ? start.x + dx * 100 / travel : 50;
        const rawY = start.y + dy * 100 / rect.height;
        const x = travel > 0 && Math.abs((rawX - 50) * travel / 100) <= 7;
        const y = Math.abs((rawY - 50) * rect.height / 100) <= 7;
        setGuides({ x, y });
        onMove(start.id, x ? 50 : clamp(rawX), y ? 50 : clamp(rawY));
      }}
      onLostPointerCapture={finish}
      onPointerUp={finish}
      onPointerCancel={finish}
    >
      {children}
      {guides.x && <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px bg-fuchsia-500" />}
      {guides.y && <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 z-40 h-px bg-fuchsia-500" />}
    </div>
  );
}
