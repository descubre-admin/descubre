import { MessageCircle } from "lucide-react";

import { saveBusinessWhatsappSettingsAction } from "@/actions/businessWhatsappSettingsActions";
import type { BusinessWhatsappSettings } from "@/types/businessWhatsappSettings";

const inputClass =
  "mt-2 w-full rounded-xl border border-border bg-white px-3.5 py-3 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15";

export function CatalogWhatsappSettings({
  establishmentId,
  settings,
}: {
  establishmentId: string;
  settings: BusinessWhatsappSettings;
}) {
  const options = [
    {
      n: 1,
      label: settings.option1Label,
      message: settings.option1Message,
    },
    {
      n: 2,
      label: settings.option2Label,
      message: settings.option2Message,
    },
    {
      n: 3,
      label: settings.option3Label,
      message: settings.option3Message,
    },
  ];

  return (
    <details className="mt-6 rounded-2xl border border-border/70 bg-white shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <MessageCircle className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">
              Configuración de WhatsApp
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Mensajes que se muestran al consultar un producto.
            </p>
          </div>
        </div>

        <span className="text-xs font-bold text-primary">
          Configurar
        </span>
      </summary>

      <form
        action={saveBusinessWhatsappSettingsAction}
        className="border-t border-border/60 p-4 sm:p-5"
      >
        <input
          type="hidden"
          name="establishmentId"
          value={establishmentId}
        />

        <div className="grid gap-5 lg:grid-cols-3">
          {options.map((option) => (
            <div
              key={option.n}
              className="rounded-2xl border border-border bg-background/45 p-4"
            >
              <p className="text-sm font-black text-primary">
                Opción {option.n}
              </p>

              <label
                htmlFor={`option${option.n}Label`}
                className="mt-4 block text-sm font-semibold text-foreground"
              >
                Texto del botón
              </label>
              <input
                id={`option${option.n}Label`}
                name={`option${option.n}Label`}
                required
                maxLength={50}
                defaultValue={option.label}
                className={inputClass}
              />

              <label
                htmlFor={`option${option.n}Message`}
                className="mt-4 block text-sm font-semibold text-foreground"
              >
                Mensaje de WhatsApp
              </label>
              <textarea
                id={`option${option.n}Message`}
                name={`option${option.n}Message`}
                required
                maxLength={500}
                rows={5}
                defaultValue={option.message}
                className={`${inputClass} resize-y`}
              />
            </div>
          ))}
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">
            Ejemplo: “Hola, vi {"{producto}"} de {"{negocio}"} en
            Descubre Reta y quisiera pedirlo.”
          </p>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-white shadow-sm transition hover:bg-primary/90"
          >
            Guardar mensajes
          </button>
        </div>
      </form>
    </details>
  );
}
