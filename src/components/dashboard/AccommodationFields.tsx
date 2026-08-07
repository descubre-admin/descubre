import {
  Bath,
  BedDouble,
  Car,
  PawPrint,
  Users,
  Waves,
  Home,
} from "lucide-react";

import { AmenitySelector } from "@/components/accommodation/AmenitySelector";
import { AccommodationLocationPicker } from "@/components/maps/AccommodationLocationPicker";
import { FormSection } from "@/components/dashboard/FormSection";
import type { Amenity } from "@/types/amenity";

type AccommodationFieldsProps = {
  amenities: Amenity[];
  values?: {
    pricePerNight?: number | string | null;
    capacity?: number | null;
    bedrooms?: number | null;
    bathrooms?: number | null;
    minimumNights?: number | null;
    distanceToBeachMeters?: number | null;
    hasGarage?: boolean;
    allowsPets?: boolean;
    isAvailable?: boolean;
    amenityIds?: string[];
    latitude?: number | null;
    longitude?: number | null;
  };
};

export function AccommodationFields({
  amenities,
  values,
}: AccommodationFieldsProps) {
  return (
    <FormSection title="Datos del alojamiento" description="Capacidad, precio, comodidades y disponibilidad de la propiedad." icon={Home}>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pricePerNight"
            className="text-sm font-medium text-foreground/80"
          >
            Precio por noche
          </label>

          <div className="relative mt-2">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground">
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
              defaultValue={values?.pricePerNight ?? ""}
              className="w-full rounded-xl border border-border py-2.5 pl-8 pr-3 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
            />
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            Podés dejarlo vacío si el precio se consulta por WhatsApp.
          </p>
        </div>

        <div>
          <label
            htmlFor="minimumNights"
            className="text-sm font-medium text-foreground/80"
          >
            Estadía mínima
          </label>

          <div className="relative mt-2">
            <input
              id="minimumNights"
              name="minimumNights"
              type="number"
              min="1"
              step="1"
              required
              defaultValue={values?.minimumNights ?? 1}
              className="w-full rounded-xl border border-border py-2.5 pl-3 pr-20 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
            />

            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
              noches
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <div>
          <label
            htmlFor="capacity"
            className="flex items-center gap-2 text-sm font-medium text-foreground/80"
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
            defaultValue={values?.capacity ?? ""}
            className="mt-2 w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </div>

        <div>
          <label
            htmlFor="bedrooms"
            className="flex items-center gap-2 text-sm font-medium text-foreground/80"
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
            defaultValue={values?.bedrooms ?? ""}
            className="mt-2 w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </div>

        <div>
          <label
            htmlFor="bathrooms"
            className="flex items-center gap-2 text-sm font-medium text-foreground/80"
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
            defaultValue={values?.bathrooms ?? ""}
            className="mt-2 w-full rounded-xl border border-border px-3 py-2.5 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="distanceToBeachMeters"
          className="flex items-center gap-2 text-sm font-medium text-foreground/80"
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
            defaultValue={values?.distanceToBeachMeters ?? ""}
            className="w-full rounded-xl border border-border py-2.5 pl-3 pr-20 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />

          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
            metros
          </span>
        </div>
      </div>

      <div className="border-t pt-6">
        <AccommodationLocationPicker
          initialLatitude={values?.latitude ?? null}
          initialLongitude={values?.longitude ?? null}
        />
      </div>

      <div className="space-y-4 border-t pt-6">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Servicios y comodidades
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Seleccioná todo lo que ofrece el alojamiento.
          </p>
        </div>

        <AmenitySelector
          amenities={amenities}
          selectedIds={values?.amenityIds ?? []}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-background">
          <input
            name="hasGarage"
            type="checkbox"
            defaultChecked={values?.hasGarage ?? false}
            className="mt-1 size-4"
          />

          <span>
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Car className="size-4" />
              Cochera
            </span>

            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              El alojamiento posee cochera.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-background">
          <input
            name="allowsPets"
            type="checkbox"
            defaultChecked={values?.allowsPets ?? false}
            className="mt-1 size-4"
          />

          <span>
            <span className="flex items-center gap-2 text-sm font-medium text-foreground">
              <PawPrint className="size-4" />
              Acepta mascotas
            </span>

            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              Los huéspedes pueden llevar mascotas.
            </span>
          </span>
        </label>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition hover:bg-background">
          <input
            name="isAvailable"
            type="checkbox"
            defaultChecked={values?.isAvailable ?? true}
            className="mt-1 size-4"
          />

          <span>
            <span className="text-sm font-medium text-foreground">
              Disponible
            </span>

            <span className="mt-1 block text-xs leading-5 text-muted-foreground">
              Actualmente recibe consultas.
            </span>
          </span>
        </label>
      </div>
    </FormSection>
  );
}