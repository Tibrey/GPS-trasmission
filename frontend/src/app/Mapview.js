import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import Link from "next/link";
import "leaflet/dist/leaflet.css";

const MapView = ({ lat = 27.7172, lng = 85.324, title = "Project Location" }) => {
  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <Link href="/dashboard" className="mb-4 inline-block px-4 py-2 bg-slate-200 rounded-lg font-medium">
        ← Back
      </Link>
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <MapContainer center={[lat, lng]} zoom={13} style={{ height: "500px", borderRadius: "16px" }}>
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={[lat, lng]}>
          <Popup>{title}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default MapView;
