import Image from "next/image";
import Link from "next/link";

import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";
import {
  BedDouble,
  Car,
  MapPin,
  PawPrint,
  Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";

import type { Accommodation } from "@/types/accommodation";

import { formatCurrency } from "@/utils/formatCurrency";
import { cn } from "@/lib/utils";

type AccommodationCardProps = {
  accommodation: Accommodation;
};

export function AccommodationCard({
  accommodation,
}: AccommodationCardProps) {
  return (
    <Card className="overflow-hidden py-0">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={accommodation.image}
          alt={accommodation.name}
          fill
          className="object-cover transition-transform duration-300 hover:scale-105"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />

        <div className="absolute left-3 top-3">
          <Badge
            variant={
              accommodation.isAvailable
                ? "default"
                : "secondary"
            }
          >
            {accommodation.isAvailable
              ? "Disponible"
              : "No disponible"}
          </Badge>
        </div>
      </div>

      <CardContent className="space-y-4 p-5">
        <div>
          <h2 className="text-xl font-semibold text-foreground">
            {accommodation.name}
          </h2>

          <div className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            A {accommodation.distanceToBeach} metros de la playa
          </div>
        </div>

        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
          {accommodation.description}
        </p>

        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="size-4" />
            {accommodation.capacity} personas
          </span>

          <span className="flex items-center gap-1">
            <BedDouble className="size-4" />
            {accommodation.bedrooms} dormitorios
          </span>

          {accommodation.hasGarage && (
            <span className="flex items-center gap-1">
              <Car className="size-4" />
              Cochera
            </span>
          )}

          {accommodation.allowsPets && (
            <span className="flex items-center gap-1">
              <PawPrint className="size-4" />
              Mascotas
            </span>
          )}
        </div>

        <div>
          <p className="text-2xl font-bold text-foreground">
            {formatCurrency(accommodation.pricePerNight)}
          </p>

          <p className="text-sm text-muted-foreground">
            por noche
          </p>
        </div>
      </CardContent>

      <CardFooter className="p-5 pt-0">
        <Link
          href={getPublicEstablishmentPath("reta", accommodation.slug)}
          className={cn(
            buttonVariants(),
            "w-full",
          )}
        >
          Ver alojamiento
        </Link>
      </CardFooter>
    </Card>
  );
}