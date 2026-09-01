"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

type QrTarget = {
  id: string;
  label: string;
  description: string;
  path: string;
  kind: "portfolio" | "business" | "offer" | "menu";
};

type PosterFormat = "a4" | "a5" | "square";

const subscribeToOrigin = () => () => {};
const getClientOrigin = () => window.location.origin;
const getServerOrigin = () => "";

function defaultHeadline(kind: QrTarget["kind"]) {
  if (kind === "portfolio") return "Conocé nuestros alquileres";
  if (kind === "offer") return "Mirá nuestras ofertas";
  if (kind === "menu") return "Escaneá nuestro menú";
  return "Mirá nuestro catálogo";
}

export function DashboardQrGenerator({ targets }: { targets: QrTarget[] }) {
  const [selectedId, setSelectedId] = useState(targets[0]?.id ?? "");
  const [format, setFormat] = useState<PosterFormat>("a4");
  const [headline, setHeadline] = useState("");
  const origin = useSyncExternalStore(subscribeToOrigin, getClientOrigin, getServerOrigin);
  const selected = targets.find((target) => target.id === selectedId) ?? targets[0] ?? null;

  const targetUrl = useMemo(() => {
    if (!selected || !origin) return "";
    return new URL(selected.path, origin).toString();
  }, [selected, origin]);

  const qrUrl = useMemo(() => {
    if (!targetUrl) return "";
    const params = new URLSearchParams({
      text: targetUrl,
      size: "900",
      margin: "2",
      format: "png",
      dark: "0D2B45",
      light: "ffffff",
      ecLevel: "M",
    });
    return `https://quickchart.io/qr?${params.toString()}`;
  }, [targetUrl]);

  const posterHeadline = headline.trim() || (selected ? defaultHeadline(selected.kind) : "");

  async function downloadQr() {
    if (!qrUrl || !selected) return;
    try {
      const response = await fetch(qrUrl);
      if (!response.ok) throw new Error("download_failed");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `descubre-qr-${selected.kind}-${selected.id}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(qrUrl, "_blank", "noopener,noreferrer");
    }
  }

  function printPoster() {
    window.print();
  }

  if (!selected) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-white p-8 text-center text-sm text-muted-foreground">
        Todavía no tenés un destino público disponible para generar un QR.
      </div>
    );
  }

  const posterSize =
    format === "a4"
      ? "aspect-[210/297] max-w-[430px]"
      : format === "a5"
        ? "aspect-[148/210] max-w-[360px]"
        : "aspect-square max-w-[430px]";

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #descubre-qr-poster, #descubre-qr-poster * { visibility: visible !important; }
          #descubre-qr-poster {
            position: fixed !important;
            inset: 0 !important;
            margin: 0 auto !important;
            width: 100% !important;
            max-width: none !important;
            height: 100vh !important;
            box-shadow: none !important;
            border: 0 !important;
            border-radius: 0 !important;
          }
          @page { margin: 0; size: auto; }
        }
      `}</style>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_480px] xl:items-start">
        <section className="space-y-5">
          <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-black text-foreground">1. Elegí qué querés compartir</h2>
            <div className="mt-4 grid gap-3">
              {targets.map((target) => {
                const active = target.id === selected.id;
                return (
                  <button
                    key={target.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(target.id);
                      setHeadline("");
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-primary bg-secondary/45 ring-2 ring-primary/10"
                        : "border-border bg-white hover:border-primary/30"
                    }`}
                  >
                    <p className="font-bold text-foreground">{target.label}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{target.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-lg font-black text-foreground">2. Prepará el cartel</h2>
            <label className="mt-4 block text-sm font-semibold text-foreground">Texto principal</label>
            <input
              value={headline}
              onChange={(event) => setHeadline(event.target.value)}
              placeholder={defaultHeadline(selected.kind)}
              maxLength={80}
              className="mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none focus:border-primary"
            />

            <p className="mt-5 text-sm font-semibold text-foreground">Formato</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {([
                ["a4", "A4"],
                ["a5", "A5"],
                ["square", "Cuadrado"],
              ] as const).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormat(value)}
                  className={`rounded-xl border px-3 py-3 text-sm font-bold ${
                    format === value ? "border-primary bg-secondary text-primary" : "border-border text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={printPoster} className="min-h-11 rounded-xl bg-primary px-4 text-sm font-bold text-white">
                Imprimir / guardar PDF
              </button>
              <button type="button" onClick={downloadQr} className="min-h-11 rounded-xl border border-border px-4 text-sm font-bold text-foreground">
                Descargar solo QR
              </button>
            </div>
          </div>
        </section>

        <aside className="xl:sticky xl:top-24">
          <p className="mb-3 text-center text-xs font-black uppercase tracking-[0.16em] text-primary">Vista previa</p>
          <div
            id="descubre-qr-poster"
            className={`mx-auto flex w-full flex-col items-center justify-between overflow-hidden rounded-[2rem] border border-border bg-white p-7 text-center shadow-xl ${posterSize}`}
          >
            <div className="w-full">
              <p className="text-sm font-black uppercase tracking-[0.2em] text-primary">Descubre</p>
              <p className="mt-2 text-sm font-semibold text-muted-foreground">{selected.label}</p>
            </div>

            <div className="my-5">
              <h2 className="mx-auto max-w-sm text-3xl font-black leading-tight tracking-tight text-[#0D2B45] sm:text-4xl">
                {posterHeadline}
              </h2>
              <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-muted-foreground">
                Escaneá el código con tu celular para verlo en Descubre.
              </p>
            </div>

            <div className="flex w-[58%] max-w-[270px] items-center justify-center rounded-2xl border border-border bg-white p-3 shadow-sm">
              {qrUrl ? <object data={qrUrl} type="image/png" aria-label={`Código QR para ${selected.label}`} className="aspect-square w-full" /> : null}
            </div>

            <div className="mt-5 w-full">
              <p className="text-xs font-semibold text-muted-foreground">Escaneá · Mirá · Descubrí</p>
              <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-primary/70">Creado con Descubre</p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
