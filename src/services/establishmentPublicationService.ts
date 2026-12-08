import {
  EstablishmentPublicationStatus,
  setEstablishmentPublicationStatus,
} from "@/repositories/establishmentRepository";

export class EstablishmentPublicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name =
      "EstablishmentPublicationError";
  }
}

export async function setEstablishmentPublicationStatusService(
  establishmentId: string,
  status: EstablishmentPublicationStatus,
): Promise<void> {
  try {
    await setEstablishmentPublicationStatus(
      establishmentId,
      status,
    );
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "Could not update establishment publication status: Authentication required":
          throw new EstablishmentPublicationError(
            "Debés iniciar sesión nuevamente.",
          );

        case "Could not update establishment publication status: ACCOUNT_NOT_ACTIVE":
          throw new EstablishmentPublicationError(
            "Tu cuenta debe estar aprobada antes de publicar.",
          );

        case "Could not update establishment publication status: ESTABLISHMENT_CITY_NOT_PUBLIC":
          throw new EstablishmentPublicationError(
            "La localidad todavía está en borrador. Vas a poder publicar cuando esté activa en Descubre.",
          );

        case "Could not update establishment publication status: Establishment name is required":
          throw new EstablishmentPublicationError(
            "El establecimiento debe tener un nombre.",
          );

        case "Could not update establishment publication status: Accommodation information is incomplete":
          throw new EstablishmentPublicationError(
            "Completá toda la información del alojamiento antes de publicarlo.",
          );

        case "Could not update establishment publication status: At least one image is required":
          throw new EstablishmentPublicationError(
            "Debés cargar al menos una imagen.",
          );

        case "Could not update establishment publication status: A cover image is required":
          throw new EstablishmentPublicationError(
            "Debés seleccionar una foto de portada.",
          );

        default:
          break;
      }
    }

    throw new EstablishmentPublicationError(
      "No pudimos actualizar el estado del establecimiento.",
    );
  }
}
