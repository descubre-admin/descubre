import { cookies } from "next/headers";

const prefix = "descubre_tr_";
const path = "/accommodations/request";
const maxSaved = 25;
const idPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const valuePattern = /^([0-9a-f]{64})\.([0-9]{13})$/;

function readEntries(values: { name: string; value: string }[]) {
  return values.flatMap(({ name, value }) => {
    if (!name.startsWith(prefix)) return [];
    const id = name.slice(prefix.length);
    const match = valuePattern.exec(value);
    if (!idPattern.test(id) || !match) return [];
    return [{ id, token: match[1], savedAt: Number(match[2]) }];
  }).sort((a, b) => b.savedAt - a.savedAt);
}

export async function getBrowserTravelerRequests() {
  return readEntries((await cookies()).getAll()).slice(0, maxSaved);
}

export async function rememberTravelerRequest(id: string, token: string) {
  const store = await cookies();
  const options = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path,
  };

  const previous = readEntries(store.getAll()).filter((entry) => entry.id !== id);
  for (const entry of previous.slice(maxSaved - 1)) {
    store.set(prefix + entry.id, "", { ...options, maxAge: 0 });
  }

  store.set(prefix + id, `${token}.${Date.now()}`, { ...options, maxAge: 60 * 60 * 24 * 365 });
}
