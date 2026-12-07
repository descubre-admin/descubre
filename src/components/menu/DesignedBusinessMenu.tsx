import { Fragment, type ReactNode } from "react";
import Image from "next/image";

import { menuFonts, menuPhotoBackground, type BusinessMenuDesign, type MenuCanvasZone } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { PublicBusinessMenu } from "./PublicBusinessMenu";

export function DesignedBusinessMenu({ businessName, items, design, wrapBlock, wrapFreeCanvas }: {
  businessName: string;
  items: BusinessMenuItem[];
  design: BusinessMenuDesign;
  wrapFreeCanvas?: (content: ReactNode, zone: MenuCanvasZone) => ReactNode;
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

  function canvas(zone: MenuCanvasZone) {
    const isFooter = zone === "footer";
    const height = isFooter ? design.footerHeight : design.canvasHeight;
    if (!height) return null;
    const content = (
    <div className={`relative mx-auto overflow-hidden ${design.skin === "crustaceo" ? isFooter ? "rounded-t-[12%]" : "rounded-b-[12%]" : ""}`}
      style={{ aspectRatio: `100 / ${height}`, backgroundColor: isFooter ? design.footerColor : design.coverColor, ...(!isFooter ? menuPhotoBackground(design, "cover") : {}) }}>
      {design.blocks.map((block) => {
        if (block.kind === "menu" || !block.free || (block.free.zone ?? "cover") !== zone) return null;
        const { x, y, width, size, color, rotation, opacity, align, weight } = block.free;
        return (
          <div key={block.id} data-free-block={block.id} className="absolute"
            style={{ left: `${x * (100 - width) / 100}%`, top: `${y}%`, width: `${width}%`, opacity: (opacity ?? 100) / 100,
              transform: `translateY(-50%) rotate(${rotation ?? 0}deg)` }}>
            {block.kind === "image"
              ? <Image src={block.url} alt={block.alt} width={1200} height={800} unoptimized draggable={false} className="block h-auto w-full" />
              : <p className="whitespace-pre-wrap break-words text-center font-bold leading-tight"
                  style={{
                    fontSize: `clamp(12px, ${size / (design.skin === "crustaceo" ? 6 : 8)}cqw, ${size}px)`,
                    color, textAlign: align ?? "center", fontWeight: weight ?? "bold",
                    fontFamily: design.skin === "crustaceo" && ["heading", "good-meal"].includes(block.id) ? "Impact, Arial Black, sans-serif" : undefined,
                  }}>{block.text}</p>}
          </div>
        );
      })}
    </div>
    );
    return wrapFreeCanvas ? wrapFreeCanvas(content, zone) : content;
  }

  return (
    <div className="@container" style={{ backgroundColor: design.background, backgroundImage: design.rays ? "repeating-conic-gradient(from -18deg at 50% 0%, transparent 0deg 12deg, #ffffff20 12deg 23deg)" : undefined, color: design.foreground, fontFamily: menuFonts[design.font], fontSize: design.textSize, ...menuPhotoBackground(design, "page") }}>
      {design.canvasHeight ? canvas("cover") : (
      <header className={`px-4 pt-8 ${design.headerAlign === "left" && !coverImages.length ? "text-left" : "text-center"} ${decoratedCover ? "rounded-b-[12%] pb-10" : ""}`}
        style={{ backgroundColor: design.coverColor, ...menuPhotoBackground(design, "cover") }}>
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
        if (block.kind !== "menu" && block.free
          && (block.free.zone === "footer" ? design.footerHeight : design.canvasHeight)) return null;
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
        return <Fragment key={block.id}>
          {block.kind === "menu" && design.footerBeforeMenu && canvas("footer")}
          {wrapBlock ? wrapBlock(block.id, content) : content}
        </Fragment>;
      })}
      {!design.footerBeforeMenu && canvas("footer")}
    </div>
  );
}
