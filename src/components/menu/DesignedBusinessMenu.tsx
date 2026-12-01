import { Fragment, type ReactNode } from "react";
import Image from "next/image";

import { menuFonts, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { PublicBusinessMenu } from "./PublicBusinessMenu";

export function DesignedBusinessMenu({ businessName, items, design, wrapBlock }: {
  businessName: string;
  items: BusinessMenuItem[];
  design: BusinessMenuDesign;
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

  return (
    <div className="@container" style={{ backgroundColor: design.background, backgroundImage: design.rays ? "repeating-conic-gradient(from -18deg at 50% 0%, transparent 0deg 12deg, #ffffff20 12deg 23deg)" : undefined, color: design.foreground, fontFamily: menuFonts[design.font], fontSize: design.textSize }}>
      <header className={`px-4 pt-8 text-center ${decoratedCover ? "rounded-b-[12%] pb-10" : ""}`}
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
      {design.blocks.map((block) => {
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
