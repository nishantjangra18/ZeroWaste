"use client";
import { useEffect, useRef } from "react";
import { ListingData } from "./ListingCard";

interface Props {
  listings: ListingData[];
  height?: string;
  center?: [number, number];
  zoom?: number;
}

const STATUS_COLORS: Record<string, string> = {
  active: "#00ED64",
  claimed: "#F59E0B",
  completed: "#5B7FA6",
  expired: "#89979B",
  cancelled: "#EF4444",
};

const FOOD_ICONS: Record<string, string> = {
  cooked: "🍛", raw: "🥩", packaged: "📦", bakery: "🥐",
  beverages: "🥤", produce: "🥦", mixed: "🍱",
};

export default function MapView({ listings, height = "400px", center = [28.6139, 77.2090], zoom = 12 }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !mapRef.current || mapInstanceRef.current) return;

    const initMap = async () => {
      const L = (await import("leaflet")).default;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current!, { zoomControl: true, scrollWheelZoom: true });
      mapInstanceRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);

      map.setView(center, zoom);

      listings.forEach((listing) => {
        const color = STATUS_COLORS[listing.status] || "#00ED64";
        const icon = L.divIcon({
          html: `<div style="
            width:36px;height:36px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);
            background:${color};border:3px solid #001E2B;
            box-shadow:0 2px 10px rgba(0,0,0,0.5);
            display:flex;align-items:center;justify-content:center;
          "><span style="transform:rotate(45deg);font-size:14px;">${FOOD_ICONS[listing.foodType] || "🍽️"}</span></div>`,
          className: "",
          iconSize: [36, 36],
          iconAnchor: [18, 36],
          popupAnchor: [0, -42],
        });

        L.marker([listing.location.lat, listing.location.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:180px;background:#112733;border-radius:8px;padding:0;">
              <div style="font-weight:700;font-size:13px;color:#fff;margin-bottom:4px;">${listing.title}</div>
              <div style="font-size:11px;color:#89979B;margin-bottom:6px;">${listing.donorName}</div>
              <span style="background:${color}20;color:${color};padding:2px 8px;border-radius:99px;font-size:10px;font-weight:700;">${listing.status}</span>
              <div style="margin-top:6px;font-size:10px;color:#89979B;">${listing.quantity}</div>
            </div>
          `);
      });
    };

    initMap();
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return <div ref={mapRef} style={{ height }} className="rounded-xl overflow-hidden border border-mongo-border w-full" />;
}
