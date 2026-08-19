export type BusinessWhatsappSettings = {
  establishmentId: string;
  option1Label: string;
  option1Message: string;
  option2Label: string;
  option2Message: string;
  option3Label: string;
  option3Message: string;
};

export const DEFAULT_BUSINESS_WHATSAPP_SETTINGS: Omit<
  BusinessWhatsappSettings,
  "establishmentId"
> = {
  option1Label: "Quiero pedirlo",
  option1Message:
    'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta y quisiera pedirlo. ¿Está disponible?',
  option2Label: "Quiero consultar",
  option2Message:
    'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta y quería hacer una consulta sobre este producto o servicio.',
  option3Label: "Envío o retiro",
  option3Message:
    'Hola 👋 Vi "{producto}" de {negocio} en Descubre Reta. Quisiera saber si hacen envío o si puedo retirar por el local.',
};
