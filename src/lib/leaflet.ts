"use client";

export type LeafletLatLng = {
  lat: number;
  lng: number;
};

export type LeafletClickEvent = {
  latlng: LeafletLatLng;
};

export type LeafletMapInstance = {
  on: (
    event: "click",
    handler: (event: LeafletClickEvent) => void,
  ) => void;
  off: () => void;
  remove: () => void;
  setView: (
    center: [number, number],
    zoom: number,
  ) => LeafletMapInstance;
  fitBounds: (
    bounds: Array<[number, number]>,
    options?: { padding?: [number, number] },
  ) => void;
};


export type LeafletTileLayerInstance = {
  addTo: (map: LeafletMapInstance) => LeafletTileLayerInstance;
  setUrl: (url: string) => LeafletTileLayerInstance;
  remove: () => void;
};

export type LeafletPopupOptions = {
  className?: string;
  maxWidth?: number;
  minWidth?: number;
  offset?: [number, number];
};

export type LeafletMarkerInstance = {
  addTo: (map: LeafletMapInstance) => LeafletMarkerInstance;
  bindPopup: (
    content: string | HTMLElement,
    options?: LeafletPopupOptions,
  ) => LeafletMarkerInstance;
  openPopup: () => LeafletMarkerInstance;
  setLatLng: (latLng: [number, number]) => LeafletMarkerInstance;
  remove: () => void;
};

export type LeafletNamespace = {
  map: (
    element: HTMLElement,
    options?: { scrollWheelZoom?: boolean },
  ) => LeafletMapInstance;
  tileLayer: (
    url: string,
    options: {
      attribution: string;
      maxZoom: number;
    },
  ) => LeafletTileLayerInstance;
  marker: (
    latLng: [number, number],
    options?: { icon?: unknown; draggable?: boolean },
  ) => LeafletMarkerInstance & {
    on: (
      event: "dragend",
      handler: (event: { target: { getLatLng: () => LeafletLatLng } }) => void,
    ) => void;
  };
  divIcon: (options: {
    className: string;
    html: string;
    iconSize: [number, number];
    iconAnchor: [number, number];
    popupAnchor?: [number, number];
  }) => unknown;
};

declare global {
  interface Window {
    L?: LeafletNamespace;
    descubreLeafletPromise?: Promise<LeafletNamespace>;
  }
}

const LEAFLET_CSS_ID = "descubre-leaflet-css";
const LEAFLET_SCRIPT_ID = "descubre-leaflet-script";

export function loadLeaflet(): Promise<LeafletNamespace> {
  if (window.L) {
    return Promise.resolve(window.L);
  }

  if (window.descubreLeafletPromise) {
    return window.descubreLeafletPromise;
  }

  window.descubreLeafletPromise = new Promise((resolve, reject) => {
    if (!document.getElementById(LEAFLET_CSS_ID)) {
      const link = document.createElement("link");
      link.id = LEAFLET_CSS_ID;
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById(
      LEAFLET_SCRIPT_ID,
    ) as HTMLScriptElement | null;

    const resolveLeaflet = () => {
      if (window.L) {
        resolve(window.L);
        return;
      }

      reject(new Error("Leaflet did not initialize."));
    };

    if (existingScript) {
      existingScript.addEventListener("load", resolveLeaflet, {
        once: true,
      });
      existingScript.addEventListener(
        "error",
        () => reject(new Error("Could not load Leaflet.")),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.id = LEAFLET_SCRIPT_ID;
    script.src =
      "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.addEventListener("load", resolveLeaflet, { once: true });
    script.addEventListener(
      "error",
      () => reject(new Error("Could not load Leaflet.")),
      { once: true },
    );
    document.body.appendChild(script);
  });

  return window.descubreLeafletPromise;
}

export function createAccommodationMarkerIcon(
  leaflet: LeafletNamespace,
  label?: string,
): unknown {
  const content = label
    ? `<span class="descubre-map-price">${escapeHtml(label)}</span>`
    : '<span class="descubre-map-pin" aria-hidden="true"></span>';

  return leaflet.divIcon({
    className: "descubre-map-marker",
    html: content,
    iconSize: label ? [92, 38] : [34, 42],
    iconAnchor: label ? [46, 19] : [17, 40],
    popupAnchor: [0, -18],
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>'"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "'": "&#39;",
      '"': "&quot;",
    };

    return entities[character] ?? character;
  });
}
