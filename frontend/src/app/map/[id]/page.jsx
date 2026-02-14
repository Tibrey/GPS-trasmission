"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getMovementHistory, getInventoryById } from "../../lib/api";
import { useAuth } from "../../context/AuthContext";
import "leaflet/dist/leaflet.css";

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), { ssr: false });
const Polyline = dynamic(() => import("react-leaflet").then((m) => m.Polyline), { ssr: false });

function MapContent({ movements }) {
  const L = typeof window !== "undefined" ? require("leaflet") : null;
  if (!L) return null;
  const path = movements.map((m) => [m.latitude, m.longitude]);
  const hasPath = path.length >= 2;
  return (
    <>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {movements.map((m) => (
        <Marker
          key={m.id}
          position={[m.latitude, m.longitude]}
          icon={L.icon({
            iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
            iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
            shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
            iconSize: [25, 41],
            iconAnchor: [12, 41],
          })}
        >
          <Popup>
            <strong>{m.location_label || "Point"}</strong>
            <br />
            {new Date(m.timestamp).toLocaleString()}
          </Popup>
        </Marker>
      ))}
      {hasPath && <Polyline positions={path} color="#2563eb" weight={4} opacity={0.8} />}
    </>
  );
}

export default function MapPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const id = params?.id;
  const [inventory, setInventory] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }
    if (!id) return;
    const load = async () => {
      try {
        const [inv, mov] = await Promise.all([getInventoryById(id), getMovementHistory(id)]);
        setInventory(inv);
        setMovements(mov);
      } catch (e) {
        if (e.response?.status === 401) router.replace("/");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, id]);

  const center = movements.length ? [movements[0].latitude, movements[0].longitude] : [27.7172, 85.324];
  const L = typeof window !== "undefined" ? require("leaflet") : null;

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-slate-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg font-medium">
              ← Back to Dashboard
            </Link>
            <h2 className="text-xl font-bold text-slate-900">
              GPS: {inventory?.material_name || "Inventory"} movement history
            </h2>
          </div>
        </div>

        {loading ? (
          <div className="h-[500px] rounded-2xl bg-slate-200 animate-pulse flex items-center justify-center">
            Loading map...
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-lg bg-white">
            {typeof window !== "undefined" && L && (
              <MapContainer center={center} zoom={13} style={{ height: "500px", width: "100%" }} scrollWheelZoom>
                <MapContent movements={movements} />
              </MapContainer>
            )}
          </div>
        )}

        {movements.length > 0 && (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <h3 className="p-4 border-b border-slate-200 font-semibold text-slate-900">Movement history</h3>
            <ul className="divide-y divide-slate-100">
              {movements.map((m) => (
                <li key={m.id} className="px-4 py-3 flex justify-between text-sm">
                  <span className="text-slate-700">
                    {m.location_label || "Point"} — {m.latitude.toFixed(5)}, {m.longitude.toFixed(5)}
                  </span>
                  <span className="text-slate-500">{new Date(m.timestamp).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {!loading && movements.length === 0 && (
          <p className="mt-4 text-slate-600">No GPS movement history for this inventory yet.</p>
        )}
      </div>
    </div>
  );
}
