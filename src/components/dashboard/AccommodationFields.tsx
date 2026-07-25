import {
  Bath,
  BedDouble,
  Car,
  PawPrint,
  Users,
  Waves,
} from "lucide-react";

export function AccommodationFields() {
  return (
    <fieldset className="space-y-6 border-t pt-8">
      <div>
        <legend className="text-xl font-semibold text-slate-950">
          Datos del alojamiento
        </legend>

        <p className="mt-2 text-sm text-slate-600">
          Esta información aparecerá en la publicación del alojamiento.
        </p>
      </div>

      <div>
        <label
          htmlFor="pricePerNight"
          className="text-sm font-medium text-slate-700"
        >
          Precio por noche
        </label>

        <div className="relative mt-2">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-slate-500">
            $
          </span>

          <input
            id="pricePerNight"
            name="pricePerNight"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder="85000"
            className="w-full rounded-lg border py-2.5 pl-8 pr-3 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          Podés dejarlo vacío si el precio se consulta por WhatsApp.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label
            htmlFor="capacity"
            className="flex items-center gap-2 text-sm font-medium text-slate-700"
          >
            <Users className="size-4" />
            Capacidad
          </label>

          <input
            id="capacity"
            name="capacity"
            type="number"
            min="1"
            step="1"
            required
            placeholder="6"
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="bedrooms"
            className="flex items-center gap-2 text-sm font-medium text-slate-700"
          >
            <BedDouble className="size-4" />
            Dormitorios
          </label>

          <input
            id="bedrooms"
            name="bedrooms"
            type="number"
            min="0"
            step="1"
            required
            placeholder="2"
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <div>
          <label
            htmlFor="bathrooms"
            className="flex items-center gap-2 text-sm font-medium text-slate-700"
          >
            <Bath className="size-4" />
            Baños
          </label>

          <input
            id="bathrooms"
            name="bathrooms"
            type="number"
            min="0"
            step="1"
            required
            placeholder="1"
            className="mt-2 w-full rounded-lg border px-3 py-2.5 outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="distanceToBeachMeters"
          className="flex items-center gap-2 text-sm font-medium text-slate-700"
        >
          <Waves className="size-4" />
          Distancia a la playa
        </label>

        <div className="relative mt-2">
          <input
            id="distanceToBeachMeters"
            name="distanceToBeachMeters"
            type="number"
            min="0"
            step="1"
            placeholder="300"
            className="w-full rounded-lg border py-2.5 pl-3 pr-20 outline-none focus:ring-2 focus:ring-sky-600"
          />

          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-500">
            metros
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-slate-50">
          <input
            name="hasGarage"
            type="checkbox"
            className="mt-1 size-4"
          />

          <span>
            <span className="flex items-center gap-2 text-sm font-medium text-slate-950">
              <Car className="size-4" />
              Cochera
            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">
              El alojamiento posee cochera.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-slate-50">
          <input
            name="allowsPets"
            type="checkbox"
            className="mt-1 size-4"
          />

          <span>
            <span className="flex items-center gap-2 text-sm font-medium text-slate-950">
              <PawPrint className="size-4" />
              Acepta mascotas
            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Los huéspedes pueden llevar mascotas.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-slate-50">
          <input
            name="isAvailable"
            type="checkbox"
            defaultChecked
            className="mt-1 size-4"
          />

          <span>
            <span className="text-sm font-medium text-slate-950">
              Disponible
            </span>

            <span className="mt-1 block text-xs leading-5 text-slate-500">
              Actualmente recibe consultas.
            </span>
          </span>
        </label>
      </div>
    </fieldset>
  );
}