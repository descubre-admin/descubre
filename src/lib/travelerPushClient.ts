import { saveTravelerPush } from "@/actions/travelerFollowupActions";

export const travelerPushPublicKey = process.env.NEXT_PUBLIC_TRAVELER_PUSH_PUBLIC_KEY;

export function supportsTravelerPush() {
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

export async function getTravelerPushSubscription() {
  const registration = await navigator.serviceWorker.getRegistration();
  return registration?.pushManager.getSubscription();
}

export async function activateTravelerPush() {
  if (!travelerPushPublicKey || !supportsTravelerPush()) return "unsupported";

  // Llamar directamente desde el botón conserva el gesto requerido en iOS.
  if (await Notification.requestPermission() !== "granted") return "denied";

  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const device = await registration.pushManager.getSubscription()
    ?? await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: travelerPushPublicKey });
  const keys = device.toJSON().keys;

  if (!keys?.p256dh || !keys.auth || !await saveTravelerPush(device.endpoint, keys.p256dh, keys.auth)) {
    throw new Error("Could not save traveler push subscription");
  }
  return "active";
}
