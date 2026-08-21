"use client";

export type GoogleLatLngLiteral = {
  lat: number;
  lng: number;
};

export type GoogleLatLng = {
  lat: () => number;
  lng: () => number;
};

export type GoogleMapsMouseEvent = {
  latLng: GoogleLatLng | null;
};

export type GoogleMapsListener = {
  remove: () => void;
};

export type GoogleLatLngBoundsInstance = {
  extend: (position: GoogleLatLngLiteral) => GoogleLatLngBoundsInstance;
};

export type GoogleMapInstance = {
  setCenter: (center: GoogleLatLngLiteral) => void;
  setZoom: (zoom: number) => void;
  setOptions: (options: Record<string, unknown>) => void;
  fitBounds: (bounds: GoogleLatLngBoundsInstance, padding?: number) => void;
  addListener: (
    eventName: string,
    handler: (event: GoogleMapsMouseEvent) => void,
  ) => GoogleMapsListener;
};

export type GoogleAdvancedMarkerInstance = {
  map: GoogleMapInstance | null;
  position: GoogleLatLngLiteral | GoogleLatLng | null;
  addListener: (
    eventName: string,
    handler: (event: GoogleMapsMouseEvent) => void,
  ) => GoogleMapsListener;
  addEventListener: (
    eventName: string,
    handler: (event: Event) => void,
  ) => void;
  removeEventListener: (
    eventName: string,
    handler: (event: Event) => void,
  ) => void;
};

export type GoogleInfoWindowInstance = {
  open: (options: {
    map: GoogleMapInstance;
    anchor?: GoogleAdvancedMarkerInstance;
  }) => void;
  close: () => void;
};

type GoogleMapsCoreLibrary = {
  Map: new (
    element: HTMLElement,
    options: Record<string, unknown>,
  ) => GoogleMapInstance;
  InfoWindow: new (options?: Record<string, unknown>) => GoogleInfoWindowInstance;
  MapTypeId: {
    ROADMAP: string;
  };
};

type GoogleMapsMarkerLibrary = {
  AdvancedMarkerElement: new (
    options: Record<string, unknown>,
  ) => GoogleAdvancedMarkerInstance;
};

type GoogleMapsCoreUtilityLibrary = {
  LatLngBounds: new () => GoogleLatLngBoundsInstance;
};

type GoogleMapsRoot = {
  importLibrary: (library: string) => Promise<unknown>;
};

type GoogleNamespace = {
  maps: GoogleMapsRoot;
};

declare global {
  interface Window {
    google?: GoogleNamespace;
    descubreGoogleMapsBootstrapPromise?: Promise<void>;
  }
}

export const DESCUBRE_GOOGLE_MAP_ID = "DEMO_MAP_ID";

const GOOGLE_MAPS_SCRIPT_ID = "descubre-google-maps-script";

const DARK_MAP_STYLES = [
  { elementType: "geometry", stylers: [{ color: "#172230" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#172230" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#8fa3b8" }] },
  { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#d5e3ef" }] },
  { featureType: "poi", elementType: "labels.text.fill", stylers: [{ color: "#8fa3b8" }] },
  { featureType: "poi.park", elementType: "geometry", stylers: [{ color: "#1f352f" }] },
  { featureType: "poi.park", elementType: "labels.text.fill", stylers: [{ color: "#83a69a" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#26394c" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#1a2938" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#b1c1cf" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#34516a" }] },
  { featureType: "transit", elementType: "labels.text.fill", stylers: [{ color: "#8fa3b8" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0d2b45" }] },
  { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#78a9c7" }] },
];

export function getGoogleMapsApiKey(): string | null {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  return apiKey ? apiKey : null;
}

function bootstrapGoogleMaps(): Promise<void> {
  if (window.google?.maps?.importLibrary) return Promise.resolve();

  if (window.descubreGoogleMapsBootstrapPromise) {
    return window.descubreGoogleMapsBootstrapPromise;
  }

  window.descubreGoogleMapsBootstrapPromise = new Promise((resolve, reject) => {
    const apiKey = getGoogleMapsApiKey();
    if (!apiKey) {
      reject(new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY."));
      return;
    }

    const existingScript = document.getElementById(
      GOOGLE_MAPS_SCRIPT_ID,
    ) as HTMLScriptElement | null;

    const finish = () => {
      if (window.google?.maps?.importLibrary) resolve();
      else reject(new Error("Google Maps did not initialize."));
    };

    if (existingScript) {
      existingScript.addEventListener("load", finish, { once: true });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Could not load Google Maps.")),
        { once: true },
      );
      return;
    }

    const callbackName = "__descubreGoogleMapsReady";
    const callbackWindow = window as typeof window & Record<string, unknown>;
    callbackWindow[callbackName] = () => {
      delete callbackWindow[callbackName];
      finish();
    };

    const script = document.createElement("script");
    script.id = GOOGLE_MAPS_SCRIPT_ID;
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}` +
      `&v=weekly&loading=async&libraries=marker&language=es&region=AR&callback=${callbackName}`;
    script.async = true;
    script.addEventListener(
      "error",
      () => {
        delete callbackWindow[callbackName];
        reject(new Error("Could not load Google Maps."));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });

  return window.descubreGoogleMapsBootstrapPromise;
}

export async function loadGoogleMaps(): Promise<
  GoogleMapsCoreLibrary &
    GoogleMapsMarkerLibrary &
    GoogleMapsCoreUtilityLibrary
> {
  await bootstrapGoogleMaps();

  if (!window.google?.maps?.importLibrary) {
    throw new Error("Google Maps importLibrary is unavailable.");
  }

  const [mapsLibrary, markerLibrary, coreLibrary] = await Promise.all([
    window.google.maps.importLibrary("maps"),
    window.google.maps.importLibrary("marker"),
    window.google.maps.importLibrary("core"),
  ]);

  return {
    ...(mapsLibrary as GoogleMapsCoreLibrary),
    ...(markerLibrary as GoogleMapsMarkerLibrary),
    ...(coreLibrary as GoogleMapsCoreUtilityLibrary),
  };
}

export function syncGoogleMapWithTheme(map: GoogleMapInstance): () => void {
  if (typeof document === "undefined") return () => undefined;

  const update = () => {
    const isDark = document.documentElement.classList.contains("dark");
    map.setOptions({ styles: isDark ? DARK_MAP_STYLES : null });
  };

  update();

  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  return () => observer.disconnect();
}
