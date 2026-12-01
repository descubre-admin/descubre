import { Fragment, type ReactNode } from "react";
import Image from "next/image";

import { menuFonts, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { PublicBusinessMenu } from "./PublicBusinessMenu";

export function DesignedBusinessMenu({ businessName, items, design, wrapBlock, wrapFreeCanvas, selectedFreeBlock }: {
  businessName: string;
  items: BusinessMenuItem[];
  design: BusinessMenuDesign;
  selectedFreeBlock?: string | null;
  wrapFreeCanvas?: (content: ReactNode) => ReactNode;
  wrapBlock?: (id: string, content: ReactNode) => ReactNode;
}) {
  const coverImages = design.blocks.filter((block) => block.kind === "image" && block.placement);
  const decoratedCover = coverImages.length > 0 || Boolean(design.coverColor);
  const titleFontSize = design.titleSize ? `clamp(1.4rem, 13cqw, ${design.titleSize}px)` : undefined;
  function coverImage(side: "left" | "right") {
    const block = coverImages.find((entry) => entry.kind === "image" && entry.placement === side);
    if (!block || block.kind !== "image") return <span aria-hidden />;
    return <Image src={block.url} alt={block.alt} width={240} height={240} unoptimized
      className="mx-auto block h-auto max-h-48 object-contain" style={{ width: `${block.width}%` }} />;
  }

  const freeContent = (
    <div className="relative mx-auto overflow-hidden" style={{ aspectRatio: `100 / ${design.canvasHeight ?? 65}`, backgroundColor: design.coverColor }}>
      {design.blocks.map((block) => {
        if (block.kind === "menu" || !block.free) return null;
        const { x, y, width, size, color } = block.free;
        return (
          <div key={block.id} data-free-block={block.id} className={`absolute -translate-y-1/2 cursor-[inherit] ${selectedFreeBlock === block.id ? "z-20 outline-2 outline-primary" : ""}`}
            style={{ left: `${x * (100 - width) / 100}%`, top: `${y}%`, width: `${width}%` }}>
            {block.kind === "image"
              ? <Image src={block.url} alt={block.alt} width={1200} height={800} unoptimized draggable={false} className="block h-auto w-full" />
              : <p className="whitespace-pre-wrap break-words text-center font-bold leading-tight"
                  style={{ fontSize: `clamp(12px, ${size / 8}cqw, ${size}px)`, color }}>{block.text}</p>}
            {selectedFreeBlock === block.id && ([
              ["nw", "left-0 top-0 cursor-nwse-resize"], ["ne", "right-0 top-0 cursor-nesw-resize"],
              ["sw", "left-0 bottom-0 cursor-nesw-resize"], ["se", "right-0 bottom-0 cursor-nwse-resize"],
            ] as const).map(([corner, location]) => (
              <span key={corner} aria-hidden data-menu-corner={corner}
                className={`absolute grid size-6 place-items-center touch-none ${location}`}>
                <span className="pointer-events-none size-3 rounded-sm border-2 border-primary bg-white" />
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="@container" style={{ backgroundColor: design.background, backgroundImage: design.rays ? "repeating-conic-gradient(from -18deg at 50% 0%, transparent 0deg 12deg, #ffffff20 12deg 23deg)" : undefined, color: design.foreground, fontFamily: menuFonts[design.font], fontSize: design.textSize }}>
      {design.canvasHeight ? (wrapFreeCanvas ? wrapFreeCanvas(freeContent) : freeContent) : (
      <header className={`px-4 pt-8 ${design.headerAlign === "left" && !coverImages.length ? "text-left" : "text-center"} ${decoratedCover ? "rounded-b-[12%] pb-10" : ""}`}
        style={{ backgroundColor: design.coverColor }}>
        <div className={`mx-auto max-w-4xl ${coverImages.length ? "grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] items-center gap-2" : ""}`}>
          {coverImages.length > 0 && coverImage("left")}
          <h1 className="break-words text-[2em] font-black leading-tight"
            style={{ fontSize: titleFontSize, color: decoratedCover ? design.accent : undefined, fontFamily: design.editorial ? "Impact, Arial Black, sans-serif" : undefined }}>
            {design.title || businessName}
          </h1>
          {coverImages.length > 0 && coverImage("right")}
        </div>
        {design.subtitle && <p className="mx-auto mt-2 max-w-4xl whitespace-pre-line">{design.subtitle}</p>}
      </header>
      )}
      {design.blocks.map((block) => {
        if (block.kind !== "menu" && design.canvasHeight && block.free) return null;
        if (block.kind === "image" && block.placement) return null;
        let content: ReactNode;
        if (block.kind === "menu") {
          content = <PublicBusinessMenu businessName={businessName} items={items} design={design} />;
        } else if (block.kind === "text") {
          content = (
            <div className="mx-auto max-w-4xl px-4 py-3">
              <p className="w-[75%] whitespace-pre-line break-words text-center"
                style={{ marginInlineStart: `${(block.x ?? 50) * 0.25}%` }}>
                {block.text}
              </p>
            </div>
          );
        } else {
          content = (
            <div className="mx-auto max-w-4xl px-4 py-3">
              <Image src={block.url} alt={block.alt} width={1200} height={800} unoptimized
                draggable={false} className="block rounded-2xl"
                style={{
                  width: `${block.width}%`,
                  marginInlineStart: `${(block.x ?? 50) * (100 - block.width) / 100}%`,
                  height: block.height ? `min(55cqw, ${block.height}px)` : "auto",
                  objectFit: block.height ? "cover" : "contain",
                  objectPosition: `50% ${block.position}%`,
                }}
              />
            </div>
          );
        }
        return <Fragment key={block.id}>{wrapBlock ? wrapBlock(block.id, content) : content}</Fragment>;
      })}
    </div>
  );
}
