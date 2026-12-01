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
  return (
    <div className="@container" style={{ backgroundColor: design.background, color: design.foreground, fontFamily: menuFonts[design.font], fontSize: design.textSize }}>
      <header className="mx-auto max-w-4xl px-4 pt-8 text-center">
        <h1 className="text-[2em] font-black leading-tight">{design.title || businessName}</h1>
        {design.subtitle && <p className="mt-2 whitespace-pre-line">{design.subtitle}</p>}
      </header>
      {design.blocks.map((block) => {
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
