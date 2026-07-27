export function getFormString(
  formData: FormData,
  fieldName: string,
): string {
  return String(formData.get(fieldName) ?? "").trim();
}

export function getOptionalFormNumber(
  formData: FormData,
  fieldName: string,
): number | null {
  const value = getFormString(formData, fieldName);

  if (!value) {
    return null;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue)
    ? parsedValue
    : null;
}

export function getFormStringArray(
  formData: FormData,
  fieldName: string,
): string[] {
  return formData
    .getAll(fieldName)
    .map((value) => String(value).trim())
    .filter(Boolean);
}

export function getFormCheckbox(
  formData: FormData,
  fieldName: string,
): boolean {
  return formData.get(fieldName) === "on";
}