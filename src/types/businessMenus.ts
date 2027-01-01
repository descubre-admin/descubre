export type BusinessMenu = {
  /** La carta principal usa el mismo id que su negocio. */
  id: string;
  establishmentId: string;
  name: string;
  buttonLabel: string;
  isVisible: boolean;
  isMain: boolean;
  content: "file" | "items" | "empty";
};
