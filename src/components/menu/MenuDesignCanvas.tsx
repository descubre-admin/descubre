"use client";

import { Grip } from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";

import type { BusinessMenuDesign, MenuBlock, MenuPosition } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { MenuFreeCanvas } from "./MenuFreeCanvas";
import { DesignedBusinessMenu } from "./DesignedBusinessMenu";

type Drop = { id: string; before: string | null; x?: number; line?: number; centered: boolean };

export function MenuDesignCanvas({ design, businessName, items, onChange, disabled }: {
  design: BusinessMenuDesign;
  businessName: string;
  items: BusinessMenuItem[];
  onChange: (blocks: MenuBlock[]) => void;
  disabled: boolean;
}) {
  const canvas = useRef<HTMLDivElement>(null);
  const gesture = useRef<{ id: string; pointer: number; startX: number; startY: number } | null>(null);
  const [drop, setDrop] = useState<Drop | null>(null);
  const [selectedFreeBlock, setSelectedFreeBlock] = useState<string | null>(null);
  const [freePreview, setFreePreview] = useState<{ id: string; position: MenuPosition } | null>(null);

  function calculate(event: PointerEvent<HTMLButtonElement>, block: MenuBlock): Drop | null {
    const root = canvas.current;
    const start = gesture.current;
    if (!root || !start || start.id !== block.id || start.pointer !== event.pointerId) return null;
    const dx = event.clientX - start.startX;
    const dy = event.clientY - start.startY;
    if (Math.hypot(dx, dy) < 4) return null;

    const bounds = root.getBoundingClientRect();
    const rows = Array.from(root.querySelectorAll<HTMLElement>(":scope > div > [data-menu-block]"));
    const candidates = rows.filter((row) => row.dataset.menuBlock !== block.id);
    const next = candidates.find((row) => {
      const rect = row.getBoundingClientRect();
      return event.clientY < rect.top + rect.height / 2;
    });
    const sourceIndex = rows.findIndex((row) => row.dataset.menuBlock === block.id);
    const vertical = Math.abs(dy) >= 12;
    const before = vertical ? next?.dataset.menuBlock ?? null : rows[sourceIndex + 1]?.dataset.menuBlock ?? null;
    const line = vertical
      ? (next?.getBoundingClientRect().top ?? rows.at(-1)?.getBoundingClientRect().bottom ?? bounds.bottom) - bounds.top
      : undefined;

    let x: number | undefined;
    let centered = false;
    if (block.kind !== "menu" && Math.abs(dx) >= 4) {
      const width = Math.min(bounds.width, 896) - 32;
      const travel = width * (1 - (block.kind === "image" ? block.width : 75) / 100);
      if (travel > 0) {
        const moved = (block.x ?? 50) / 100 * travel + dx;
        centered = Math.abs(moved - travel / 2) <= 7;
        x = centered ? 50 : Math.round(Math.max(0, Math.min(100, moved / travel * 100)));
      }
    }
    return { id: block.id, before, x, line, centered };
  }

  const displayedDesign = {
    ...design,
    blocks: design.blocks.map((block) => {
      if (block.kind === "menu") return block;
      if (freePreview?.id === block.id) return { ...block, free: freePreview.position };
      if (drop?.id === block.id && drop.x !== undefined) return { ...block, x: drop.x };
      return block;
    }),
  };

  return (
    <div ref={canvas} className="relative">
      <DesignedBusinessMenu businessName={businessName} items={items} design={displayedDesign}
        selectedFreeBlock={disabled ? null : selectedFreeBlock}
        wrapFreeCanvas={(content) => (
          <MenuFreeCanvas disabled={disabled} onSelect={setSelectedFreeBlock} onPreview={setFreePreview}
            positions={Object.fromEntries(design.blocks.flatMap((block) =>
              block.kind !== "menu" && block.free ? [[block.id, block.free] as const] : []
            ))}
            onCommit={(id, position) => onChange(design.blocks.map((block) =>
              block.id === id && block.kind !== "menu" && block.free ? { ...block, free: position } : block
            ))}
          >{content}</MenuFreeCanvas>
        )}
        wrapBlock={(id, content) => {
        const block = design.blocks.find((entry) => entry.id === id);
        if (!block) return content;
        return (
          <div data-menu-block={id} className={`group relative ${drop?.id === id ? "ring-2 ring-inset ring-primary" : ""}`}>
            <div className={drop?.id === id ? "opacity-60" : undefined}>{content}</div>
            <button type="button" disabled={disabled}
              aria-label={`Mover bloque de ${block.kind === "menu" ? "platos" : block.kind === "image" ? "imagen" : "texto"}`}
              title="Arrastrá para mover. Usá las flechas del teclado para ajustar."
              className="absolute right-1 top-1 z-30 flex size-9 touch-none cursor-grab items-center justify-center rounded-lg border border-border bg-card text-foreground shadow-sm active:cursor-grabbing"
              onPointerDown={(event) => {
                if (event.button !== 0 || gesture.current) return;
                gesture.current = { id, pointer: event.pointerId, startX: event.clientX, startY: event.clientY };
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (gesture.current?.pointer === event.pointerId) setDrop(calculate(event, block));
              }}
              onPointerUp={(event) => {
                const result = calculate(event, block);
                gesture.current = null;
                setDrop(null);
                if (!result) return;
                if (result.line === undefined) {
                  if (block.kind !== "menu" && result.x !== undefined) {
                    onChange(design.blocks.map((entry) => entry.id === id ? { ...block, x: result.x } : entry));
                  }
                  return;
                }
                const rest = design.blocks.filter((entry) => entry.id !== id);
                const index = result.before ? rest.findIndex((entry) => entry.id === result.before) : rest.length;
                const moved = block.kind !== "menu" && result.x !== undefined ? { ...block, x: result.x } : block;
                rest.splice(index < 0 ? rest.length : index, 0, moved);
                onChange(rest);
              }}
              onLostPointerCapture={() => { gesture.current = null; setDrop(null); }}
              onKeyDown={(event) => {
                const index = design.blocks.indexOf(block);
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  const next = index + (event.key === "ArrowUp" ? -1 : 1);
                  if (next < 0 || next >= design.blocks.length) return;
                  const blocks = [...design.blocks];
                  [blocks[index], blocks[next]] = [blocks[next], blocks[index]];
                  onChange(blocks);
                } else if (block.kind !== "menu" && ["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) {
                  event.preventDefault();
                  const x = event.key === "Home" ? 50 : Math.max(0, Math.min(100, (block.x ?? 50) + (event.key === "ArrowLeft" ? -5 : 5)));
                  onChange(design.blocks.map((entry) => entry.id === id ? { ...block, x } : entry));
                }
              }}>
              <Grip className="size-4" aria-hidden />
            </button>
          </div>
        );
      }} />
      {drop?.centered && <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 z-40 w-px bg-fuchsia-500" />}
      {drop?.line !== undefined && <div aria-hidden className="pointer-events-none absolute inset-x-0 z-40 h-0.5 bg-fuchsia-500" style={{ top: drop.line }} />}
    </div>
  );
}
