import { NextRequest, NextResponse } from "next/server";

import { getPublicEstablishmentsByIds } from "@/services/publicEstablishmentService";

const MAX_ESTABLISHMENT_IDS = 50;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  try {
    const idsParameter =
      request.nextUrl.searchParams.get("ids");

    if (!idsParameter) {
      return NextResponse.json({
        establishments: [],
      });
    }

    const establishmentIds = [
      ...new Set(
        idsParameter
          .split(",")
          .map((id) => id.trim())
          .filter((id) => UUID_PATTERN.test(id)),
      ),
    ].slice(0, MAX_ESTABLISHMENT_IDS);

    if (establishmentIds.length === 0) {
      return NextResponse.json({
        establishments: [],
      });
    }

    const establishments =
      await getPublicEstablishmentsByIds(
        establishmentIds,
      );

    return NextResponse.json({
      establishments,
    });
  } catch (error) {
    console.error(
      "Could not load favorite establishments:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "No se pudieron cargar los alojamientos favoritos.",
      },
      {
        status: 500,
      },
    );
  }
}