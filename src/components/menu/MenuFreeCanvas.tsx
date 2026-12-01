"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type Konva from "konva";
import { Group, Image, Layer, Line, Rect, Stage, Text, Transformer } from "react-konva";

import { menuFonts, type BusinessMenuDesign, type MenuBlock, type MenuCanvasZone, type MenuPosition } from "@/lib/businessMenuDesign";

type PositionedBlock = Exclude<MenuBlock, { kind: "menu" }> & { free: MenuPosition };
const clamp = (value: number, min = 0, max = 100) => Math.round(Math.min(max, Math.max(min, value)));

function CanvasBlock({ block, width, height, font, fontScale, disabled, selected, onSelect, onCommit }: {
  block: PositionedBlock;
  width: number;
  height: number;
  font: string;
  fontScale: number;
  disabled: boolean;
  selected: boolean;
  onSelect: () => void;
  onCommit: (id: string, position: MenuPosition) => void;
}) {
  const group = useRef<Konva.Group>(null);
  const transform = useRef<Konva.Transformer>(null);
  const textNode = useRef<Konva.Text>(null);
  const [image, setImage] = useState<{ url: string; data: HTMLImageElement } | null>(null);
  const [textHeight, setTextHeight] = useState(0);
  const [guides, setGuides] = useState({ x: false, y: false });
  const url = block.kind === "image" ? block.url : null;

  useEffect(() => {
    if (!url) return;
    const next = new window.Image();
    next.onload = () => setImage({ url, data: next });
    next.src = url;
    return () => { next.onload = null; };
  }, [url]);

  const currentImage = image?.url === url ? image.data : null;
  const position = block.free;
  const itemWidth = width * position.width / 100;
  const fontSize = Math.min(position.size, Math.max(12, position.size * width / fontScale));
  const itemHeight = block.kind === "text" ? textHeight || fontSize
    : currentImage ? itemWidth * currentImage.naturalHeight / currentImage.naturalWidth : itemWidth * 2 / 3;
  const x = (width - itemWidth) * position.x / 100;
  const y = height * position.y / 100;

  useLayoutEffect(() => {
    if (textNode.current) {
      const next = textNode.current.height();
      setTextHeight((current) => current === next ? current : next);
    }
  }, [block, font, fontSize, itemWidth]);

  useLayoutEffect(() => {
    if (selected && group.current && transform.current) {
      transform.current.nodes([group.current]);
      transform.current.forceUpdate();
    }
  }, [selected, itemHeight, itemWidth]);

  function commit(node: Konva.Group, resized: boolean) {
    const scale = resized ? node.scaleX() : 1;
    const nextWidth = clamp(position.width * scale, 10, 100);
    const travel = width * (1 - nextWidth / 100);
    const nextPosition = {
      ...position,
      width: nextWidth,
      x: travel <= 0 ? 50 : clamp(node.x() * 100 / travel),
      y: clamp(node.y() * 100 / height),
      size: resized && block.kind === "text" ? clamp(position.size * scale, 12, 120) : position.size,
    };
    const changed = nextPosition.width !== position.width || nextPosition.size !== position.size
      || nextPosition.x !== position.x || nextPosition.y !== position.y;
    node.scale({ x: 1, y: 1 });
    node.position({
      x: width * (1 - nextPosition.width / 100) * nextPosition.x / 100,
      y: height * nextPosition.y / 100,
    });
    setGuides({ x: false, y: false });
    if (changed) onCommit(block.id, nextPosition);
  }

  return (
    <>
      <Group ref={group} x={x} y={y} offsetY={itemHeight / 2}
        draggable={!disabled} onPointerDown={onSelect} onDragStart={onSelect}
        onDragMove={(event) => {
          const node = event.target;
          const travel = width - itemWidth;
          const snapX = travel > 0 && Math.abs(node.x() - travel / 2) <= 7;
          const snapY = Math.abs(node.y() - height / 2) <= 7;
          node.x(snapX ? travel / 2 : Math.max(0, Math.min(travel, node.x())));
          node.y(snapY ? height / 2 : Math.max(0, Math.min(height, node.y())));
          setGuides({ x: snapX, y: snapY });
        }}
        onDragEnd={() => { if (group.current) commit(group.current, false); }}
        onTransformEnd={() => { if (group.current) commit(group.current, true); }}>
        {block.kind === "text"
          ? <Text ref={textNode} text={block.text || " "} width={itemWidth} align="center" fontFamily={font}
              fontStyle="bold" fontSize={fontSize} lineHeight={1.25} fill={position.color} wrap="word" />
          : currentImage
            ? <Image image={currentImage} width={itemWidth} height={itemHeight} />
            : <Rect width={itemWidth} height={itemHeight} fill="#909090" />}
      </Group>
      {selected && !disabled && (
        <Transformer ref={transform} rotateEnabled={false} keepRatio flipEnabled={false} ignoreStroke
          enabledAnchors={["top-left", "top-right", "bottom-left", "bottom-right"]}
          borderStroke="#6366f1" anchorStroke="#6366f1" anchorFill="#ffffff" anchorSize={14} padding={2}
          boundBoxFunc={(oldBox, nextBox) => nextBox.width < width / 10 || nextBox.width > width ? oldBox : nextBox} />
      )}
      {guides.x && <Line points={[width / 2, 0, width / 2, height]} stroke="#d946ef" listening={false} />}
      {guides.y && <Line points={[0, height / 2, width, height / 2]} stroke="#d946ef" listening={false} />}
    </>
  );
}

export function MenuFreeCanvas({ design, zone, disabled, onCommit }: {
  design: BusinessMenuDesign;
  zone: MenuCanvasZone;
  disabled: boolean;
  onCommit: (id: string, position: MenuPosition) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const ratio = (zone === "footer" ? design.footerHeight : design.canvasHeight) ?? 65;
  const height = width * ratio / 100;

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className={`relative w-full overflow-hidden ${design.skin === "crustaceo" ? zone === "footer" ? "rounded-t-[12%]" : "rounded-b-[12%]" : ""}`} aria-label={zone === "footer" ? "Lienzo del pie" : "Lienzo de la portada"}
      style={{ aspectRatio: `100 / ${ratio}`, backgroundColor: zone === "footer" ? design.footerColor : design.coverColor }}>
      {width > 0 && (
        <Stage width={width} height={height}
          onPointerDown={(event) => { if (event.target === event.target.getStage()) setSelected(null); }}>
          <Layer>
            {design.blocks.map((block) => block.kind !== "menu" && block.free && (block.free.zone ?? "cover") === zone && (
              <CanvasBlock key={block.id} block={{ ...block, free: block.free }} width={width} height={height}
                font={design.skin === "crustaceo" && ["heading", "good-meal"].includes(block.id) ? "Impact, Arial Black, sans-serif" : menuFonts[design.font]}
                fontScale={design.skin === "crustaceo" ? 600 : 800} disabled={disabled} selected={selected === block.id}
                onSelect={() => { if (!disabled) setSelected(block.id); }} onCommit={onCommit} />
            ))}
          </Layer>
        </Stage>
      )}
    </div>
  );
}
