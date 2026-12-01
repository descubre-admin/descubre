import Image from "next/image";

import { menuFonts, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";

import { PublicBusinessMenu } from "./PublicBusinessMenu";

export function DesignedBusinessMenu({ businessName, items, design }: {
  businessName: string;
  items: BusinessMenuItem[];
  design: BusinessMenuDesign;
}) {
  return (
    <div className="@container" style={{ backgroundColor: design.background, color: design.foreground, fontFamily: menuFonts[design.font], fontSize: design.textSize }}>
      <header className="mx-auto max-w-4xl px-4 pt-8 text-center">
        <h1 className="text-[2em] font-black leading-tight">{design.title || businessName}</h1>
        {design.subtitle && <p className="mt-2 whitespace-pre-line">{design.subtitle}</p>}
      </header>
      {design.blocks.map((block) => {
        if (block.kind === "menu") return <PublicBusinessMenu key={block.id} businessName={businessName} items={items} design={design} />;
        if (block.kind === "text") return <p key={block.id} className="mx-auto max-w-4xl whitespace-pre-line px-4 py-3 text-center">{block.text}</p>;
        return (
          <div key={block.id} className="mx-auto max-w-4xl px-4 py-3">
            <Image src={block.url} alt={block.alt} width={1200} height={800} unoptimized
              className="mx-auto block rounded-2xl"
              style={{
                width: `${block.width}%`,
                height: block.height ? `min(55cqw, ${block.height}px)` : "auto",
                objectFit: block.height ? "cover" : "contain",
                objectPosition: `50% ${block.position}%`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
